import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { jsonResponse, mockFetch, restoreFetch } from "../helpers/mockFetch";
import { chatSessionId, forgetChat, pageStayContext, rateReply, sendChatMessage, trackChatFunnelStep } from "../../lib/chatApi";
import { aiChatBase } from "../../lib/config";
import { markAuthSession } from "../../lib/session";

beforeEach(() => localStorage.clear());
afterEach(() => {
  restoreFetch();
  window.history.replaceState(null, "", "/");
});

const stream = (...chunks: string[]) =>
  new Response(
    new ReadableStream({
      start(controller) {
        chunks.forEach((c) => controller.enqueue(new TextEncoder().encode(c)));
        controller.close();
      },
    }),
  );

const event = (data: unknown) => `data: ${JSON.stringify(data)}\n\n`;

describe("sendChatMessage (streaming)", () => {
  it("adună textul bucată cu bucată și întoarce răspunsul final", async () => {
    mockFetch(() =>
      stream(event({ type: "token", text: "Bună" }), event({ type: "token", text: " ziua" }), event({ type: "done", response: { id: 1 } })),
    );
    const seen: string[] = [];
    expect(await sendChatMessage({}, (t) => seen.push(t))).toEqual({ id: 1 });
    expect(seen).toEqual(["Bună", "Bună ziua"]);
  });

  it("„replace” înlocuiește textul", async () => {
    mockFetch(() => stream(event({ type: "token", text: "abc" }), event({ type: "replace", text: "xyz" }), event({ type: "done", response: 1 })));
    const seen: string[] = [];
    await sendChatMessage({}, (t) => seen.push(t));
    expect(seen.at(-1)).toBe("xyz");
  });

  it("reasamblează un eveniment tăiat în două pachete", async () => {
    const full = event({ type: "done", response: "ok" });
    mockFetch(() => stream(full.slice(0, 10), full.slice(10)));
    expect(await sendChatMessage<string>({}, () => {})).toBe("ok");
  });

  it("ignoră liniile care nu sunt date", async () => {
    mockFetch(() => stream(": ping\n\n", event({ type: "done", response: 2 })));
    expect(await sendChatMessage<number>({}, () => {})).toBe(2);
  });

  it("un eveniment de eroare aruncă", async () => {
    mockFetch(() => stream(event({ type: "error" })));
    await expect(sendChatMessage({}, () => {})).rejects.toThrow("stream");
  });

  it("un flux întrerupt aruncă și nu retrimite mesajul", async () => {
    const calls = mockFetch(() => stream(event({ type: "token", text: "a" })));
    await expect(sendChatMessage({}, () => {})).rejects.toThrow("întrerupt");
    expect(calls).toHaveLength(1);
  });

  it.each([404, 405])("la %p trece pe cererea clasică", async (status) => {
    const calls = mockFetch((c) => (c.url.endsWith("/stream") ? jsonResponse(status, {}) : jsonResponse(200, { classic: true })));
    expect(await sendChatMessage({}, () => {})).toEqual({ classic: true });
    expect(calls).toHaveLength(2);
  });

  it("la 500 nu retrimite", async () => {
    const calls = mockFetch(() => jsonResponse(500, {}));
    await expect(sendChatMessage({}, () => {})).rejects.toThrow("500");
    expect(calls).toHaveLength(1);
  });
});

describe("identificatorul conversației", () => {
  it("rămâne același între apeluri", () => {
    expect(chatSessionId()).toBe(chatSessionId());
  });

  it("forgetChat îl șterge local și pe server", () => {
    const id = chatSessionId();
    const calls = mockFetch();
    forgetChat();
    expect(calls[0].method).toBe("DELETE");
    expect(calls[0].url).toContain(`/session/${id}`);
    expect(chatSessionId()).not.toBe(id);
  });

  it("forgetChat fără conversație nu face nimic", () => {
    const calls = mockFetch();
    forgetChat();
    expect(calls).toHaveLength(0);
  });

  it("rateReply trimite nota pentru mesaj", async () => {
    const calls = mockFetch();
    await rateReply("m1", -1);
    expect(calls[0].body).toEqual({ session_id: chatSessionId(), message_id: "m1", rating: -1 });
  });

  it("trackChatFunnelStep trimite doar câmpurile cunoscute", () => {
    const calls = mockFetch();
    trackChatFunnelStep("chat_opened");
    trackChatFunnelStep("payment_succeeded", "r1", 0);
    expect(calls[0].body).toEqual({ session_id: chatSessionId(), step: "chat_opened" });
    expect(calls[1].body).toMatchObject({ room_id: "r1", amount_ron: 0 });
  });
});

describe("pageStayContext", () => {
  const at = (query: string) => {
    window.history.replaceState(null, "", `/camere${query}`);
    return pageStayContext();
  };

  it.each([
    ["", {}],
    ["?check_in=2026-09-10&check_out=2026-09-12&guests=3", { check_in: "2026-09-10", check_out: "2026-09-12", guests: 3 }],
    ["?adults=2&children=1", { guests: 3 }],
    ["?check_in=maine", {}],
    ["?guests=0", {}],
    ["?guests=13", {}],
    ["?guests=2.5", {}],
    ["?check_in=<script>", {}],
  ])("din „%s” extrage %p", (query, expected) => {
    expect(at(query)).toEqual(expected as never);
  });
});

describe("aiChatBase", () => {
  it("pe site-ul public merge direct la server", () => {
    expect(aiChatBase("licentaradu.netlify.app")).toBe("https://backend-licenta-i0lr.onrender.com/api/chat");
  });

  it.each(["localhost", "example.com", ""])("pe „%s” folosește proxy-ul", (host) => {
    expect(aiChatBase(host)).toContain("/api/chat");
    expect(aiChatBase(host)).not.toContain("onrender");
  });
});

describe("asistentul află cine scrie", () => {
  const done = () => stream(event({ type: "done", response: "ok" }));
  const server = (chat: (body: Record<string, unknown>) => Response) =>
    mockFetch((call) =>
      call.url.endsWith("/ws/ticket") ? jsonResponse(200, { ticket: "tichet-semnat" }) : chat(call.body as Record<string, unknown>),
    );

  it("un utilizator autentificat trimite tichetul cu mesajul", async () => {
    markAuthSession();
    const calls = server(done);

    await sendChatMessage({ message: "o limonadă" }, () => {});

    expect(calls.at(-1)!.body).toEqual({ message: "o limonadă", viewer_ticket: "tichet-semnat" });
  });

  it("un vizitator nu cere tichet", async () => {
    const calls = server(done);

    await sendChatMessage({ message: "salut" }, () => {});

    expect(calls).toHaveLength(1);
    expect(calls[0].body).toEqual({ message: "salut" });
  });

  it("un server care nu cunoaște tichetul primește mesajul fără el", async () => {
    markAuthSession();
    const calls = server((body) => (body.viewer_ticket ? jsonResponse(422, {}) : done()));

    expect(await sendChatMessage<string>({ message: "salut" }, () => {})).toBe("ok");
    expect(calls.at(-1)!.body).toEqual({ message: "salut" });
  });

  it("dacă tichetul nu poate fi obținut, mesajul pleacă oricum", async () => {
    markAuthSession();
    mockFetch((call) => (call.url.endsWith("/ws/ticket") ? jsonResponse(500, {}) : done()));

    expect(await sendChatMessage<string>({ message: "salut" }, () => {})).toBe("ok");
  });
});
