/**
 * Categories API contract.
 *
 * GET    /categories          -> ApiListResponse<Category>   (query: ?search=&page=&limit=)
 * GET    /categories/:id      -> ApiItemResponse<Category>
 * POST   /categories          body: Omit<Category, "id">  -> ApiItemResponse<Category>
 * PATCH  /categories/:id      body: Partial<Category>     -> ApiItemResponse<Category>
 * DELETE /categories/:id      -> 204
 */
import type { Category, ApiListResponse } from "@/types";
import { categoriesMock } from "@/mocks/products.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const categoriesApi = {
  list: (): Promise<ApiListResponse<Category>> =>
    USE_MOCKS
      ? mockDelay({ data: categoriesMock, total: categoriesMock.length })
      : http("/categories"),
  create: (body: Omit<Category, "id">): Promise<{ data: Category }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as Category })
      : http("/categories", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Category>): Promise<{ data: Partial<Category> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/categories/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
