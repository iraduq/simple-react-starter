import { describe, expect, test } from "bun:test";
import { buildSafeGdprExport } from "../../lib/gdprExport";

describe("buildSafeGdprExport", () => {
  test("include doar datele personale și exclude roluri, permisiuni sau câmpuri interne", () => {
    const rawUser = {
      id: "internal-uuid-123",
      email: "ion.popescu@example.com",
      role: "admin",
      role_id: 1,
      permissions: ["MANAGE_USERS", "DELETE_ROOM", "VIEW_AUDIT"],
      first_name: "Ion",
      last_name: "Popescu",
      phone: "+40721000111",
      provider: "google",
      google_id: "google-secret-sub",
      avatar_url: "https://cdn.example.com/a.webp",
      created_at: "2026-05-10T10:00:00Z",
    } as any;

    const exported = buildSafeGdprExport(rawUser, { necessary: true });
    const serialized = JSON.stringify(exported);

    expect(exported.personal_data).toEqual({
      first_name: "Ion",
      last_name: "Popescu",
      email: "ion.popescu@example.com",
      phone: "+40721000111",
      language: "ro",
      account_created_at: "2026-05-10T10:00:00Z",
    });

    expect(serialized).not.toContain("admin");
    expect(serialized).not.toContain("MANAGE_USERS");
    expect(serialized).not.toContain("DELETE_ROOM");
    expect(serialized).not.toContain("permissions");
    expect(serialized).not.toContain("role_id");
    expect(serialized).not.toContain("internal-uuid-123");
    expect(serialized).not.toContain("google-secret-sub");
  });

  test("returnează personal_data: null pentru vizitatori neautentificați", () => {
    const exported = buildSafeGdprExport(null);
    expect(exported.personal_data).toBeNull();
  });
});
