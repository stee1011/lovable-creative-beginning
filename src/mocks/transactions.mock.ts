import type {
  Expense,
  InventoryMovement,
  LedgerEntry,
  Order,
  PurchaseOrder,
  Quotation,
  Sale,
  Ticket,
  LineItem,
  PaymentMethod,
} from "@/types";
import { productsMock } from "./products.mock";
import { customersMock, suppliersMock } from "./people.mock";
import { daysAgo, pick, seeded } from "./seed";

const r = seeded(42);
const methods: PaymentMethod[] = ["M-Pesa", "M-Pesa", "M-Pesa", "Cash", "Cash", "Card", "Credit"];
const cashiers = ["Kevin Mwangi", "John Mutiso", "Ruth Jeptoo"];
const branches = ["Nairobi HQ", "Nairobi HQ", "Thika", "Nakuru"];

function randomItems(max: number): LineItem[] {
  const n = 1 + Math.floor(r() * max);
  const out: LineItem[] = [];
  for (let k = 0; k < n; k++) {
    const p = pick(productsMock, r());
    if (out.some((o) => o.productId === p.id)) continue;
    const bulk = p.price < 1000 ? 5 + Math.floor(r() * 40) : 1 + Math.floor(r() * 3);
    out.push({ productId: p.id, name: p.name, qty: bulk, price: p.price });
  }
  return out;
}
const sum = (items: LineItem[]) => items.reduce((s, i) => s + i.qty * i.price, 0);

export const salesMock: Sale[] = Array.from({ length: 140 }, (_, i) => {
  const items = randomItems(4);
  const gross = sum(items);
  const vat = Math.round(gross - gross / 1.16);
  const withCustomer = r() > 0.45;
  const c = pick(customersMock, r());
  return {
    id: `RCP-${String(24000 + i)}`,
    date: daysAgo(Math.floor(((139 - i) * 60) / 140), 8 + Math.floor(r() * 10)),
    customerId: withCustomer ? c.id : null,
    customerName: withCustomer ? c.name : "Walk-in Customer",
    items,
    subtotal: gross - vat,
    discount: 0,
    vat,
    total: gross,
    method: pick(methods, r()),
    cashier: pick(cashiers, r()),
    branch: pick(branches, r()),
  };
}).reverse();

export const purchaseOrdersMock: PurchaseOrder[] = suppliersMock.slice(0, 7).map((s, i) => {
  const items = randomItems(3).map((it) => ({
    ...it,
    qty: it.qty * 10,
    price: Math.round(it.price * 0.75),
  }));
  const statuses = [
    "Received",
    "Received",
    "Ordered",
    "Ordered",
    "Draft",
    "Received",
    "Ordered",
  ] as const;
  return {
    id: `PO-${String(3100 + i)}`,
    date: daysAgo(i * 4 + 1),
    supplierId: s.id,
    supplierName: s.name,
    items,
    total: sum(items),
    status: statuses[i] ?? "Draft",
    expected: daysAgo(i * 4 - s.leadDays),
  };
});

export const movementsMock: InventoryMovement[] = Array.from({ length: 30 }, (_, i) => {
  const p = pick(productsMock, r());
  const type = (["IN", "OUT", "OUT", "ADJUST"] as const)[Math.floor(r() * 4)] ?? "OUT";
  return {
    id: `MV-${String(8800 + i)}`,
    date: daysAgo(Math.floor(i / 2), 10 + (i % 7)),
    productId: p.id,
    productName: p.name,
    type,
    qty: type === "ADJUST" ? -1 - Math.floor(r() * 3) : 5 + Math.floor(r() * 50),
    reference:
      type === "IN" ? `PO-${3100 + (i % 7)}` : type === "OUT" ? `RCP-${24100 + i}` : "Stock count",
    by: type === "OUT" ? "Kevin Mwangi" : "Hassan Ali",
  };
});

const expCats: [string, string, number][] = [
  ["Rent", "Nairobi HQ showroom rent", 280000],
  ["Utilities", "KPLC electricity bill", 46500],
  ["Utilities", "Nairobi Water bill", 8200],
  ["Transport", "Fuel – delivery lorry KDA 412X", 32000],
  ["Salaries", "Casual loaders weekly wages", 54000],
  ["Marketing", "Radio advert – Kameme FM", 75000],
  ["Maintenance", "Forklift servicing", 28500],
  ["Office", "Stationery & receipt rolls", 9600],
  ["Transport", "Fuel – Thika pickup", 14500],
  ["Licences", "County single business permit", 52000],
  ["Internet", "Safaricom fibre – 3 branches", 21000],
  ["Security", "G4S guarding services", 64000],
];
export const expensesMock: Expense[] = expCats.map(([category, description, amount], i) => ({
  id: `EXP-${String(510 + i)}`,
  date: daysAgo(i * 3 + 1),
  category,
  description,
  amount,
  method: i % 3 === 0 ? "Card" : "M-Pesa",
  recordedBy: "Grace Mutua",
}));

