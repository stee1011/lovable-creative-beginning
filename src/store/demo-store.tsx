import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Customer, DemoUser, Employee, Expense, InventoryMovement, LedgerEntry, LineItem, Order, OrderStatus, PaymentMethod, Product, PurchaseOrder, Quotation, Sale, Supplier, Ticket, TicketStatus } from "@/types";
import { productsMock, categoriesMock } from "@/mocks/products.mock";
import { customersMock, employeesMock, suppliersMock } from "@/mocks/people.mock";
import { expensesMock, ledgerMock, movementsMock, ordersMock, purchaseOrdersMock, quotationsMock, salesMock, ticketsMock } from "@/mocks/transactions.mock";
import { makeId, nowIso } from "@/utils/format";

/**
 * Demo data store. All changes act on DEMONSTRATION data only and are kept in this browser
 * (localStorage). When the backend arrives, replace these actions with calls in src/services/api.
 */
export interface DemoData {
  products: Product[]; customers: Customer[]; suppliers: Supplier[]; employees: Employee[];
  sales: Sale[]; purchaseOrders: PurchaseOrder[]; movements: InventoryMovement[]; expenses: Expense[];
  ledger: LedgerEntry[]; quotations: Quotation[]; orders: Order[]; tickets: Ticket[];
  cart: LineItem[]; user: DemoUser | null;
}
const initial = (): DemoData => ({
  products: productsMock, customers: customersMock, suppliers: suppliersMock, employees: employeesMock,
  sales: salesMock, purchaseOrders: purchaseOrdersMock, movements: movementsMock, expenses: expensesMock,
  ledger: ledgerMock, quotations: quotationsMock, orders: ordersMock, tickets: ticketsMock, cart: [], user: null,
});
const KEY = "nyundo.demo.v1";

export function totals(items: LineItem[], discount = 0) {
  const gross = items.reduce((s, i) => s + i.qty * i.price, 0) - discount;
  const vat = Math.round(gross - gross / 1.16);
  return { gross, vat, subtotal: gross - vat };
}

