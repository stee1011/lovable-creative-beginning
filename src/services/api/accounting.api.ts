/**
 * Ledger entries API contract.
 *
 * GET    /accounting/journal          -> ApiListResponse<LedgerEntry>   (query: ?search=&page=&limit=)
 * GET    /accounting/journal/:id      -> ApiItemResponse<LedgerEntry>
 * POST   /accounting/journal          body: Omit<LedgerEntry, "id">  -> ApiItemResponse<LedgerEntry>
 * PATCH  /accounting/journal/:id      body: Partial<LedgerEntry>     -> ApiItemResponse<LedgerEntry>
 * DELETE /accounting/journal/:id      -> 204
 */
import type { LedgerEntry, ApiListResponse } from "@/types";
import { ledgerMock } from "@/mocks/transactions.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const accountingApi = {
  list: (): Promise<ApiListResponse<LedgerEntry>> =>
    USE_MOCKS
      ? mockDelay({ data: ledgerMock, total: ledgerMock.length })
      : http("/accounting/journal"),
  create: (body: Omit<LedgerEntry, "id">): Promise<{ data: LedgerEntry }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as LedgerEntry })
      : http("/accounting/journal", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<LedgerEntry>): Promise<{ data: Partial<LedgerEntry> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/accounting/journal/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
