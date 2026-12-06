/**
 * Support tickets API contract.
 *
 * GET    /support/tickets          -> ApiListResponse<Ticket>   (query: ?search=&page=&limit=)
 * GET    /support/tickets/:id      -> ApiItemResponse<Ticket>
 * POST   /support/tickets          body: Omit<Ticket, "id">  -> ApiItemResponse<Ticket>
 * PATCH  /support/tickets/:id      body: Partial<Ticket>     -> ApiItemResponse<Ticket>
 * DELETE /support/tickets/:id      -> 204
 */
import type { Ticket, ApiListResponse } from "@/types";
import { ticketsMock } from "@/mocks/transactions.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const ticketsApi = {
  list: (): Promise<ApiListResponse<Ticket>> =>
    USE_MOCKS
      ? mockDelay({ data: ticketsMock, total: ticketsMock.length })
      : http("/support/tickets"),
  create: (body: Omit<Ticket, "id">): Promise<{ data: Ticket }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id: "mock-" + Date.now() } as Ticket })
      : http("/support/tickets", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Ticket>): Promise<{ data: Partial<Ticket> }> =>
    USE_MOCKS
      ? mockDelay({ data: { ...body, id } })
      : http("/support/tickets/" + id, { method: "PATCH", body: JSON.stringify(body) }),
};
