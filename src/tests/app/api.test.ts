import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { apiFetch, ApiError } from "../../lib/api";
import { clearAuthTokens, getAccessToken, setAccessToken, setRefreshToken } from "../../lib/token";

type Call = { url: string; auth?: string };
let calls: Call[] = [];
const realFetch = globalThis.fetch;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const jwt = (secondsFromNow: number) =>
  `h.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + secondsFromNow }))}.s`;

const serve = (handler: (call: Call) => Response) => {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const call = { url: String(input), auth: (init?.headers as Record<string, string>)?.Authorization };
    calls.push(call);
    return handler(call);
  }) as typeof fetch;
};

describe("apiFetch: sesiune și erori", () => {
  beforeEach(() => {
    calls = [];
    clearAuthTokens();
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
    clearAuthTokens();
  });

  it("trimite tokenul valid ca Bearer", async () => {
    const token = jwt(600);
    setAccessToken(token);
    serve(() => json(200, { ok: true }));

    await apiFetch("/rooms-bearer");

    expect(calls[0].auth).toBe(`Bearer ${token}`);
  });

  it("reîmprospătează sesiunea la 401 și repetă cererea cu tokenul nou", async () => {
    const fresh = jwt(900);
    setAccessToken(jwt(600));
    setRefreshToken("r1");
    serve((call) => {
      if (call.url.endsWith("/auth/refresh")) return json(200, { access_token: fresh });
      return call.auth === `Bearer ${fresh}` ? json(200, { name: "Ana" }) : json(401, {});
    });

    const data = await apiFetch<{ name: string }>("/users/me-refresh");

    expect(data).toEqual({ name: "Ana" });
    expect(calls.map((c) => c.url.replace(/^.*\/api/, ""))).toEqual([
      "/users/me-refresh",
      "/auth/refresh",
      "/users/me-refresh",
    ]);
  });

  it("șterge tokenurile când reîmprospătarea eșuează", async () => {
    setAccessToken(jwt(600));
    setRefreshToken("expirat");
    serve(() => json(401, {}));

    await expect(apiFetch("/users/me-expired")).rejects.toThrow("Sesiunea a expirat");

    expect(getAccessToken()).toBeNull();
  });

  it("păstrează mesajul de eroare trimis de server", async () => {
    serve(() => json(409, { detail: "Camera este deja rezervată." }));

    const error = await apiFetch("/rooms-conflict").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(409);
    expect((error as ApiError).message).toBe("Camera este deja rezervată.");
  });
});
