/**
 * Suppliers API contract.
 *
 * GET    /suppliers          -> ApiListResponse<Supplier>   (query: ?search=&page=&limit=)
 * GET    /suppliers/:id      -> ApiItemResponse<Supplier>
 * POST   /suppliers          body: Omit<Supplier, "id">  -> ApiItemResponse<Supplier>
 * PATCH  /suppliers/:id      body: Partial<Supplier>     -> ApiItemResponse<Supplier>
 * DELETE /suppliers/:id      -> 204
 */
import type { Supplier, ApiListResponse } from "@/types";
import { suppliersMock } from "@/mocks/people.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const suppliersApi = {
  list: (): Promise<ApiListResponse<Supplier>> =>
    USE_MOCKS
      ? mockDelay({ data: suppliersMock, total: suppliersMock.length })
      : http("/suppliers"),
  create: (body: Omit<Supplier, "id">): Promise<{ data: Supplier }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as Supplier })
      : http("/suppliers", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Supplier>): Promise<{ data: Partial<Supplier> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/suppliers/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
