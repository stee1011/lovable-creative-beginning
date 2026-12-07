/** API client for the Django REST backend. Mocks are an explicit opt-in for UI-only development. */
export const API_BASE_URL: string =
  import.meta.env["VITE_API_BASE_URL"] ?? "http://localhost:8000/api/v1";
export const USE_MOCKS: boolean = import.meta.env["VITE_USE_MOCKS"] === "true";

/** Simulated latency so loading states look realistic. */
export const mockDelay = <T>(data: T, ms = 250): Promise<T> =>
  new Promise((res) => setTimeout(() => res(data), ms));

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const storage = typeof window !== "undefined" ? window.localStorage : null;
  const token = storage?.getItem("nyundo.token") ?? null;
  const request = (accessToken: string | null) =>
    fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...init?.headers,
      },
    });

  let res = await request(token);
  if (res.status === 401 && storage && path !== "/auth/refresh") {
    const refresh = storage.getItem("nyundo.refresh");
    if (refresh) {
      const refreshed = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (refreshed.ok) {
        const credentials = (await refreshed.json()) as { access?: string; refresh?: string };
        if (!credentials.access) {
          throw new Error("API refresh response did not contain an access token.");
        }
        storage.setItem("nyundo.token", credentials.access);
        if (credentials.refresh) storage.setItem("nyundo.refresh", credentials.refresh);
        res = await request(credentials.access);
      }
    }
  }
  if (res.status === 204) return undefined as T;
  const body = await res.text();
  if (!res.ok) {
    let message = body;
    try {
      const payload = JSON.parse(body) as { detail?: string; non_field_errors?: string[] };
      message = payload.detail ?? payload.non_field_errors?.join(", ") ?? body;
    } catch {
      message = body || res.statusText;
    }
    throw new Error(`API ${res.status}: ${message}`);
  }
  return JSON.parse(body) as T;
}
