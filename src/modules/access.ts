import type { Role } from "@/types";
/** Which dashboard modules each demo role sees. UI-only — not a security boundary. */
export type ModuleKey =
  | "overview"
  | "pos"
  | "sales"
  | "customers"
  | "inventory"
  | "procurement"
  | "accounting"
  | "etims"
  | "hr"
  | "support"
  | "delivery";
export const moduleMeta: Record<ModuleKey, { label: string; to: string }> = {
  overview: { label: "Overview", to: "/dashboard" },
  pos: { label: "Point of Sale", to: "/dashboard/pos" },
  sales: { label: "Sales & Orders", to: "/dashboard/sales" },
  customers: { label: "Customers", to: "/dashboard/customers" },
  inventory: { label: "Inventory", to: "/dashboard/inventory" },
  procurement: { label: "Procurement", to: "/dashboard/procurement" },
  accounting: { label: "Accounting", to: "/dashboard/accounting" },
  etims: { label: "eTIMS Sandbox", to: "/dashboard/etims" },
  hr: { label: "HR & Staff", to: "/dashboard/hr" },
  support: { label: "Customer Support", to: "/dashboard/support" },
  delivery: { label: "Delivery & Dispatch", to: "/dashboard/delivery" },
};
const all: ModuleKey[] = [
  "overview",
  "pos",
  "sales",
  "customers",
  "inventory",
  "procurement",
  "accounting",
  "etims",
  "hr",
  "support",
  "delivery",
];
export const roleModules: Record<Role, ModuleKey[]> = {
  owner: all,
  admin: all,
  branch_manager: ["overview", "pos", "sales", "customers", "inventory", "delivery", "hr", "etims"],
  accountant: ["accounting", "etims", "sales", "procurement", "customers"],
  cashier: ["pos", "customers"],
  storekeeper: ["inventory", "procurement", "delivery"],
  procurement: ["procurement", "inventory"],
  hr: ["hr"],
  sales: ["sales", "customers", "pos"],
  support: ["support", "customers", "sales"],
  dispatcher: ["overview", "delivery", "inventory"],
  driver: ["delivery"],
};
export const homeFor = (role: Role) => moduleMeta[roleModules[role][0] ?? "overview"].to;
