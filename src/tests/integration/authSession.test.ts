import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { jsonResponse, mockFetch, restoreFetch } from "../helpers/mockFetch";
import { clearSession, fetchSession, getCachedUser, hasSession, invalidateSession, onSessionChange } from "../../lib/auth";
import { hasStoredAuth, markAuthSession } from "../../lib/session";

const USER = { email: "ana@x.ro", role: "customer", first_name: "Ana" };

beforeEach(() => {
  localStorage.clear();
  invalidateSession();
});
afterEach(async () => {
  mockFetch();
  await clearSession();
  restoreFetch();
});

describe("fetchSession", () => {
  it("un vizitator anonim nu generează cereri", async () => {
    const calls = mockFetch();
    expect(await fetchSession(true)).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it("citește utilizatorul și îl ține în cache", async () => {
    markAuthSession();
    const calls = mockFetch(() => jsonResponse(200, USER));
    expect(await fetchSession(true)).toEqual(USER);
    expect(await fetchSession()).toEqual(USER);
    expect(calls).toHaveLength(1);
    expect(getCachedUser()).toEqual(USER);
    expect(hasSession()).toBe(true);
  });

  it("păstrează utilizatorul cunoscut când serverul cade", async () => {
    markAuthSession();
    mockFetch(() => jsonResponse(200, USER));
    await fetchSession(true);
    mockFetch(() => jsonResponse(500, {}));
    expect(await fetchSession(true)).toEqual(USER);
  });

  it("uită utilizatorul când serverul refuză cu 403", async () => {
    markAuthSession();
    mockFetch(() => jsonResponse(200, USER));
    await fetchSession(true);
    mockFetch(() => jsonResponse(403, {}));
    expect(await fetchSession(true)).toBeNull();
    expect(hasSession()).toBe(false);
  });
});

describe("clearSession (logout)", () => {
  it("anunță serverul, șterge datele locale și notifică interfața", async () => {
    markAuthSession();
    localStorage.setItem("casa_esy_active_order_code", "ABC");
    const calls = mockFetch();
    let notified = 0;
    const off = onSessionChange(() => notified++);

    await clearSession();
    off();

    expect(calls.map((c) => c.path)).toEqual(["/auth/logout"]);
    expect(hasStoredAuth()).toBe(false);
    expect(localStorage.getItem("casa_esy_active_order_code")).toBeNull();
    expect(notified).toBe(1);
  });

  it("fără sesiune nu apelează serverul", async () => {
    const calls = mockFetch();
    await clearSession();
    expect(calls).toHaveLength(0);
  });

  it("reușește și fără rețea", async () => {
    markAuthSession();
    mockFetch(() => {
      throw new TypeError("offline");
    });
    await clearSession();
    expect(hasStoredAuth()).toBe(false);
  });
});