export const ledgerMock: LedgerEntry[] = [
  ...salesMock.slice(0, 18).map((s, i) => ({
    id: `JE-${9000 + i}`,
    date: s.date,
    account:
      s.method === "Credit"
        ? "Accounts Receivable"
        : s.method === "Cash"
          ? "Cash at Hand"
          : "M-Pesa Till 552210",
    description: `Sale ${s.id}`,
    debit: s.total,
    credit: 0,
    ref: s.id,
  })),
  ...expensesMock.slice(0, 8).map((e, i) => ({
    id: `JE-${9100 + i}`,
    date: e.date,
    account: `${e.category} Expense`,
    description: e.description,
    debit: e.amount,
    credit: 0,
    ref: e.id,
  })),
  ...purchaseOrdersMock
    .filter((p) => p.status === "Received")
    .map((p, i) => ({
      id: `JE-${9200 + i}`,
      date: p.date,
      account: "Accounts Payable",
      description: `Stock from ${p.supplierName}`,
      debit: 0,
      credit: p.total,
      ref: p.id,
    })),
].sort((a, b) => b.date.localeCompare(a.date));

export const quotationsMock: Quotation[] = customersMock
  .filter((c) => c.type !== "Retail")
  .map((c, i) => {
    const items = randomItems(4).map((it) => ({ ...it, qty: it.qty * 4 }));
    return {
      id: `QT-${String(1500 + i)}`,
      date: daysAgo(i * 2 + 1),
      customerName: c.name,
      items,
      total: sum(items),
      status:
        (["Sent", "Accepted", "Draft", "Expired", "Sent", "Accepted", "Sent"] as const)[i] ??
        "Sent",
      validUntil: daysAgo(i * 2 - 14),
      preparedBy: "Dennis Kiprop",
    };
  });

const addresses = [
  "Kahawa Sukari, Nairobi",
  "Ruiru Bypass, Kiambu",
  "Milimani, Nakuru",
  "Makongeni, Thika",
  "Nyali, Mombasa",
  "Syokimau, Machakos",
];
export const ordersMock: Order[] = Array.from({ length: 9 }, (_, i) => {
  const items = randomItems(3);
  const c = pick(customersMock, r());
  return {
    id: `ORD-${String(7700 + i)}`,
    date: daysAgo(Math.floor(i / 2), 9 + i),
    customerName: c.name,
    phone: c.phone,
    address: pick(addresses, r()),
    items,
    total: sum(items) + 1500,
    status:
      (
        [
          "Pending",
          "Pending",
          "Processing",
          "Processing",
          "Dispatched",
          "Delivered",
          "Delivered",
          "Delivered",
          "Dispatched",
        ] as const
      )[i] ?? "Pending",
    payment: i % 3 === 0 ? "Pay on Delivery" : "M-Pesa",
  };
});

export const ticketsMock: Ticket[] = [
  [
    "Jane Achieng",
    "Delivery delayed for order ORD-7701",
    "My cement was promised for Tuesday, still waiting.",
    "Open",
    "High",
    "WhatsApp",
  ],
  [
    "Mwangi Builders Ltd",
    "Request for statement of account",
    "Please send November statement.",
    "In Progress",
    "Medium",
    "Email",
  ],
  [
    "Samuel Kiptoo",
    "Drill not charging",
    "Bought Makita drill last week, battery won't charge.",
    "Open",
    "High",
    "Walk-in",
  ],
  [
    "Lucy Wairimu",
    "Paint colour matching",
    "Need help matching Crown colour code.",
    "Resolved",
    "Low",
    "Phone",
  ],
  [
    "Coast Hardware Traders",
    "Bulk pricing for roofing sheets",
    "Looking for 2,000 sheets price.",
    "In Progress",
    "Medium",
    "Phone",
  ],
  [
    "Ahmed Abdi",
    "Wrong tap size delivered",
    "Ordered 3/4 but got 1/2.",
    "Open",
    "Medium",
    "WhatsApp",
  ],
].map(([customerName, subject, message, status, priority, channel], i) => ({
  id: `TCK-${String(330 + i)}`,
  date: daysAgo(i, 11),
  customerName: String(customerName),
  subject: String(subject),
  message: String(message),
  status: status as Ticket["status"],
  priority: priority as Ticket["priority"],
  channel: channel as Ticket["channel"],
}));
