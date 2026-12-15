import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import ChatWidget from "../../components/ChatWidget";
import { markAuthSession } from "../../lib/session";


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
  markAuthSession(); // asistentul cere cont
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

  it("nu repetă lista de prețuri și nu dublează butoanele când există carduri de camere", async () => {
    serve(() =>
      sse(
        { type: "start" },
        {
          type: "done",
          response: {
            reply:
              "Pentru 9–10 decembrie avem camere disponibile (TVA inclus):\n\n" +
              "- Camera Standard (2 adulți) – 145 RON pe noapte\n" +
              "- Luxury Suite (3 adulți) – 385 RON pe noapte\n\n" +
              "Cea mai avantajoasă opțiune este Camera Standard. Puteți consulta /disponibilitate.",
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
            suggested_actions: [
              "Rezervă acum",
              "Alege alte date",
              "Oferte & Cupoane",
              "Contactează recepția",
            ],
          },
        },
      ),
    );

    await ask("cea mai ieftină cameră");

    expect(await screen.findByText("Camera Standard")).toBeDefined();
    // Lista redundantă de prețuri cu liniuțe și linkul /disponibilitate nu mai apar în text
    expect(screen.queryByText(/145 RON pe noapte/i)).toBeNull();
    expect(screen.queryByText(/385 RON pe noapte/i)).toBeNull();
    expect(screen.queryByText(/\/disponibilitate/i)).toBeNull();
    // Doar 1 singur buton „Rezervă acum” (cel de pe card, fără dublură CTA sub bulă)
    expect(screen.getAllByText(/Rezervă acum/i)).toHaveLength(1);
    // Pastilele redundante nu apar sub caruselul de camere
    expect(screen.queryByText("Alege alte date")).toBeNull();
    expect(screen.queryByText("Oferte & Cupoane")).toBeNull();
    expect(screen.queryByText("Contactează recepția")).toBeNull();
  });

  it("afișează maxim un buton pe acțiune și nu dublează butonul Recepție din header", async () => {
    serve(() =>
      sse(
        { type: "start" },
        {
          type: "done",
          response: {
            reply: "Avem piscină, parcare gratuită și restaurant.",
            message_id: "msg-fac",
            session_id: "s",
            language: "ro",
            intent: "facilities",
            cards: [],
            suggested_actions: [
              "Vezi camerele",
              "Meniu restaurant",
              "Contactează recepția",
            ],
          },
        },
      ),
    );

    await ask("Ce facilități aveți?");

    expect(
      await screen.findByText(/Vezi camerele cu aceste facilități/i),
    ).toBeDefined();
    // „Vezi camerele” e deja acoperit de cross-sell, iar „Contactează recepția” e deja în header
    expect(screen.queryByText("Vezi camerele")).toBeNull();
    expect(screen.queryByText("Contactează recepția")).toBeNull();
    // Doar acțiunea distinctă „Meniu restaurant” rămâne
    expect(screen.getByText("Meniu restaurant")).toBeDefined();
  });

  it("folosește paginile existente pentru Rezervă acum și Recepție, fără să umple chatul", async () => {
    function LocationProbe() {
      const loc = useLocation();
      const prefill = (loc.state as { prefillMessage?: string } | null)?.prefillMessage || "";
      return (
        <div data-testid="loc-probe">
          {loc.pathname}
          {loc.search}
          {prefill ? `|${prefill}` : ""}
        </div>
      );
    }

    serve(() =>
      sse(
        { type: "start" },
        {
          type: "done",
          response: {
            reply: "Iată camerele disponibile.",
            message_id: "msg-nav",
            session_id: "s",
            language: "ro",
            cards: [
              {
                room_id: "room-42",
                title: "Family Room",
                capacity: 3,
                price_per_night: 338,
                nights: 2,
                total_estimate: 676,
                check_in: "2026-12-09",
                check_out: "2026-12-11",
                url: "/disponibilitate?check_in=2026-12-09&check_out=2026-12-11&guests=2",
              },
            ],
          },
        },
      ),
    );

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="*"
            element={
              <>
                <LocationProbe />
                <ChatWidget />
              </>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: /deschide asistentul/i }));
    const input = await screen.findByPlaceholderText(/scrie sau apasă/i);
    fireEvent.change(input, { target: { value: "Vreau Family Room" } });
    fireEvent.submit(input.closest("form")!);

    expect(await screen.findByText("Family Room")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: /Rezervă acum/i }));

    await waitFor(() =>
      expect(screen.getByTestId("loc-probe").textContent).toBe(
        "/camere/room-42?check_in=2026-12-09&check_out=2026-12-11&adults=2",
      ),
    );

    // Deschide din nou chatul și apasă „Recepție” → duce direct pe /contact cu rezumat pre-completat
    fireEvent.click(screen.getByRole("button", { name: /deschide asistentul/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Vorbește cu recepția/i }));

    await waitFor(() =>
      expect(screen.getByTestId("loc-probe").textContent).toContain("/contact|"),
    );
  });

  it("randează curat **bold** fără asteriscuri brute și ghidează compararea pas cu pas", async () => {
    serve(() =>
      sse(
        { type: "start" },
        {
          type: "done",
          response: {
            reply: "Avem **Family Room** și **Luxury Suite** libere.",
            message_id: "msg-md",
            session_id: "s",
            language: "ro",
            cards: [
              {
                room_id: "r1",
                title: "Family Room",
                capacity: 3,
                price_per_night: 338,
                nights: 2,
                total_estimate: 676,
                check_in: "2026-12-09",
                check_out: "2026-12-11",
                facilities: ["Aer condiționat", "TV cu ecran plat"],
              },
              {
                room_id: "r2",
                title: "Luxury Suite",
                capacity: 3,
                price_per_night: 385,
                nights: 2,
                total_estimate: 770,
                check_in: "2026-12-09",
                check_out: "2026-12-11",
                facilities: ["Aer condiționat", "Articole de toaletă"],
              },
            ],
          },
        },
      ),
    );

    await ask("compară camere");

    expect(await screen.findByText(/Avem/i)).toBeDefined();
    // Nu apar asteriscuri brute ** în textul bulei
    expect(screen.queryByText(/\*\*Family Room\*\*/)).toBeNull();

    // Selectarea primei camere afișează ghidajul „1 cameră selectată”
    const compareButtons = screen.getAllByRole("button", { name: /Compară/i });
    fireEvent.click(compareButtons[0]);
    expect(await screen.findByText(/1 cameră selectată/i)).toBeDefined();

    // Selectarea celei de-a doua camere deschide comparatorul dedicat cu „Înapoi la chat”
    fireEvent.click(compareButtons[1]);
    expect(await screen.findByRole("button", { name: /Înapoi la chat/i })).toBeDefined();
  });

  it("deschide ecranul dedicat Room Service cu meniu și coș fără să umple conversația", async () => {
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/menu/full")) {
        return json([
          {
            id: 1,
            name: "Mic dejun",
            items: [
              {
                id: "dish-1",
                title: "Omletă țărănească",
                price: 38,
                volume_or_weight: "250g",
                is_available: true,
              },
            ],
          },
        ]);
      }
      return json(null, 204);
    }) as typeof fetch;

    render(
      <MemoryRouter>
        <ChatWidget />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: /deschide asistentul/i }));
    fireEvent.click(await screen.findByText("Room Service"));

    expect(await screen.findByText("Omletă țărănească")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: /Adaugă Omletă țărănească/i }));
    expect(await screen.findByText(/Adaugă la notă/i)).toBeDefined();
    expect(screen.getByRole("button", { name: /Înapoi la chat/i })).toBeDefined();
  });
});

describe("chat fără cont", () => {
  it("un vizitator vede invitația la autentificare și nu poate scrie", async () => {
    localStorage.clear();
    serve(() => sse(done("nu trebuie să ajungă")));
    render(
      <MemoryRouter>
        <ChatWidget />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: /deschide asistentul/i }));

    expect(await screen.findByText(/autentifică-te ca să vorbești cu asistentul/i)).toBeTruthy();
    expect(screen.queryByPlaceholderText(/scrie sau apasă/i)).toBeNull();
    expect(chatCalls("/chat/stream")).toHaveLength(0);
  });

  it("dacă serverul răspunde 401, explică de ce nu merge", async () => {
    serve(() => json({ code: "chat_login_required" }, 401));
    await ask("Salut");

    expect(await screen.findByText(/trebuie să fii autentificat/i)).toBeTruthy();
    expect(chatCalls("/chat/")).toHaveLength(0);
  });
});
