import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  Category,
  Customer,
  DeliveryNote,
  DemoUser,
  Employee,
  Expense,
  InventoryMovement,
  LedgerEntry,
  LineItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  PurchaseOrder,
  Quotation,
  Sale,
  Supplier,
  Ticket,
  TicketStatus,
} from "@/types";
import { productsMock, categoriesMock } from "@/mocks/products.mock";
import { customersMock, employeesMock, suppliersMock } from "@/mocks/people.mock";
import {
  expensesMock,
  ledgerMock,
  movementsMock,
  ordersMock,
  purchaseOrdersMock,
  quotationsMock,
  salesMock,
  ticketsMock,
} from "@/mocks/transactions.mock";
import { makeId, nowIso } from "@/utils/format";
import { bootstrapApi } from "@/services/api/bootstrap.api";
import { http, USE_MOCKS } from "@/services/api/client";
import { toast } from "sonner";

/** Shared app state. API mode is the default; VITE_USE_MOCKS=true opts into local fixtures. */
export interface DemoData {
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  employees: Employee[];
  sales: Sale[];
  purchaseOrders: PurchaseOrder[];
  movements: InventoryMovement[];
  expenses: Expense[];
  ledger: LedgerEntry[];
  quotations: Quotation[];
  orders: Order[];
  tickets: Ticket[];
  deliveries: DeliveryNote[];
  cart: LineItem[];
  user: DemoUser | null;
}
const initial = (): DemoData => ({
  products: USE_MOCKS ? productsMock : [],
  customers: USE_MOCKS ? customersMock : [],
  suppliers: USE_MOCKS ? suppliersMock : [],
  employees: USE_MOCKS ? employeesMock : [],
  sales: USE_MOCKS ? salesMock : [],
  purchaseOrders: USE_MOCKS ? purchaseOrdersMock : [],
  movements: USE_MOCKS ? movementsMock : [],
  expenses: USE_MOCKS ? expensesMock : [],
  ledger: USE_MOCKS ? ledgerMock : [],
  quotations: USE_MOCKS ? quotationsMock : [],
  orders: USE_MOCKS ? ordersMock : [],
  tickets: USE_MOCKS ? ticketsMock : [],
  deliveries: [],
  cart: [],
  user: null,
});
const KEY = "nyundo.demo.v1";

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected API error.";
}

export function totals(items: LineItem[], discount = 0) {
  const gross = items.reduce((s, i) => s + i.qty * i.price, 0) - discount;
  const vat = Math.round(gross - gross / 1.16);
  return { gross, vat, subtotal: gross - vat };
}

