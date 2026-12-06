/**
 * Expenses API contract.
 *
 * GET    /expenses          -> ApiListResponse<Expense>   (query: ?search=&page=&limit=)
 * GET    /expenses/:id      -> ApiItemResponse<Expense>
 * POST   /expenses          body: Omit<Expense, "id">  -> ApiItemResponse<Expense>
 * PATCH  /expenses/:id      body: Partial<Expense>     -> ApiItemResponse<Expense>
 * DELETE /expenses/:id      -> 204
 */
import type { Expense, ApiListResponse } from "@/types";
import { expensesMock } from "@/mocks/transactions.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const expensesApi = {
  list: (): Promise<ApiListResponse<Expense>> =>
    USE_MOCKS ? mockDelay({ data: expensesMock, total: expensesMock.length }) : http("/expenses"),
  create: (body: Omit<Expense, "id">): Promise<{ data: Expense }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as Expense })
      : http("/expenses", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Expense>): Promise<{ data: Partial<Expense> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/expenses/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
