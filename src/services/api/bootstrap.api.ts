import type {
  ApiListResponse,
  Category,
  Customer,
  DeliveryNote,
  Employee,
  Expense,
  InventoryMovement,
  LedgerEntry,
  Order,
  Product,
  PurchaseOrder,
  Quotation,
  Sale,
  Supplier,
  Ticket,
  DemoUser,
} from "@/types";
import { http } from "./client";

export interface BootstrapData {
  user: DemoUser;
  categories: Category[];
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
}

export type PublicCatalogData = {
  categories: Category[];
  products: Omit<Product, "cost" | "reorderLevel">[];
};

export const bootstrapApi = {
  load: (): Promise<BootstrapData> => http("/bootstrap"),
  loadCatalog: (): Promise<PublicCatalogData> => http("/catalog"),
  listDemoAccounts: (): Promise<Omit<DemoUser, "id">[]> => http("/auth/accounts"),
  login: (email: string, password: string) =>
    http<{ token: string; refresh: string; user: DemoUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
};