function useDemoState() {
  const [data, setData] = useState<DemoData>(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setData({ ...initial(), ...(JSON.parse(raw) as Partial<DemoData>) }); } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem(KEY, JSON.stringify(data)); }, [data, loaded]);

  const by = data.user?.name ?? "Demo User";
  const stockMove = (d: DemoData, items: LineItem[], sign: 1 | -1, reference: string): Pick<DemoData, "products" | "movements"> => ({
    products: d.products.map((p) => { const it = items.find((i) => i.productId === p.id); return it ? { ...p, stock: Math.max(0, p.stock + sign * it.qty) } : p; }),
    movements: [...items.map((i) => ({ id: makeId("MV") + i.productId.slice(-3), date: nowIso(), productId: i.productId, productName: i.name, type: sign > 0 ? "IN" as const : "OUT" as const, qty: i.qty, reference, by })), ...d.movements],
  });

  const actions = {
    login: (user: DemoUser) => setData((d) => ({ ...d, user })),
    logout: () => setData((d) => ({ ...d, user: null })),
    reset: () => { localStorage.removeItem(KEY); setData((d) => ({ ...initial(), user: d.user })); },
    addToCart: (p: Product, qty = 1) => setData((d) => {
      const ex = d.cart.find((c) => c.productId === p.id);
      return { ...d, cart: ex ? d.cart.map((c) => c.productId === p.id ? { ...c, qty: c.qty + qty } : c) : [...d.cart, { productId: p.id, name: p.name, qty, price: p.price }] };
    }),
    setCartQty: (id: string, qty: number) => setData((d) => ({ ...d, cart: qty <= 0 ? d.cart.filter((c) => c.productId !== id) : d.cart.map((c) => c.productId === id ? { ...c, qty } : c) })),
    placeOrder: (info: { customerName: string; phone: string; address: string; payment: Order["payment"] }): Order => {
      const order: Order = { id: makeId("ORD"), date: nowIso(), ...info, items: data.cart, total: totals(data.cart).gross + 1500, status: "Pending" };
      setData((d) => ({ ...d, orders: [order, ...d.orders], cart: [] }));
      return order;
    },
    recordSale: (items: LineItem[], method: PaymentMethod, customer: Customer | null, discount: number): Sale => {
      const t = totals(items, discount);
      const sale: Sale = { id: makeId("RCP"), date: nowIso(), customerId: customer?.id ?? null, customerName: customer?.name ?? "Walk-in Customer", items, subtotal: t.subtotal, discount, vat: t.vat, total: t.gross, method, cashier: by, branch: data.user?.branch ?? "Nairobi HQ" };
      setData((d) => ({
        ...d, ...stockMove(d, items, -1, sale.id), sales: [sale, ...d.sales],
        ledger: [{ id: makeId("JE"), date: sale.date, account: method === "Credit" ? "Accounts Receivable" : method === "Cash" ? "Cash at Hand" : "M-Pesa Till 552210", description: `Sale ${sale.id}`, debit: sale.total, credit: 0, ref: sale.id }, ...d.ledger],
        customers: customer && method === "Credit" ? d.customers.map((c) => c.id === customer.id ? { ...c, balance: c.balance + sale.total, totalSpent: c.totalSpent + sale.total } : c) : d.customers,
      }));
      return sale;
    },
    addCustomer: (c: Omit<Customer, "id" | "balance" | "totalSpent" | "joined">) => setData((d) => ({ ...d, customers: [{ ...c, id: makeId("CUS"), balance: 0, totalSpent: 0, joined: nowIso() }, ...d.customers] })),
    addSupplier: (s: Omit<Supplier, "id" | "balance" | "rating">) => setData((d) => ({ ...d, suppliers: [{ ...s, id: makeId("SUP"), balance: 0, rating: 4 }, ...d.suppliers] })),
    addEmployee: (e: Omit<Employee, "id" | "joined">) => setData((d) => ({ ...d, employees: [{ ...e, id: makeId("EMP"), joined: nowIso() }, ...d.employees] })),
    setEmployeeStatus: (id: string, status: Employee["status"]) => setData((d) => ({ ...d, employees: d.employees.map((e) => e.id === id ? { ...e, status } : e) })),
    addExpense: (e: Omit<Expense, "id" | "date" | "recordedBy">) => setData((d) => {
      const exp: Expense = { ...e, id: makeId("EXP"), date: nowIso(), recordedBy: by };
      return { ...d, expenses: [exp, ...d.expenses], ledger: [{ id: makeId("JE"), date: exp.date, account: `${exp.category} Expense`, description: exp.description, debit: exp.amount, credit: 0, ref: exp.id }, ...d.ledger] };
    }),
    addQuotation: (customerName: string, items: LineItem[]) => setData((d) => ({ ...d, quotations: [{ id: makeId("QT"), date: nowIso(), customerName, items, total: totals(items).gross, status: "Draft", validUntil: new Date(Date.now() + 14 * 86400000).toISOString(), preparedBy: by }, ...d.quotations] })),
    setQuoteStatus: (id: string, status: Quotation["status"]) => setData((d) => ({ ...d, quotations: d.quotations.map((q) => q.id === id ? { ...q, status } : q) })),
    adjustStock: (productId: string, delta: number, reason: string) => setData((d) => {
      const p = d.products.find((x) => x.id === productId); if (!p) return d;
      return { ...d, products: d.products.map((x) => x.id === productId ? { ...x, stock: Math.max(0, x.stock + delta) } : x),
        movements: [{ id: makeId("MV"), date: nowIso(), productId, productName: p.name, type: "ADJUST", qty: delta, reference: reason, by }, ...d.movements] };
    }),
    addProduct: (p: Omit<Product, "id" | "rating">) => setData((d) => ({ ...d, products: [{ ...p, id: makeId("PRD"), rating: 4.5 }, ...d.products] })),
    createPO: (supplier: Supplier, items: LineItem[]) => setData((d) => ({ ...d, purchaseOrders: [{ id: makeId("PO"), date: nowIso(), supplierId: supplier.id, supplierName: supplier.name, items, total: totals(items).gross, status: "Ordered", expected: new Date(Date.now() + supplier.leadDays * 86400000).toISOString() }, ...d.purchaseOrders] })),
    receivePO: (id: string) => setData((d) => {
      const po = d.purchaseOrders.find((p) => p.id === id); if (!po || po.status === "Received") return d;
      return { ...d, ...stockMove(d, po.items, 1, po.id), purchaseOrders: d.purchaseOrders.map((p) => p.id === id ? { ...p, status: "Received" } : p),
        ledger: [{ id: makeId("JE"), date: nowIso(), account: "Accounts Payable", description: `Stock from ${po.supplierName}`, debit: 0, credit: po.total, ref: po.id }, ...d.ledger] };
    }),
    setOrderStatus: (id: string, status: OrderStatus) => setData((d) => ({ ...d, orders: d.orders.map((o) => o.id === id ? { ...o, status } : o) })),
    addTicket: (t: Omit<Ticket, "id" | "date" | "status">) => setData((d) => ({ ...d, tickets: [{ ...t, id: makeId("TCK"), date: nowIso(), status: "Open" }, ...d.tickets] })),
    setTicketStatus: (id: string, status: TicketStatus) => setData((d) => ({ ...d, tickets: d.tickets.map((t) => t.id === id ? { ...t, status } : t) })),
  };
  return { data, loaded, actions };
}

type Ctx = ReturnType<typeof useDemoState> & { categories: typeof categoriesMock };
const DemoCtx = createContext<Ctx | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const s = useDemoState();
  const value = useMemo(() => ({ ...s, categories: categoriesMock }), [s]);
  return <DemoCtx.Provider value={value}>{children}</DemoCtx.Provider>;
}
export function useDemo() {
  const c = useContext(DemoCtx);
  if (!c) throw new Error("useDemo must be used inside DemoProvider");
  return c;
}
