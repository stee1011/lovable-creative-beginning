/**
 * Online orders API contract.
 *
 * GET    /orders          -> ApiListResponse<Order>   (query: ?search=&page=&limit=)
 * GET    /orders/:id      -> ApiItemResponse<Order>
 * POST   /orders          body: Omit<Order, "id">  -> ApiItemResponse<Order>
 * PATCH  /orders/:id      body: Partial<Order>     -> ApiItemResponse<Order>
 * DELETE /orders/:id      -> 204
 */
import type { Order, ApiListResponse } from "@/types";
import { ordersMock } from "@/mocks/transactions.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const ordersApi = {
  list: (): Promise<ApiListResponse<Order>> =>
    USE_MOCKS ? mockDelay({ data: ordersMock, total: ordersMock.length }) : http("/orders"),
  create: (body: Omit<Order, "id">): Promise<{ data: Order }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as Order })
      : http("/orders", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Order>): Promise<{ data: Partial<Order> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/orders/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
