/**
 * Products API contract.
 *
 * GET    /products          -> ApiListResponse<Product>   (query: ?search=&page=&limit=)
 * GET    /products/:id      -> ApiItemResponse<Product>
 * POST   /products          body: Omit<Product, "id">  -> ApiItemResponse<Product>
 * PATCH  /products/:id      body: Partial<Product>     -> ApiItemResponse<Product>
 * DELETE /products/:id      -> 204
 */
import type { Product, ApiListResponse } from "@/types";
import { productsMock } from "@/mocks/products.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const productsApi = {
  list: (): Promise<ApiListResponse<Product>> =>
    USE_MOCKS ? mockDelay({ data: productsMock, total: productsMock.length }) : http("/products"),
  create: (body: Omit<Product, "id">): Promise<{ data: Product }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as Product })
      : http("/products", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Product>): Promise<{ data: Partial<Product> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/products/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
