/**
 * Purchase orders API contract.
 *
 * GET    /purchase-orders          -> ApiListResponse<PurchaseOrder>   (query: ?search=&page=&limit=)
 * GET    /purchase-orders/:id      -> ApiItemResponse<PurchaseOrder>
 * POST   /purchase-orders          body: Omit<PurchaseOrder, "id">  -> ApiItemResponse<PurchaseOrder>
 * PATCH  /purchase-orders/:id      body: Partial<PurchaseOrder>     -> ApiItemResponse<PurchaseOrder>
 * DELETE /purchase-orders/:id      -> 204
 */
import type { PurchaseOrder, ApiListResponse } from "@/types";
import { purchaseOrdersMock } from "@/mocks/transactions.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const purchasesApi = {
  list: (): Promise<ApiListResponse<PurchaseOrder>> =>
    USE_MOCKS
      ? mockDelay({ data: purchaseOrdersMock, total: purchaseOrdersMock.length })
      : http("/purchase-orders"),
  create: (body: Omit<PurchaseOrder, "id">): Promise<{ data: PurchaseOrder }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as PurchaseOrder })
      : http("/purchase-orders", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<PurchaseOrder>): Promise<{ data: Partial<PurchaseOrder> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/purchase-orders/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
