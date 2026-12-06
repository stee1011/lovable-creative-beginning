/**
 * Sales API contract.
 *
 * GET    /sales          -> ApiListResponse<Sale>   (query: ?search=&page=&limit=)
 * GET    /sales/:id      -> ApiItemResponse<Sale>
 * POST   /sales          body: Omit<Sale, "id">  -> ApiItemResponse<Sale>
 * PATCH  /sales/:id      body: Partial<Sale>     -> ApiItemResponse<Sale>
 * DELETE /sales/:id      -> 204
 */
import type { Sale, ApiListResponse } from "@/types";
import { salesMock } from "@/mocks/transactions.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const salesApi = {
  list: (): Promise<ApiListResponse<Sale>> =>
    USE_MOCKS ? mockDelay({ data: salesMock, total: salesMock.length }) : http("/sales"),
  create: (body: Omit<Sale, "id">): Promise<{ data: Sale }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as Sale })
      : http("/sales", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Sale>): Promise<{ data: Partial<Sale> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/sales/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
