/**
 * Auth API contract (NOT implemented — demo login only, no real security).
 * POST /auth/login   body: { email, password } -> { token: string, user: DemoUser }
 * POST /auth/logout  -> 204
 * GET  /auth/me      -> { user: DemoUser }
 */
import type { DemoUser } from "@/types";
import { demoUsers } from "@/mocks/people.mock";
import { USE_MOCKS, http, mockDelay } from "./client";

export const authApi = {
  login: (email: string, password: string): Promise<{ token: string; user: DemoUser }> => {
    if (!USE_MOCKS)
      return http("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    const user = demoUsers.find((u) => u.email === email);
    return user
      ? mockDelay({ token: "demo-token", user })
      : Promise.reject(new Error("Unknown demo account"));
  },
};
