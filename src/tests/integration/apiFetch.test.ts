import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { jsonResponse, mockFetch, restoreFetch } from "../helpers/mockFetch";
import { ApiError, apiFetch, ensureFreshSession, refreshSession } from "../../lib/api";
import { del, fetchBlob, get, patch, post, put, upload } from "../../lib/admin";
import { subscribeToBroadcastSync, type SyncMessage } from "../../lib/broadcastSync";
import { clearAuthSession, hasStoredAuth, markAuthSession } from "../../lib/session";

beforeEach(() => localStorage.clear());
afterEach(() => {
  restoreFetch();
  clearAuthSession();
});

const failure = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return error as ApiError;
  }
  throw new Error("cererea trebuia să eșueze");
};

describe("mesajele de eroare ale serverului", () => {
  it.each([
    [{ detail: "Camera e ocupată." }, "Camera e ocupată."],
    [{ detail: { message: "Limită atinsă." } }, "Limită atinsă."],
    [{ message: "Date greșite." }, "Date greșite."],
    [{ message: "Validare", details: [{ field: "email", message: "invalid" }] }, "Validare (email: invalid)"],
    [{ details: [{ message: "a" }, { message: "b" }] }, "a · b"],
    [{ message: "Doar titlu", details: [{}] }, "Doar titlu"],
  ])("din %p scoate „%s”", async (body, expected) => {
    mockFetch(() => jsonResponse(400, body));
    expect((await failure(apiFetch("/x-err", { method: "POST" }))).message).toBe(expected);
  });

  it("din corp gol 400 întoarce un mesaj uman în română, nu Error 400", async () => {
    mockFetch(() => jsonResponse(400, {}));
    const msg = (await failure(apiFetch("/x-err", { method: "POST" }))).message;
    expect(msg).not.toMatch(/Error 400|Bad Request/i);
    expect(msg.length).toBeGreaterThan(8);
  });

  it("răspunsul non-JSON 502 întoarce un mesaj uman în română și păstrează statusul", async () => {
    mockFetch(() => new Response("<html>", { status: 502 }));
    const error = await failure(apiFetch("/x-html"));
    expect(error.status).toBe(502);
    expect(error.message).not.toMatch(/Error 502|Bad Gateway/i);
    expect(error.message.length).toBeGreaterThan(8);
  });

  it("ApiError păstrează detaliile și corpul original", async () => {
    const body = { details: [{ field: "phone", message: "greșit" }] };
    mockFetch(() => jsonResponse(422, body));
    const error = await failure(apiFetch("/x-422"));
    expect(error).toBeInstanceOf(ApiError);
    expect(error.details).toEqual(body.details);
    expect(error.response?.data).toEqual(body);
  });
});

describe("forma cererilor", () => {
  it("pune Content-Type JSON implicit", async () => {
    const calls = mockFetch();
    await apiFetch("/x-ct", { method: "POST", body: "{}" });
    expect(calls[0].headers["Content-Type"]).toBe("application/json");
  });

  it("la FormData lasă browserul să pună Content-Type", async () => {
    const calls = mockFetch();
    await upload("/x-upload", new FormData());
    expect(calls[0].headers["Content-Type"]).toBeUndefined();
    expect(calls[0].method).toBe("POST");
  });

  it("204 întoarce undefined", async () => {
    mockFetch(() => new Response(null, { status: 204 }));
    expect(await apiFetch("/x-204", { method: "DELETE" })).toBeUndefined();
  });

  it("helperele get/post/patch/put/del folosesc metoda lor", async () => {
    const calls = mockFetch();
    await get("/h-get");
    await post("/h-post", { a: 1 });
    await patch("/h-patch", { a: 2 });
    await put("/h-put", { a: 3 });
    await del("/h-del");
    expect(calls.map((c) => c.method)).toEqual(["GET", "POST", "PATCH", "PUT", "DELETE"]);
    expect(calls[1].body).toEqual({ a: 1 });
  });

  it("post fără corp nu trimite body", async () => {
    const calls = mockFetch();
    await post("/h-empty");
    expect(calls[0].body).toBeNull();
  });
});

describe("cereri GET identice simultane", () => {
  it("pleacă o singură cerere", async () => {
    const calls = mockFetch(() => jsonResponse(200, { n: 1 }));
    const [a, b, c] = await Promise.all([apiFetch("/same"), apiFetch("/same"), apiFetch("/same")]);
    expect(calls).toHaveLength(1);
    expect(a).toEqual(b);
    expect(b).toEqual(c);
  });

  it("după răspuns, o cerere nouă pleacă din nou", async () => {
    const calls = mockFetch();
    await apiFetch("/again");
    await apiFetch("/again");
    expect(calls).toHaveLength(2);
  });

  it("POST-urile nu sunt niciodată unite", async () => {
    const calls = mockFetch();
    await Promise.all([apiFetch("/pay", { method: "POST" }), apiFetch("/pay", { method: "POST" })]);
    expect(calls).toHaveLength(2);
  });

  it("headere diferite înseamnă cereri diferite", async () => {
    const calls = mockFetch();
    await Promise.all([apiFetch("/h", { headers: { A: "1" } }), apiFetch("/h", { headers: { A: "2" } })]);
    expect(calls).toHaveLength(2);
  });
});

