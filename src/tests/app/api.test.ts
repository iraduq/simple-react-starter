import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { apiFetch, ApiError } from "../../lib/api";
import { clearAuthSession, hasStoredAuth, markAuthSession, purgeLegacyTokens } from "../../lib/session";

type Call = { path: string; headers: Record<string, string>; credentials?: RequestCredentials };
let calls: Call[] = [];
const realFetch = globalThis.fetch;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const serve = (handler: (call: Call) => Response) => {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const call = {
      path: String(input).replace(/^.*\/api/, ""),
      headers: (init?.headers ?? {}) as Record<string, string>,
      credentials: init?.credentials,
    };
    calls.push(call);
    return handler(call);
  }) as typeof fetch;
};

describe("apiFetch: sesiunea stă doar în cookie-uri", () => {
  beforeEach(() => {
    calls = [];
    localStorage.clear();
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
    clearAuthSession();
  });

  it("trimite cookie-urile și niciun header Authorization", async () => {
    markAuthSession();
    serve(() => json(200, { ok: true }));

    await apiFetch("/rooms-cookie");

    expect(calls[0].credentials).toBe("include");
    expect(calls[0].headers.Authorization).toBeUndefined();
  });

  it("nu salvează niciun token, nici dacă un răspuns ar conține unul", async () => {
    serve(() => json(200, { access_token: "a.b.c", refresh_token: "r" }));

    await apiFetch("/auth/login", { method: "POST", body: "{}" });

    expect(Object.values({ ...localStorage })).not.toContain("a.b.c");
    expect(Object.values({ ...localStorage })).not.toContain("r");
  });

  it("la 401 cere un cookie nou și repetă cererea", async () => {
    markAuthSession();
    let refreshed = false;
    serve((call) => {
      if (call.path === "/auth/refresh") {
        refreshed = true;
        return json(200, { message: "Token reîmprospătat cu succes." });
      }
      return refreshed ? json(200, { name: "Ana" }) : json(401, {});
    });

    const data = await apiFetch<{ name: string }>("/users/me-refresh");

    expect(data).toEqual({ name: "Ana" });
    expect(calls.map((c) => c.path)).toEqual(["/users/me-refresh", "/auth/refresh", "/users/me-refresh"]);
  });

  it("uită sesiunea când reîmprospătarea eșuează", async () => {
    markAuthSession();
    serve(() => json(401, {}));

    await expect(apiFetch("/users/me-expired")).rejects.toThrow("Sesiunea a expirat");

    expect(hasStoredAuth()).toBe(false);
  });

  it("șterge tokenurile rămase în browser de la versiunile vechi", () => {
    localStorage.setItem("casaesy_access_token", "vechi");
    localStorage.setItem("casaesy_refresh_token", "vechi");

    purgeLegacyTokens();

    expect(localStorage.getItem("casaesy_access_token")).toBeNull();
    expect(localStorage.getItem("casaesy_refresh_token")).toBeNull();
  });

  it("păstrează mesajul de eroare trimis de server", async () => {
    serve(() => json(409, { detail: "Camera este deja rezervată." }));

    const error = await apiFetch("/rooms-conflict").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(409);
    expect((error as ApiError).message).toBe("Camera este deja rezervată.");
  });
});
