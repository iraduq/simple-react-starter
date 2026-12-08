import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../../components/ProtectedRoute";
import { apiFetch, ensureFreshSession, setSessionExpiredHandler } from "../../lib/api";
import { clearAuthSession, hasStoredAuth, markAuthSession } from "../../lib/session";

const realFetch = globalThis.fetch;
const realNow = Date.now;
let paths: string[] = [];

const serve = (handler: (path: string) => number | "offline") => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const path = String(input).replace(/^.*\/api/, "");
    paths.push(path);
    const status = handler(path);
    if (status === "offline") throw new TypeError("Failed to fetch");
    return new Response("{}", { status, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
};

const minutesLater = (minutes: number) => {
  const later = realNow() + minutes * 60_000;
  Date.now = () => later;
};

beforeEach(() => {
  paths = [];
  localStorage.clear();
  setSessionExpiredHandler(() => {});
});

afterEach(() => {
  cleanup();
  Date.now = realNow;
  globalThis.fetch = realFetch;
  clearAuthSession();
});

describe("rămâi conectat", () => {
  it("reînnoiește cookie-ul înainte să expire, fără să aștepte un 401", async () => {
    markAuthSession();
    serve(() => 200);
    minutesLater(25);

    await apiFetch("/orders/cart-fresh");

    expect(paths).toEqual(["/auth/refresh", "/orders/cart-fresh"]);
  });

  it("nu reînnoiește un cookie proaspăt și nu deranjează vizitatorii anonimi", async () => {
    serve(() => 200);
    minutesLater(120);
    await ensureFreshSession();
    Date.now = realNow;
    markAuthSession();
    await ensureFreshSession();

    expect(paths).toEqual([]);
  });

  it.each([429, 500, 503, "offline" as const])("o problemă temporară (%s) nu te deconectează", async (problem) => {
    markAuthSession();
    let expired = false;
    setSessionExpiredHandler(() => (expired = true));
    serve((path) => (path === "/auth/refresh" ? problem : 401));

    await apiFetch(`/users/me-${problem}`).catch(() => {});

    expect(hasStoredAuth()).toBe(true);
    expect(expired).toBe(false);
  });

  it("pagina protejată nu te trimite la login când serverul nu răspunde", async () => {
    markAuthSession();
    serve(() => 503);

    render(
      <MemoryRouter initialEntries={["/profil"]}>
        <Routes>
          <Route path="/profil" element={<ProtectedRoute>Date personale</ProtectedRoute>} />
          <Route path="/login" element={<p>Pagina de login</p>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText(/nu răspunde/i)).toBeTruthy();
    expect(screen.queryByText("Pagina de login")).toBeNull();
    expect(hasStoredAuth()).toBe(true);
  });
});
