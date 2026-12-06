/**
 * Quotations API contract.
 *
 * GET    /quotations          -> ApiListResponse<Quotation>   (query: ?search=&page=&limit=)
 * GET    /quotations/:id      -> ApiItemResponse<Quotation>
 * POST   /quotations          body: Omit<Quotation, "id">  -> ApiItemResponse<Quotation>
 * PATCH  /quotations/:id      body: Partial<Quotation>     -> ApiItemResponse<Quotation>
 * DELETE /quotations/:id      -> 204
 */
import type { Quotation, ApiListResponse } from "@/types";
import { quotationsMock } from "@/mocks/transactions.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const quotationsApi = {
  list: (): Promise<ApiListResponse<Quotation>> =>
    USE_MOCKS
      ? mockDelay({ data: quotationsMock, total: quotationsMock.length })
      : http("/quotations"),
  create: (body: Omit<Quotation, "id">): Promise<{ data: Quotation }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as Quotation })
      : http("/quotations", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Quotation>): Promise<{ data: Partial<Quotation> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/quotations/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
