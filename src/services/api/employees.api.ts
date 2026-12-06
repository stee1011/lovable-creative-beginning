/**
 * Employees API contract.
 *
 * GET    /employees          -> ApiListResponse<Employee>   (query: ?search=&page=&limit=)
 * GET    /employees/:id      -> ApiItemResponse<Employee>
 * POST   /employees          body: Omit<Employee, "id">  -> ApiItemResponse<Employee>
 * PATCH  /employees/:id      body: Partial<Employee>     -> ApiItemResponse<Employee>
 * DELETE /employees/:id      -> 204
 */
import type { Employee, ApiListResponse } from "@/types";
import { employeesMock } from "@/mocks/people.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const employeesApi = {
  list: (): Promise<ApiListResponse<Employee>> =>
    USE_MOCKS
      ? mockDelay({ data: employeesMock, total: employeesMock.length })
      : http("/employees"),
  create: (body: Omit<Employee, "id">): Promise<{ data: Employee }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as Employee })
      : http("/employees", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Employee>): Promise<{ data: Partial<Employee> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/employees/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
