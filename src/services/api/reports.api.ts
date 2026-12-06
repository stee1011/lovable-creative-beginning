/**
 * Reports API contract.
 * GET /reports/sales-summary?from=ISO&to=ISO -> { revenue: number, transactions: number, byDay: { date: string, total: number }[] }
 * GET /reports/profit-loss?from=&to=        -> { revenue, cogs, expenses, netProfit }
 * GET /reports/stock-valuation              -> { costValue, retailValue, lowStockCount }
 * In demo mode these are computed in the browser from the demo store (see src/store/selectors.ts).
 */
export const reportsEndpoints = {
  salesSummary: "/reports/sales-summary",
  profitLoss: "/reports/profit-loss",
  stockValuation: "/reports/stock-valuation",
} as const;
