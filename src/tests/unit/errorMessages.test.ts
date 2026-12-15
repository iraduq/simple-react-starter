import { describe, expect, it } from "bun:test";
import {
  extractPydanticFieldErrors,
  humanizeError,
  isChunkLoadError,
  isTechnicalOrEnglishMessage,
  parseRetryAfter,
} from "../../lib/errorMessages";
import { ApiError } from "../../lib/api";
import { resolveCanonicalPath } from "../../lib/routeAliases";

const FORBIDDEN = [
  "Not Found",
  "Forbidden",
  "Unauthorized",
  "Internal Server Error",
  "Failed to fetch",
  "Unprocessable Entity",
  "undefined",
  "[object Object]",
  "detail",
];

function expectHumanRomanian(text: string) {
  expect(text.trim().length).toBeGreaterThan(5);
  for (const bad of FORBIDDEN) {
    expect(text).not.toContain(bad);
  }
}

describe("humanizeError", () => {
  it("traduce fiecare status HTTP într-un mesaj uman în română fără termeni tehnici", () => {
    const cases: { status: number; body: unknown; expectedKind: string }[] = [
      { status: 400, body: { detail: "Bad Request" }, expectedKind: "validation" },
      { status: 401, body: { detail: "Unauthorized" }, expectedKind: "auth" },
      { status: 403, body: { detail: "Forbidden" }, expectedKind: "forbidden" },
      { status: 404, body: { detail: "Not Found" }, expectedKind: "not_found" },
      { status: 408, body: { detail: "Request Timeout" }, expectedKind: "timeout" },
      { status: 409, body: { detail: "Conflict" }, expectedKind: "conflict" },
      { status: 422, body: { detail: "Unprocessable Entity" }, expectedKind: "validation" },
      { status: 429, body: { detail: "Too Many Requests" }, expectedKind: "rate_limit" },
      { status: 500, body: { detail: "Internal Server Error" }, expectedKind: "server" },
      { status: 502, body: { detail: "Bad Gateway" }, expectedKind: "waking_up" },
      { status: 503, body: { detail: "Service Unavailable" }, expectedKind: "waking_up" },
      { status: 504, body: { detail: "Gateway Timeout" }, expectedKind: "waking_up" },
    ];

    for (const c of cases) {
      const res = humanizeError({ status: c.status, body: c.body });
      expect(res.kind).toBe(c.expectedKind);
      expectHumanRomanian(res.title);
      expectHumanRomanian(res.message);
    }
  });

  it("transformă lista de erori Pydantic (422) în mesaje pe câmp în română", () => {
    const res = humanizeError(
      {
        status: 422,
        body: {
          detail: [
            {
              loc: ["body", "email"],
              msg: "value is not a valid email address",
              type: "value_error.email",
            },
            {
              loc: ["body", "password"],
              msg: "String should have at least 8 characters",
              type: "string_too_short",
              ctx: { min_length: 8 },
            },
          ],
        },
      },
      "register",
    );

    expect(res.kind).toBe("validation");
    expect(res.fieldErrors).toBeDefined();
    expect(res.fieldErrors?.email).toBe("Emailul nu pare corect.");
    expect(res.fieldErrors?.password).toBe("Parola trebuie să aibă minim 8 caractere.");
    expectHumanRomanian(res.message);
  });

  it("păstrează codul de referință X-Request-ID la 500 și Retry-After la 429", () => {
    const e500 = humanizeError({
      status: 500,
      requestId: "REQ-1234AB",
      body: { detail: "Internal Server Error" },
    });
    expect(e500.requestId).toBe("REQ-1234AB");
    expectHumanRomanian(e500.message);

    const e429 = humanizeError({
      status: 429,
      retryAfter: 42,
      body: { detail: "Too Many Requests" },
    });
    expect(e429.retryAfter).toBe(42);
    expect(e429.message).toContain("42");
    expectHumanRomanian(e429.message);
  });

  it("gestionează TypeError Failed to fetch, AbortError și ChunkLoadError", () => {
    const net = humanizeError(new TypeError("Failed to fetch"), "booking");
    expect(["offline", "waking_up"]).toContain(net.kind);
    expectHumanRomanian(net.message);

    const abort = new Error("The user aborted a request.");
    abort.name = "AbortError";
    const timedOut = humanizeError(abort, "chat");
    expect(timedOut.kind).toBe("timeout");
    expectHumanRomanian(timedOut.message);

    const chunk = new Error("Failed to fetch dynamically imported module: /assets/Room.js");
    expect(isChunkLoadError(chunk)).toBe(true);
    const chunkRes = humanizeError(chunk);
    expect(chunkRes.kind).toBe("chunk");
    expect(chunkRes.title).toContain("versiune nouă");
    expectHumanRomanian(chunkRes.message);
  });

  it("diferențiază mesajele implicite după context (chat vs booking vs payment vs login)", () => {
    const chatErr = humanizeError({ status: 500, body: {} }, "chat");
    const bookingErr = humanizeError({ status: 500, body: {} }, "booking");
    const paymentErr = humanizeError({ status: 500, body: {} }, "payment");
    const loginErr = humanizeError({ status: 401, body: {} }, "login");

    expect(chatErr.message).not.toBe(bookingErr.message);
    expect(paymentErr.message).not.toBe(bookingErr.message);
    expectHumanRomanian(loginErr.message);
  });

  it("preferă mesajul în română din backend și ignoră mesajele tehnice în engleză", () => {
    const ro = humanizeError(new ApiError("Camera este deja rezervată.", 409));
    expect(ro.message).toBe("Camera este deja rezervată.");

    const en = humanizeError({ status: 404, body: { detail: "Room not found in database" } }, "booking");
    expectHumanRomanian(en.message);
    expect(en.message).not.toContain("not found");
  });

  it("nu expune niciodată undefined, [object Object] sau JSON brut pentru inputuri ciudate", () => {
    for (const weird of [
      undefined,
      null,
      "",
      "undefined",
      "[object Object]",
      '{"detail":"Internal Server Error"}',
      { foo: "bar" },
      42,
    ]) {
      const res = humanizeError(weird, "general");
      expectHumanRomanian(res.title);
      expectHumanRomanian(res.message);
    }
  });

  it("mapează codurile semantice trimise de backend", () => {
    const rate = humanizeError({ status: 429, body: { code: "rate_limit_exceeded" } }, "login");
    expect(rate.kind).toBe("rate_limit");
    expectHumanRomanian(rate.message);

    const promo = humanizeError({ status: 400, body: { code: "promo_expired" } }, "booking");
    expectHumanRomanian(promo.message);
  });

  it("extrage erorile Pydantic și detectează mesajele tehnice / Retry-After", () => {
    const fields = extractPydanticFieldErrors({
      detail: [{ loc: ["body", "phone"], msg: "Field required", type: "missing" }],
    });
    expect(fields.phone).toBeDefined();
    expect(isTechnicalOrEnglishMessage("Internal Server Error")).toBe(true);
    expect(isTechnicalOrEnglishMessage("Camera este deja rezervată.")).toBe(false);
    expect(parseRetryAfter("60")).toBe(60);
    expect(parseRetryAfter(null)).toBeUndefined();
  });
});

describe("resolveCanonicalPath", () => {
  it("redirecționează rute cu slash la final, majuscule, diacritice sau aliasuri vechi", () => {
    expect(resolveCanonicalPath("/CAMERE/")).toBe("/camere");
    expect(resolveCanonicalPath("/facilități/")).toBe("/facilitati");
    expect(resolveCanonicalPath("/rezervările-mele")).toBe("/rezervarile-mele");
    expect(resolveCanonicalPath("/Rezervari")).toBe("/rezervarile-mele");
    expect(resolveCanonicalPath("/check-in/BK-1A2B")).toBe("/checkin/BK-1A2B");
    expect(resolveCanonicalPath("/camera/abc-UUID-123")).toBe("/camere/abc-UUID-123");
    expect(resolveCanonicalPath("/camere")).toBeNull();
    expect(resolveCanonicalPath("/")).toBeNull();
  });
});
