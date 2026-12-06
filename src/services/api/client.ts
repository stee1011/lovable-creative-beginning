/**
 * API client for Nyundo Ltd.
 *
 * FRONTEND-ONLY PHASE: USE_MOCKS is true, so no HTTP request is ever sent.
 * To connect the real backend later, set VITE_USE_MOCKS=false and VITE_API_BASE_URL
 * (e.g. http://localhost:8000/api/v1) and each *.api.ts file will call `http()` instead of its mock.
 */
export const API_BASE_URL: string = import.meta.env["VITE_API_BASE_URL"] ?? "http://localhost:8000/api/v1";
export const USE_MOCKS: boolean = import.meta.env["VITE_USE_MOCKS"] !== "false";

/** Simulated latency so loading states look realistic. */
export const mockDelay = <T,>(data: T, ms = 250): Promise<T> => new Promise((res) => setTimeout(() => res(data), ms));

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  if (USE_MOCKS) throw new Error(`Real API disabled in demo mode (attempted ${path})`);
  const token = typeof window !== "undefined" ? window.localStorage.getItem("nyundo.token") : null;
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init?.headers },
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return (await res.json()) as T;
}
