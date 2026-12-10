import { describe, it, expect, beforeEach } from "bun:test";
import { clearAuthSession, hasStoredAuth, isRefreshDue, markAuthSession, purgeLegacyTokens } from "../../lib/session";

beforeEach(() => localStorage.clear());

describe("marcajul de sesiune", () => {
  it("un vizitator nou nu are sesiune", () => {
    expect(hasStoredAuth()).toBe(false);
    expect(isRefreshDue()).toBe(false);
  });

  it("markAuthSession o creează, clearAuthSession o șterge", () => {
    markAuthSession();
    expect(hasStoredAuth()).toBe(true);
    clearAuthSession();
    expect(hasStoredAuth()).toBe(false);
  });

  it("nu cere reînnoire imediat după login", () => {
    markAuthSession();
    expect(isRefreshDue()).toBe(false);
  });

  it.each([
    [19, false],
    [21, true],
    [120, true],
  ])("după %p minute reînnoirea e necesară: %p", (minutes, due) => {
    markAuthSession();
    localStorage.setItem("casaesy_refreshed_at", String(Date.now() - minutes * 60_000));
    expect(isRefreshDue()).toBe(due);
  });

  it("purgeLegacyTokens șterge tokenurile vechi și păstrează restul", () => {
    localStorage.setItem("casaesy_access_token", "a");
    localStorage.setItem("casaesy_refresh_token", "r");
    localStorage.setItem("altceva", "1");

    purgeLegacyTokens();

    expect(localStorage.getItem("casaesy_access_token")).toBeNull();
    expect(localStorage.getItem("casaesy_refresh_token")).toBeNull();
    expect(localStorage.getItem("altceva")).toBe("1");
  });

  it("marcajul salvat nu conține nimic secret", () => {
    markAuthSession();
    expect(localStorage.getItem("casaesy_auth_session")).toBe("1");
  });
});
