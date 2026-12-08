import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ChatWidget from "../../components/ChatWidget";


type Body = { context?: unknown; session_id?: string };
type Call = { path: string; method: string; body: Body };

const realFetch = globalThis.fetch;
let calls: Call[] = [];

const json = (data: unknown, status = 200) =>
  new Response(status === 204 ? null : JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

const sse = (...events: object[]) =>
  new Response(events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(""), {
    headers: { "Content-Type": "text/event-stream" },
  });

const done = (reply: string) => ({
  type: "done",
  response: { reply, message_id: "msg-1", session_id: "s", language: "ro", suggested_actions: [], cards: [] },
});

const serve = (stream: () => Response) => {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input).replace(/^.*?\/api(\/api)?/, "");
    calls.push({ path, method: init?.method ?? "GET", body: init?.body ? JSON.parse(String(init.body)) : {} });
    if (path.endsWith("/chat/stream")) return stream();
    if (path.endsWith("/chat/")) return json({ reply: "Răspuns clasic", message_id: "msg-2" });
    return json(null, 204);
  }) as typeof fetch;
};

const chatCalls = (end: string) => calls.filter((c) => c.path.endsWith(end));

const ask = async (text: string) => {
  render(
    <MemoryRouter>
      <ChatWidget />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: /deschide asistentul/i }));
  const input = await screen.findByPlaceholderText(/scrie sau apasă/i);
  fireEvent.change(input, { target: { value: text } });
  fireEvent.submit(input.closest("form")!);
};

beforeEach(() => {
  calls = [];
  localStorage.clear();
  sessionStorage.clear();
  window.history.pushState({}, "", "/");
});

afterEach(() => {
  cleanup();
  globalThis.fetch = realFetch;
});

describe("chat", () => {
  it("arată răspunsul primit în bucăți", async () => {
    serve(() => sse({ type: "start" }, { type: "token", text: "Bună " }, { type: "token", text: "ziua!" }, done("Bună ziua!")));

    await ask("salut");

    expect(await screen.findByText("Bună ziua!")).toBeDefined();
    expect(chatCalls("/chat/")).toHaveLength(0);
  });

  it("trimite datele din pagină în context", async () => {
    window.history.pushState({}, "", "/rooms/1?check_in=2026-07-01&check_out=2026-07-04&adults=2&children=1");
    serve(() => sse({ type: "start" }, done("Sigur.")));

    await ask("cât costă?");

    await waitFor(() => expect(chatCalls("/chat/stream")).toHaveLength(1));
    expect(chatCalls("/chat/stream")[0].body.context).toEqual({
      room_number: "",
      check_in: "2026-07-01",
      check_out: "2026-07-04",
      guests: 3,
    });
  });

  it("folosește varianta clasică dacă serverul nu are streaming", async () => {
    serve(() => json({ detail: "Not Found" }, 404));

    await ask("salut");

    expect(await screen.findByText("Răspuns clasic")).toBeDefined();
  });

  it("nu retrimite mesajul dacă legătura cade după ce a început (ar putea comanda de două ori)", async () => {
    serve(() => sse({ type: "start" }));

    await ask("comandă o supă");

    expect(await screen.findByText(/nu mă pot conecta/i)).toBeDefined();
    expect(chatCalls("/chat/")).toHaveLength(0);
  });

  it("trimite votul pentru un răspuns, o singură dată", async () => {
    serve(() => sse({ type: "start" }, done("Sigur.")));
    await ask("salut");

    fireEvent.click(await screen.findByRole("button", { name: "Răspuns util" }));
    fireEvent.click(screen.getByRole("button", { name: "Răspuns util" }));

    await waitFor(() => expect(chatCalls("/chat/feedback")).toHaveLength(1));
    const sent = chatCalls("/chat/feedback")[0].body;
    expect(sent).toEqual({ session_id: chatCalls("/chat/stream")[0].body.session_id, message_id: "msg-1", rating: 1 });
  });

  it("conversația nouă șterge mesajele și memoria de pe server", async () => {
    serve(() => sse({ type: "start" }, done("Sigur.")));
    await ask("salut");
    await screen.findByText("Sigur.");
    const old = localStorage.getItem("casaesy_chat_session")!;

    fireEvent.click(screen.getByRole("button", { name: "Conversație nouă" }));

    await waitFor(() => expect(screen.queryByText("Sigur.")).toBeNull());
    expect(calls.some((c) => c.method === "DELETE" && c.path.endsWith(`/chat/session/${old}`))).toBe(true);
    expect(localStorage.getItem("casaesy_chat_session")).toBeNull();
  });

  it("nu dublează butonul Rezervă acum sub răspuns când există CTA de rezervare", async () => {
    serve(() =>
      sse(
        { type: "start" },
        {
          type: "done",
          response: {
            reply: "Camera Standard este disponibilă.",
            message_id: "msg-rooms",
            session_id: "s",
            language: "ro",
            cards: [
              {
                room_id: "r1",
                title: "Camera Standard",
                capacity: 2,
                price_per_night: 145,
                nights: 2,
                total_estimate: 290,
                url: "/disponibilitate?check_in=2026-12-09&check_out=2026-12-11&guests=2",
              },
            ],
            cta: {
              label: "Rezervă acum",
              url: "/disponibilitate?check_in=2026-12-09&check_out=2026-12-11&guests=2",
            },
            suggested_actions: ["Rezervă acum", "Alege alte date"],
          },
        },
      ),
    );

    await ask("cea mai ieftină cameră");

    expect(await screen.findByText("Camera Standard")).toBeDefined();
    // 1 pe card + 1 buton principal CTA = maxim 2 apariții „Rezervă acum” (nu 3)
    expect(screen.getAllByText(/Rezervă acum/i)).toHaveLength(2);
    expect(screen.getByText("Alege alte date")).toBeDefined();
  });
});
