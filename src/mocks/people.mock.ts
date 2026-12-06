import type { Customer, DemoUser, Employee, Supplier } from "@/types";

export const demoUsers: DemoUser[] = [
  { id: "u1", name: "Wanjiru Kamau", email: "owner@nyundo.demo", role: "owner", branch: "All branches", avatar: "WK" },
  { id: "u2", name: "Brian Otieno", email: "admin@nyundo.demo", role: "admin", branch: "Nairobi HQ", avatar: "BO" },
  { id: "u3", name: "Grace Mutua", email: "accounts@nyundo.demo", role: "accountant", branch: "Nairobi HQ", avatar: "GM" },
  { id: "u4", name: "Kevin Mwangi", email: "cashier@nyundo.demo", role: "cashier", branch: "Nairobi HQ", avatar: "KM" },
  { id: "u5", name: "Hassan Ali", email: "store@nyundo.demo", role: "storekeeper", branch: "Nairobi HQ", avatar: "HA" },
  { id: "u6", name: "Faith Njeri", email: "procurement@nyundo.demo", role: "procurement", branch: "Nairobi HQ", avatar: "FN" },
  { id: "u7", name: "Mercy Wambui", email: "hr@nyundo.demo", role: "hr", branch: "Nairobi HQ", avatar: "MW" },
  { id: "u8", name: "Dennis Kiprop", email: "sales@nyundo.demo", role: "sales", branch: "Nakuru", avatar: "DK" },
  { id: "u9", name: "Peter Ochieng", email: "branch@nyundo.demo", role: "branch_manager", branch: "Thika", avatar: "PO" },
  { id: "u10", name: "Aisha Mohamed", email: "support@nyundo.demo", role: "support", branch: "Nairobi HQ", avatar: "AM" },
];

export const roleLabels: Record<DemoUser["role"], string> = {
  owner: "Owner", admin: "Admin", accountant: "Accountant", cashier: "Cashier", storekeeper: "Storekeeper",
  procurement: "Procurement Officer", hr: "HR Manager", sales: "Sales Representative", branch_manager: "Branch Manager", support: "Customer Support",
};

const cust: [string, Customer["type"], string, number, number][] = [
  ["Mwangi Builders Ltd", "Contractor", "Nairobi", 145000, 2840000],
  ["Jane Achieng", "Retail", "Kisumu", 0, 48200],
  ["Rift Valley Construction", "Contractor", "Nakuru", 312000, 5120000],
  ["Samuel Kiptoo", "Retail", "Eldoret", 0, 22600],
  ["Coast Hardware Traders", "Wholesale", "Mombasa", 88000, 3960000],
  ["Lucy Wairimu", "Retail", "Kiambu", 0, 15400],
  ["Thika Road Developers", "Contractor", "Kiambu", 54000, 1890000],
  ["Omondi & Sons Plumbing", "Contractor", "Nairobi", 0, 760000],
  ["Nyeri Farm Supplies", "Wholesale", "Nyeri", 41000, 1240000],
  ["Ahmed Abdi", "Retail", "Garissa", 0, 9800],
  ["Kilimani Interiors", "Contractor", "Nairobi", 27500, 640000],
  ["Machakos Self-Builders Group", "Retail", "Machakos", 0, 118000],
];
export const customersMock: Customer[] = cust.map(([name, type, county, balance, totalSpent], i) => ({
  id: `cus-${String(i + 1).padStart(3, "0")}`, name, type, county, balance, totalSpent,
  phone: `07${String(12345678 + i * 1371917).slice(0, 8)}`,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/\.$/, "")}@example.co.ke`,
  joined: new Date(Date.UTC(2023 + (i % 3), (i * 5) % 12, 3 + i)).toISOString(),
}));

export const suppliersMock: Supplier[] = [
  ["Bamburi Cement PLC", "Joseph Kariuki", "Building Materials", 420000, 4.8, 3],
  ["Devki Steel Mills", "Ravi Patel", "Building Materials", 0, 4.6, 5],
  ["Mabati Rolling Mills", "Ann Chebet", "Roofing", 186000, 4.7, 4],
  ["Crown Paints Kenya", "Michael Ngugi", "Paint & Finishes", 92000, 4.5, 2],
  ["East African Cables", "Esther Moraa", "Electrical", 0, 4.4, 6],
  ["Kenpipe Industries", "Daniel Wekesa", "Plumbing", 64000, 4.3, 4],
  ["Tool Masters Importers", "Li Wei", "Power & Hand Tools", 238000, 4.2, 14],
  ["Tononoka Steel", "Fatuma Said", "Fasteners", 15000, 4.5, 3],
].map(([name, contact, category, balance, rating, leadDays], i) => ({
  id: `sup-${String(i + 1).padStart(3, "0")}`, name: String(name), contact: String(contact), category: String(category),
  balance: Number(balance), rating: Number(rating), leadDays: Number(leadDays),
  phone: `0722 ${String(400100 + i * 1117).slice(0, 3)} ${String(400100 + i * 1117).slice(3)}`,
  email: `orders@${String(name).toLowerCase().split(" ")[0]}.co.ke`,
}));

const emp: [string, string, string, number, Employee["status"], string][] = [
  ["Brian Otieno", "Systems Administrator", "Administration", 145000, "Active", "Nairobi HQ"],
  ["Grace Mutua", "Senior Accountant", "Finance", 168000, "Active", "Nairobi HQ"],
  ["Kevin Mwangi", "Cashier", "Sales", 48000, "Active", "Nairobi HQ"],
  ["Hassan Ali", "Storekeeper", "Warehouse", 56000, "Active", "Nairobi HQ"],
  ["Faith Njeri", "Procurement Officer", "Procurement", 112000, "Active", "Nairobi HQ"],
  ["Mercy Wambui", "HR Manager", "Human Resources", 138000, "Active", "Nairobi HQ"],
  ["Dennis Kiprop", "Sales Representative", "Sales", 72000, "Active", "Nakuru"],
  ["Peter Ochieng", "Branch Manager", "Operations", 155000, "Active", "Thika"],
  ["Aisha Mohamed", "Customer Support Lead", "Customer Service", 64000, "On Leave", "Nairobi HQ"],
  ["John Mutiso", "Cashier", "Sales", 46000, "Probation", "Thika"],
  ["Esther Akinyi", "Delivery Coordinator", "Logistics", 58000, "Active", "Nairobi HQ"],
  ["Collins Barasa", "Driver", "Logistics", 42000, "Active", "Nakuru"],
  ["Ruth Jeptoo", "Sales Representative", "Sales", 70000, "Active", "Nairobi HQ"],
  ["Paul Kamande", "Warehouse Assistant", "Warehouse", 38000, "Active", "Thika"],
];
export const employeesMock: Employee[] = emp.map(([name, title, department, salary, status, branch], i) => ({
  id: `emp-${String(i + 1).padStart(3, "0")}`, name, title, department, salary, status, branch,
  phone: `07${String(20000000 + i * 3713917).slice(0, 8)}`,
  email: `${name.toLowerCase().replace(" ", ".")}@nyundo.demo`,
  joined: new Date(Date.UTC(2019 + (i % 6), (i * 3) % 12, 10)).toISOString(),
}));