function useDemoState() {
  const [data, setData] = useState<DemoData>(initial);
  const [loaded, setLoaded] = useState(false);
  const [categories, setCategories] = useState<Category[]>(USE_MOCKS ? categoriesMock : []);
  const loadServerData = useCallback(async () => {
    const snapshot = await bootstrapApi.load();
    setCategories(snapshot.categories);
    setData((current) => ({ ...snapshot, cart: current.cart }));
    return snapshot;
  }, []);
  const loadPublicCatalog = useCallback(async () => {
    const catalog = await bootstrapApi.loadCatalog();
    setCategories(catalog.categories);
    setData((current) => ({
      ...current,
      products: catalog.products.map((product) => ({ ...product, cost: 0, reorderLevel: 0 })),
    }));
  }, []);

  useEffect(() => {
    if (USE_MOCKS) {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) setData({ ...initial(), ...(JSON.parse(raw) as Partial<DemoData>) });
      } catch {
        toast.error("Could not restore local demo data.");
      }
      setLoaded(true);
      return;
    }
    if (!localStorage.getItem("nyundo.token")) {
      void loadPublicCatalog()
        .catch((error: unknown) =>
          toast.error("Could not load the product catalogue", { description: errorText(error) }),
        )
        .finally(() => setLoaded(true));
      return;
    }
    void loadServerData()
      .catch((error: unknown) => {
        if (errorText(error).startsWith("API 401:")) {
          localStorage.removeItem("nyundo.token");
          localStorage.removeItem("nyundo.refresh");
          setData(initial());
          void loadPublicCatalog().catch((catalogError: unknown) =>
            toast.error("Could not load the product catalogue", {
              description: errorText(catalogError),
            }),
          );
        }
        toast.error("Could not load HMS data", { description: errorText(error) });
      })
      .finally(() => setLoaded(true));
  }, [loadPublicCatalog, loadServerData]);

  useEffect(() => {
    if (loaded && USE_MOCKS) localStorage.setItem(KEY, JSON.stringify(data));
  }, [data, loaded]);

  const persist = (path: string, method: "POST" | "PATCH", body: unknown) => {
    if (USE_MOCKS) return;
    void http(path, { method, body: JSON.stringify(body) }).catch(async (error: unknown) => {
      toast.error("Could not save to the HMS database", { description: errorText(error) });
      try {
        await loadServerData();
      } catch (reloadError) {
        toast.error("Could not reload HMS data", { description: errorText(reloadError) });
      }
    });
  };

  const by = data.user?.name ?? "Demo User";
  const stockMove = (
    d: DemoData,
    items: LineItem[],
    sign: 1 | -1,
    reference: string,
  ): Pick<DemoData, "products" | "movements"> => ({
    products: d.products.map((p) => {
      const it = items.find((i) => i.productId === p.id);
      return it ? { ...p, stock: Math.max(0, p.stock + sign * it.qty) } : p;
    }),
    movements: [
      ...items.map((i) => ({
        id: makeId("MV") + i.productId.slice(-3),
        date: nowIso(),
        productId: i.productId,
        productName: i.name,
        type: sign > 0 ? ("IN" as const) : ("OUT" as const),
        qty: i.qty,
        reference,
        by,
      })),
      ...d.movements,
    ],
  });

  const actions = {
    login: (userOrEmail: DemoUser | string, password?: string): Promise<DemoUser> => {
      if (USE_MOCKS && typeof userOrEmail !== "string") {
        setData((d) => ({ ...d, user: userOrEmail }));
        return Promise.resolve(userOrEmail);
      }
      const email = typeof userOrEmail === "string" ? userOrEmail : userOrEmail.email;
      return bootstrapApi
        .login(email, password ?? "")
        .then((auth) => {
          localStorage.setItem("nyundo.token", auth.token);
          localStorage.setItem("nyundo.refresh", auth.refresh);
          return loadServerData();
        })
        .then((snapshot) => snapshot.user)
        .catch((error: unknown) => {
          localStorage.removeItem("nyundo.token");
          localStorage.removeItem("nyundo.refresh");
          throw error;
        });
    },
    logout: () => {
      localStorage.removeItem("nyundo.token");
      localStorage.removeItem("nyundo.refresh");
      setCategories([]);
      setData(initial());
      if (!USE_MOCKS) {
        void loadPublicCatalog().catch((error: unknown) =>
          toast.error("Could not load the product catalogue", { description: errorText(error) }),
        );
      }
    },
    reset: () => {
      if (USE_MOCKS) {
        localStorage.removeItem(KEY);
        setData((d) => ({ ...initial(), user: d.user }));
        return;
      }
      void loadServerData().catch((error: unknown) => {
        toast.error("Could not reload HMS data", { description: errorText(error) });
      });
    },
    addToCart: (p: Product, qty = 1) =>
      setData((d) => {
        const ex = d.cart.find((c) => c.productId === p.id);
        return {
          ...d,
          cart: ex
            ? d.cart.map((c) => (c.productId === p.id ? { ...c, qty: c.qty + qty } : c))
            : [...d.cart, { productId: p.id, name: p.name, qty, price: p.price }],
        };
      }),
    setCartQty: (id: string, qty: number) =>
      setData((d) => ({
        ...d,
        cart:
          qty <= 0
            ? d.cart.filter((c) => c.productId !== id)
            : d.cart.map((c) => (c.productId === id ? { ...c, qty } : c)),
      })),
    placeOrder: (info: {
      customerName: string;
      phone: string;
      address: string;
      payment: Order["payment"];
      deliveryFee: number;
    }): Order => {
      const { deliveryFee, ...orderInfo } = info;
      const order: Order = {
        id: makeId("ORD"),
        date: nowIso(),
        ...orderInfo,
        items: data.cart,
        total: totals(data.cart).gross + deliveryFee,
        status: "Pending",
      };
      persist("/orders", "POST", order);
      setData((d) => ({ ...d, orders: [order, ...d.orders], cart: [] }));
      return order;
    },
    recordSale: (
      items: LineItem[],
      method: PaymentMethod,
      customer: Customer | null,
      discount: number,
    ): Sale => {
      const t = totals(items, discount);
      const sale: Sale = {
        id: makeId("RCP"),
        date: nowIso(),
        customerId: customer?.id ?? null,
        customerName: customer?.name ?? "Walk-in Customer",
        items,
        subtotal: t.subtotal,
        discount,
        vat: t.vat,
        total: t.gross,
        method,
        cashier: by,
        branch: data.user?.branch ?? "Nairobi HQ",
      };
      persist("/sales", "POST", sale);
      setData((d) => ({
        ...d,
        ...stockMove(d, items, -1, sale.id),
        sales: [sale, ...d.sales],
        ledger: [
          {
            id: makeId("JE"),
            date: sale.date,
            account:
              method === "Credit"
                ? "Accounts Receivable"
                : method === "Cash"
                  ? "Cash at Hand"
                  : "M-Pesa Till 552210",
            description: `Sale ${sale.id}`,
            debit: sale.total,
            credit: 0,
            ref: sale.id,
          },
          ...d.ledger,
        ],
        customers:
          customer && method === "Credit"
            ? d.customers.map((c) =>
                c.id === customer.id
                  ? { ...c, balance: c.balance + sale.total, totalSpent: c.totalSpent + sale.total }
                  : c,
              )
            : d.customers,
      }));
      return sale;
    },
    addCustomer: (c: Omit<Customer, "id" | "balance" | "totalSpent" | "joined">) => {
      const customer = { ...c, id: makeId("CUS"), balance: 0, totalSpent: 0, joined: nowIso() };
      persist("/customers", "POST", customer);
      setData((d) => ({ ...d, customers: [customer, ...d.customers] }));
    },
    addSupplier: (s: Omit<Supplier, "id" | "balance" | "rating">) => {
      const supplier = { ...s, id: makeId("SUP"), balance: 0, rating: 4 };
      persist("/suppliers", "POST", supplier);
      setData((d) => ({ ...d, suppliers: [supplier, ...d.suppliers] }));
    },
    addEmployee: (e: Omit<Employee, "id" | "joined">) => {
      const employee = { ...e, id: makeId("EMP"), joined: nowIso() };
      persist("/employees", "POST", employee);
      setData((d) => ({ ...d, employees: [employee, ...d.employees] }));
    },
    setEmployeeStatus: (id: string, status: Employee["status"]) => {
      persist(`/employees/${id}`, "PATCH", { status });
      setData((d) => ({
        ...d,
        employees: d.employees.map((e) => (e.id === id ? { ...e, status } : e)),
      }));
    },
    addExpense: (e: Omit<Expense, "id" | "date" | "recordedBy">) => {
      const exp: Expense = { ...e, id: makeId("EXP"), date: nowIso(), recordedBy: by };
      persist("/expenses", "POST", exp);
      setData((d) => ({
        ...d,
        expenses: [exp, ...d.expenses],
        ledger: [
          {
            id: makeId("JE"),
            date: exp.date,
            account: `${exp.category} Expense`,
            description: exp.description,
            debit: exp.amount,
            credit: 0,
            ref: exp.id,
          },
          ...d.ledger,
        ],
      }));
    },
    addQuotation: (customerName: string, items: LineItem[]) => {
      const quotation = {
        id: makeId("QT"),
        date: nowIso(),
        customerName,
        items,
        total: totals(items).gross,
        status: "Draft" as const,
        validUntil: new Date(Date.now() + 14 * 86400000).toISOString(),
        preparedBy: by,
      };
      persist("/quotations", "POST", quotation);
      setData((d) => ({ ...d, quotations: [quotation, ...d.quotations] }));
    },
    setQuoteStatus: (id: string, status: Quotation["status"]) => {
      persist(`/quotations/${id}`, "PATCH", { status });
      setData((d) => ({
        ...d,
        quotations: d.quotations.map((q) => (q.id === id ? { ...q, status } : q)),
      }));
    },
    adjustStock: (productId: string, delta: number, reason: string) => {
      const product = data.products.find((p) => p.id === productId);
      if (!product) return;
      const movement = {
        id: makeId("MV"),
        date: nowIso(),
        productId,
        productName: product.name,
        type: "ADJUST" as const,
        qty: delta,
        reference: reason,
        by,
      };
      persist("/inventory/movements", "POST", movement);
      setData((d) => ({
        ...d,
        products: d.products.map((x) =>
          x.id === productId ? { ...x, stock: Math.max(0, x.stock + delta) } : x,
        ),
        movements: [movement, ...d.movements],
      }));
    },
    addProduct: (p: Omit<Product, "id" | "rating">) => {
      const product = { ...p, id: makeId("PRD"), rating: 4.5 };
      persist("/products", "POST", product);
      setData((d) => ({ ...d, products: [product, ...d.products] }));
    },
    createPO: (supplier: Supplier, items: LineItem[]) => {
      const purchaseOrder = {
        id: makeId("PO"),
        date: nowIso(),
        supplierId: supplier.id,
        supplierName: supplier.name,
        items,
        total: totals(items).gross,
        status: "Ordered" as const,
        expected: new Date(Date.now() + supplier.leadDays * 86400000).toISOString(),
      };
      persist("/purchase-orders", "POST", purchaseOrder);
      setData((d) => ({ ...d, purchaseOrders: [purchaseOrder, ...d.purchaseOrders] }));
    },
    receivePO: (id: string) => {
      const order = data.purchaseOrders.find((p) => p.id === id);
      if (!order || order.status === "Received") return;
      persist(`/purchase-orders/${id}/receive`, "POST", {});
      setData((d) => {
        const po = d.purchaseOrders.find((p) => p.id === id);
        if (!po || po.status === "Received") return d;
        return {
          ...d,
          ...stockMove(d, po.items, 1, po.id),
          purchaseOrders: d.purchaseOrders.map((p) =>
            p.id === id ? { ...p, status: "Received" } : p,
          ),
          ledger: [
            {
              id: makeId("JE"),
              date: nowIso(),
              account: "Accounts Payable",
              description: `Stock from ${po.supplierName}`,
              debit: 0,
              credit: po.total,
              ref: po.id,
            },
            ...d.ledger,
          ],
        };
      });
    },
    setOrderStatus: (id: string, status: OrderStatus) => {
      persist(`/orders/${id}`, "PATCH", { status });
      setData((d) => ({
        ...d,
        orders: d.orders.map((o) => (o.id === id ? { ...o, status } : o)),
      }));
    },
    addTicket: (t: Omit<Ticket, "id" | "date" | "status">) => {
      const ticket = { ...t, id: makeId("TCK"), date: nowIso(), status: "Open" as const };
      persist("/tickets", "POST", ticket);
      setData((d) => ({ ...d, tickets: [ticket, ...d.tickets] }));
    },
    setTicketStatus: (id: string, status: TicketStatus) => {
      persist(`/tickets/${id}`, "PATCH", { status });
      setData((d) => ({
        ...d,
        tickets: d.tickets.map((t) => (t.id === id ? { ...t, status } : t)),
      }));
    },
    updateDelivery: (id: string, update: Partial<DeliveryNote>) => {
      persist(`/delivery-notes/${id}`, "PATCH", update);
      setData((d) => ({
        ...d,
        deliveries: d.deliveries.map((note) => (note.id === id ? { ...note, ...update } : note)),
      }));
    },
    captureDeliveryPOD: (
      id: string,
      proof: Pick<DeliveryNote, "recipient" | "recipientPhone" | "signatureName">,
    ) => {
      persist(`/delivery-notes/${id}/pod`, "POST", proof);
      setData((d) => ({
        ...d,
        deliveries: d.deliveries.map((note) =>
          note.id === id ? { ...note, ...proof, status: "Delivered" } : note,
        ),
      }));
    },
  };
  return { data, loaded, actions, categories };
}

type Ctx = ReturnType<typeof useDemoState>;
const DemoCtx = createContext<Ctx | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const s = useDemoState();
  const value = useMemo(() => s, [s]);
  return <DemoCtx.Provider value={value}>{children}</DemoCtx.Provider>;
}
export function useDemo() {
  const c = useContext(DemoCtx);
  if (!c) throw new Error("useDemo must be used inside DemoProvider");
  return c;
}
