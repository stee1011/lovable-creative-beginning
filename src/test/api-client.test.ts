import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { http } from "@/services/api/client";

describe("API client authentication", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("refreshes an expired access token and retries the original request", async () => {
    localStorage.setItem("nyundo.token", "expired-access");
    localStorage.setItem("nyundo.refresh", "valid-refresh");
    const fetchMock = vi.fn<typeof fetch>();
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ detail: "expired" }), { status: 401 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access: "new-access", refresh: "new-refresh" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ ready: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(http<{ ready: boolean }>("/bootstrap")).resolves.toEqual({ ready: true });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[2]?.[1]?.headers).toMatchObject({
      Authorization: "Bearer new-access",
    });
    expect(localStorage.getItem("nyundo.token")).toBe("new-access");
    expect(localStorage.getItem("nyundo.refresh")).toBe("new-refresh");
  });
});
