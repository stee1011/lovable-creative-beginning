import type { DemoData } from "./demo-store";

/** Pure business calculations used by dashboards (and unit tests). */
export function revenueByDay(sales: DemoData["sales"], days: number, endIso?: string) {
  const end = endIso ? new Date(endIso) : new Date(sales[0]?.date ?? Date.now());
  const out: { date: string; label: string; total: number; count: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    const daySales = sales.filter((s) => s.date.slice(0, 10) === key);
    out.push({
      date: key,
      label: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" }),
      total: daySales.reduce((s, x) => s + x.total, 0),
      count: daySales.length,
    });
  }
  return out;
}

export function profitAndLoss(
  data: Pick<DemoData, "sales" | "expenses" | "products">,
  fromIso: string,
) {
  const sales = data.sales.filter((s) => s.date >= fromIso);
  const cost = new Map(data.products.map((p) => [p.id, p.cost]));
  const revenue = sales.reduce((s, x) => s + x.subtotal, 0);
  const vat = sales.reduce((s, x) => s + x.vat, 0);
  const cogs = sales.reduce(
    (s, x) =>
      s + x.items.reduce((a, i) => a + (cost.get(i.productId) ?? i.price * 0.75) * i.qty, 0) / 1.16,
    0,
  );
  const expenses = data.expenses.filter((e) => e.date >= fromIso).reduce((s, e) => s + e.amount, 0);
  const gross = revenue - cogs;
  return {
    revenue: Math.round(revenue),
    vat: Math.round(vat),
    cogs: Math.round(cogs),
    grossProfit: Math.round(gross),
    expenses,
    netProfit: Math.round(gross - expenses),
  };
}

export const lowStock = (products: DemoData["products"]) =>
  products.filter((p) => p.stock <= p.reorderLevel);
export const stockValue = (products: DemoData["products"]) => ({
  cost: products.reduce((s, p) => s + p.cost * p.stock, 0),
  retail: products.reduce((s, p) => s + p.price * p.stock, 0),
});
