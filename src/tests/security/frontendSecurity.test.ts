import { describe, it, expect } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { buildSafeGdprExport } from "../../lib/gdprExport";
import { sanitizeRichText } from "../../lib/sanitizeHtml";

describe("sanitizeRichText împotriva XSS", () => {
  it.each([
    "<script>alert(1)</script>",
    "<img src=x onerror=alert(1)>",
    "<svg onload=alert(1)>",
    "<iframe src=//evil>",
    '<a href="javascript:alert(1)">x</a>',
    '<b onclick="alert(1)">x</b>',
    "<style>*{display:none}</style>",
    "<SCRIPT>alert(1)</SCRIPT>",
    "<object data=x>",
    "<form action=//evil>",
    "<!-- c -->",
    "<b >x",
    "<b/onmouseover=alert(1)>",
  ])("neutralizează %s", (payload) => {
    const host = document.createElement("div");
    host.innerHTML = sanitizeRichText(payload);
    const elements = Array.from(host.querySelectorAll("*"));
    expect(elements.every((el) => /^(B|STRONG|I|EM|U|S|CODE|PRE)$/.test(el.tagName))).toBe(true);
    expect(elements.every((el) => el.attributes.length === 0)).toBe(true);
  });

  it.each(["b", "strong", "i", "em", "u", "s", "code", "pre", "B", "Strong"])("păstrează tag-ul simplu <%s>", (tag) => {
    expect(sanitizeRichText(`<${tag}>x</${tag}>`)).toBe(`<${tag}>x</${tag}>`);
  });

  it("acceptă text gol sau lipsă", () => {
    expect(sanitizeRichText("")).toBe("");
    expect(sanitizeRichText(undefined as unknown as string)).toBe("");
  });
});

describe("exportul GDPR", () => {
  const user = {
    email: "ana@x.ro",
    role: "admin",
    first_name: " Ana ",
    last_name: "",
    phone: "  ",
    permissions: ["users:delete"],
    provider: "google",
    avatar_url: "https://x/a.png",
    created_at: "2026-01-01",
  };

  it.each(["admin", "users:delete", "google", "a.png", "permissions", "role"])("nu include „%s”", (secret) => {
    expect(JSON.stringify(buildSafeGdprExport(user))).not.toContain(secret);
  });

  it("curăță spațiile și pune null în loc de gol", () => {
    expect(buildSafeGdprExport(user).personal_data).toMatchObject({ first_name: "Ana", last_name: null, phone: null });
  });

  it("fără utilizator nu inventează date", () => {
    expect(buildSafeGdprExport(null).personal_data).toBeNull();
  });

  it("include preferințele cookie doar când sunt date", () => {
    expect("cookie_preferences" in buildSafeGdprExport(user)).toBe(false);
    expect(buildSafeGdprExport(user, { analytics: false }).cookie_preferences).toEqual({ analytics: false });
  });
});

describe("analiza statică a codului sursă", () => {
  const root = join(import.meta.dir, "..", "..");
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) {
        if (name !== "tests") walk(path);
      } else if (/\.(ts|tsx)$/.test(name)) files.push(path);
    }
  };
  walk(root);
  const offenders = (pattern: RegExp) => files.filter((f) => pattern.test(readFileSync(f, "utf8")));

  it("scanează efectiv fișierele aplicației", () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it.each([
    ["chei secrete Stripe", /sk_(live|test)_[A-Za-z0-9]{10,}/],
    ["chei private", /-----BEGIN (RSA |EC )?PRIVATE KEY-----/],
    ["chei Google API", /AIza[0-9A-Za-z_-]{35}/],
    ["token de bot Telegram", /\b\d{8,10}:AA[A-Za-z0-9_-]{30,}/],
    ["apeluri eval()", /(^|[^.\w])eval\(/m],
    ["tokenuri salvate în localStorage", /localStorage\.setItem\(\s*["'`][^"'`]*(access|refresh)_?token/i],
  ])("codul nu conține %s", (_, pattern) => {
    expect(offenders(pattern)).toEqual([]);
  });
});
