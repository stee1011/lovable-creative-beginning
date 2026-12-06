/** Core domain types for Nyundo Ltd. These mirror the future REST API payloads. */
export type ID = string;

export type Role =
  | "owner"
  | "admin"
  | "accountant"
  | "cashier"
  | "storekeeper"
  | "procurement"
  | "hr"
  | "sales"
  | "branch_manager"
  | "support"
  | "dispatcher"
  | "driver";

export interface DemoUser {
  id: ID;
  name: string;
  email: string;
  role: Role;
  branch: string;
  avatar: string;
}

export interface Category {
  id: ID;
  name: string;
  slug: string;
  imageKey: ImageKey;
  blurb: string;
}

export type ImageKey =
  "power" | "hand" | "building" | "plumbing" | "electrical" | "paint" | "roofing" | "fasteners";

export interface Product {
  id: ID;
  sku: string;
  name: string;
  brand: string;
  categoryId: ID;
  price: number;
  cost: number;
  stock: number;
  reorderLevel: number;
  unit: string;
  imageKey: ImageKey;
  rating: number;
  description: string;
  featured?: boolean;
}

export type CustomerType = "Retail" | "Contractor" | "Wholesale";
export interface Customer {
  id: ID;
  name: string;
  phone: string;
  email: string;
  type: CustomerType;
  county: string;
  balance: number;
  totalSpent: number;
  joined: string;
}

export interface Supplier {
  id: ID;
  name: string;
  contact: string;
  phone: string;
  email: string;
  category: string;
  balance: number;
  rating: number;
  leadDays: number;
}

export type EmployeeStatus = "Active" | "On Leave" | "Probation";
export interface Employee {
  id: ID;
  name: string;
  title: string;
  department: string;
  phone: string;
  email: string;
  salary: number;
  status: EmployeeStatus;
  joined: string;
  branch: string;
}

export interface LineItem {
  productId: ID;
  name: string;
  qty: number;
  price: number;
}

export type PaymentMethod = "M-Pesa" | "Cash" | "Card" | "Credit";
export interface Sale {
  id: ID;
  date: string;
  customerId: ID | null;
  customerName: string;
  items: LineItem[];
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  method: PaymentMethod;
  cashier: string;
  branch: string;
}

export type POStatus = "Draft" | "Ordered" | "Received";
export interface PurchaseOrder {
  id: ID;
  date: string;
  supplierId: ID;
  supplierName: string;
  items: LineItem[];
  total: number;
  status: POStatus;
  expected: string;
}

export type MovementType = "IN" | "OUT" | "ADJUST";
export interface InventoryMovement {
  id: ID;
  date: string;
  productId: ID;
  productName: string;
  type: MovementType;
  qty: number;
  reference: string;
  by: string;
}

export interface Expense {
  id: ID;
  date: string;
  category: string;
  description: string;
  amount: number;
  method: PaymentMethod;
  recordedBy: string;
}

export interface LedgerEntry {
  id: ID;
  date: string;
  account: string;
  description: string;
  debit: number;
  credit: number;
  ref: string;
}

export type QuoteStatus = "Draft" | "Sent" | "Accepted" | "Expired";
export interface Quotation {
  id: ID;
  date: string;
  customerName: string;
  items: LineItem[];
  total: number;
  status: QuoteStatus;
  validUntil: string;
  preparedBy: string;
}

export type OrderStatus = "Pending" | "Processing" | "Dispatched" | "Delivered";
export interface Order {
  id: ID;
  date: string;
  customerName: string;
  phone: string;
  address: string;
  items: LineItem[];
  total: number;
  status: OrderStatus;
  payment: "M-Pesa" | "Pay on Delivery";
}

export type TicketStatus = "Open" | "In Progress" | "Resolved";
export interface Ticket {
  id: ID;
  date: string;
  customerName: string;
  subject: string;
  message: string;
  status: TicketStatus;
  priority: "Low" | "Medium" | "High";
  channel: "Phone" | "WhatsApp" | "Email" | "Walk-in";
}

export interface DeliveryNote {
  id: ID;
  invoice: string;
  customer: string;
  site: string;
  county: string;
  branch: string;
  items: number;
  weightKg: number;
  capacityKg: number;
  vehicle: string;
  driver: string;
  eta: string;
  status: "Ready" | "In transit" | "Delivered" | "Exception";
  recipient?: string;
  recipientPhone?: string;
  signatureName?: string;
}

export interface ApiListResponse<T> {
  data: T[];
  total: number;
}
export interface ApiItemResponse<T> {
  data: T;
}