describe("sincronizare între taburi după mutații", () => {
  const collect = async (action: () => Promise<unknown>) => {
    const seen: SyncMessage[] = [];
    const off = subscribeToBroadcastSync((m) => seen.push(m));
    await action().catch(() => {});
    off();
    return seen;
  };

  it("un POST reușit anunță schimbarea", async () => {
    mockFetch();
    const seen = await collect(() => apiFetch("/bookings", { method: "POST", body: '{"a":1}' }));
    expect(seen[0].topics).toContain("bookings");
  });

  it("nu trimite conținutul cererii către alte taburi și nu îl lasă în localStorage", async () => {
    mockFetch();
    const seen = await collect(() =>
      apiFetch("/auth/login", { method: "POST", body: '{"email":"a@x.ro","password":"ParolaSecreta1"}' }),
    );
    expect(seen[0].payload).toBeUndefined();
    expect(JSON.stringify({ ...localStorage })).not.toContain("ParolaSecreta1");
  });

  it("confirmarea parolei nu reîncarcă paginile deschise", async () => {
    mockFetch();
    const seen = await collect(() =>
      apiFetch("/admin/env/confirm-password", { method: "POST", body: '{"password":"x"}' }),
    );
    expect(seen).toHaveLength(0);
  });

  it("un GET nu anunță nimic", async () => {
    mockFetch();
    expect(await collect(() => apiFetch("/bookings-read"))).toHaveLength(0);
  });

  it("un POST eșuat nu anunță nimic", async () => {
    mockFetch(() => jsonResponse(500, {}));
    expect(await collect(() => apiFetch("/bookings", { method: "POST" }))).toHaveLength(0);
  });
});

describe("reînnoirea sesiunii", () => {
  it("fără sesiune nu întreabă serverul", async () => {
    const calls = mockFetch();
    expect(await refreshSession()).toBe(false);
    expect(calls).toHaveLength(0);
  });

  it.each([401, 403])("la %p sesiunea e uitată", async (status) => {
    markAuthSession();
    mockFetch(() => jsonResponse(status, {}));
    expect(await refreshSession()).toBe(false);
    expect(hasStoredAuth()).toBe(false);
  });

  it.each([429, 500, 503])("la %p (temporar) sesiunea rămâne", async (status) => {
    markAuthSession();
    mockFetch(() => jsonResponse(status, {}));
    expect((await failure(refreshSession())).status).toBe(503);
    expect(hasStoredAuth()).toBe(true);
  });

  it("fără rețea sesiunea rămâne", async () => {
    markAuthSession();
    mockFetch(() => {
      throw new TypeError("offline");
    });
    await failure(refreshSession());
    expect(hasStoredAuth()).toBe(true);
  });

  it("apelurile simultane fac o singură reînnoire", async () => {
    markAuthSession();
    const calls = mockFetch();
    await Promise.all([refreshSession(), refreshSession(), refreshSession()]);
    expect(calls).toHaveLength(1);
  });

  it("ensureFreshSession reînnoiește doar când e aproape expirată", async () => {
    markAuthSession();
    const calls = mockFetch();
    await ensureFreshSession();
    expect(calls).toHaveLength(0);

    localStorage.setItem("casaesy_refreshed_at", "0");
    await ensureFreshSession();
    expect(calls.map((c) => c.path)).toEqual(["/auth/refresh"]);
  });

  it("401 pe login nu încearcă reînnoirea", async () => {
    markAuthSession();
    const calls = mockFetch(() => jsonResponse(401, { detail: "Parolă greșită." }));
    expect((await failure(apiFetch("/auth/login", { method: "POST" }))).message).toBe("Parolă greșită.");
    expect(calls).toHaveLength(1);
  });

  it("dacă și după reînnoire vine 401, sesiunea se închide", async () => {
    markAuthSession();
    mockFetch((c) => jsonResponse(c.path === "/auth/refresh" ? 200 : 401, {}));
    expect((await failure(apiFetch("/mereu-401"))).status).toBe(401);
    expect(hasStoredAuth()).toBe(false);
  });
});

describe("descărcări de fișiere", () => {
  it("întoarce conținutul fișierului", async () => {
    mockFetch(() => new Response("PDF"));
    expect(await (await fetchBlob("/f")).text()).toBe("PDF");
  });

  it.each([
    [{ detail: "Factura nu există." }, "Factura nu există."],
    [{ message: "Interzis." }, "Interzis."],
    [{}, "Descărcarea fișierului a eșuat."],
  ])("la eroare %p aruncă „%s”", async (body, expected) => {
    mockFetch(() => jsonResponse(404, body));
    expect((await failure(fetchBlob("/f"))).message).toBe(expected);
  });
});
