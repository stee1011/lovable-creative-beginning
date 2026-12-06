/**
 * Inventory movements API contract.
 *
 * GET    /inventory/movements          -> ApiListResponse<InventoryMovement>   (query: ?search=&page=&limit=)
 * GET    /inventory/movements/:id      -> ApiItemResponse<InventoryMovement>
 * POST   /inventory/movements          body: Omit<InventoryMovement, "id">  -> ApiItemResponse<InventoryMovement>
 * PATCH  /inventory/movements/:id      body: Partial<InventoryMovement>     -> ApiItemResponse<InventoryMovement>
 * DELETE /inventory/movements/:id      -> 204
 */
import type { InventoryMovement, ApiListResponse } from "@/types";
import { movementsMock } from "@/mocks/transactions.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const inventoryApi = {
  list: (): Promise<ApiListResponse<InventoryMovement>> =>
    USE_MOCKS
      ? mockDelay({ data: movementsMock, total: movementsMock.length })
      : http("/inventory/movements"),
  create: (body: Omit<InventoryMovement, "id">): Promise<{ data: InventoryMovement }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as InventoryMovement })
      : http("/inventory/movements", { method: "POST", body: JSON.stringify(body) }),
  update: (
    id: string,
    body: Partial<InventoryMovement>,
  ): Promise<{ data: Partial<InventoryMovement> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/inventory/movements/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
