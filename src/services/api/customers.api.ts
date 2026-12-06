/**
 * Customers API contract.
 *
 * GET    /customers          -> ApiListResponse<Customer>   (query: ?search=&page=&limit=)
 * GET    /customers/:id      -> ApiItemResponse<Customer>
 * POST   /customers          body: Omit<Customer, "id">  -> ApiItemResponse<Customer>
 * PATCH  /customers/:id      body: Partial<Customer>     -> ApiItemResponse<Customer>
 * DELETE /customers/:id      -> 204
 */
import type { Customer, ApiListResponse } from "@/types";
import { customersMock } from "@/mocks/people.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const customersApi = {
  list: (): Promise<ApiListResponse<Customer>> =>
    USE_MOCKS
      ? mockDelay({ data: customersMock, total: customersMock.length })
      : http("/customers"),
  create: (body: Omit<Customer, "id">): Promise<{ data: Customer }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as Customer })
      : http("/customers", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Customer>): Promise<{ data: Partial<Customer> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/customers/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
