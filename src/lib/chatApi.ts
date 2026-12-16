import { apiFetch, ensureFreshSession } from "./api";
import { API_URL, aiChatBase } from "./config";
import { hasStoredAuth } from "./session";

const CHAT_BASE = `${API_URL.replace(/\/$/, "")}/api/chat`;
const SESSION_KEY = "casaesy_chat_session";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/** Identificatorul conversației (nu e token de autentificare). */
export function chatSessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = newId();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

/** Datele căutate pe pagina curentă, ca asistentul să nu le mai întrebe. */
export function pageStayContext() {
  const params = new URLSearchParams(window.location.search);
  const isDate = (value: string | null): value is string => /^\d{4}-\d{2}-\d{2}$/.test(value ?? "");
  const checkIn = params.get("check_in");
  const checkOut = params.get("check_out");
  const guests = Number(params.get("guests")) || Number(params.get("adults") || 0) + Number(params.get("children") || 0);
  return {
    ...(isDate(checkIn) && { check_in: checkIn }),
    ...(isDate(checkOut) && { check_out: checkOut }),
    ...(Number.isInteger(guests) && guests >= 1 && guests <= 12 && { guests }),
  };
}

/** Serverul cere cont pentru asistent (sesiunea a expirat sau lipsește). */
export class ChatLoginRequiredError extends Error {
  constructor() {
    super("chat_login_required");
  }
}

const postJson = (path: string, body: unknown, base = CHAT_BASE) =>
  fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

/**
 * Chatul merge direct la server, fără cookie-uri: un tichet scurt îi spune cine scrie.
 * Fără el asistentul răspunde la întrebări, dar nu poate trimite comenzi în cameră.
 */
export async function chatViewerTicket(): Promise<string | null> {
  if (!hasStoredAuth()) return null;
  try {
    return (await apiFetch<{ ticket?: string }>("/ws/ticket")).ticket ?? null;
  } catch {
    return null;
  }
}

/** Un pas al asistentului (unealta folosită), primit în timp real. */
export type ChatStep = { id: number; tool: string; label: string; state: "running" | "done" | "failed" };

type StreamEvent = { type: string; text?: string; response?: unknown };

/**
 * Trimite un mesaj și anunță textul pe măsură ce sosește.
 * Un mesaj început nu se retrimite niciodată: asistentul poate fi plasat deja o comandă.
 */
export async function sendChatMessage<T>(
  body: unknown,
  onText: (soFar: string) => void,
  onStep?: (step: ChatStep) => void,
): Promise<T> {
  await ensureFreshSession();
  const ticket = await chatViewerTicket();
  let payload = ticket ? { ...(body as object), viewer_ticket: ticket } : body;
  let res = await postJson("/stream", payload, aiChatBase());
  // Server încă neactualizat: refuză câmpul necunoscut fără să proceseze mesajul.
  if (res.status === 422 && ticket) {
    payload = body;
    res = await postJson("/stream", payload, aiChatBase());
  }

  if (res.status === 401) throw new ChatLoginRequiredError();
  // Server fără streaming: cererea nu a fost procesată, deci o putem trimite clasic.
  if (res.status === 404 || res.status === 405) {
    const classic = await postJson("/", payload, aiChatBase());
    if (!classic.ok) throw new Error(String(classic.status));
    return (await classic.json()) as T;
  }
  if (!res.ok || !res.body) throw new Error(String(res.status));

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  for (;;) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";
    for (const block of blocks) {
      if (!block.startsWith("data:")) continue;
      const event = JSON.parse(block.slice(5)) as StreamEvent;
      if (event.type === "done") return event.response as T;
      if (event.type === "error") throw new Error("stream");
      if (event.type === "step") onStep?.(event as unknown as ChatStep);
      if (event.type === "token" || event.type === "replace") {
        text = event.type === "token" ? text + (event.text ?? "") : (event.text ?? "");
        onText(text);
      }
    }
    if (done) throw new Error("stream întrerupt");
  }
}

export function rateReply(messageId: string, rating: 1 | -1) {
  return postJson("/feedback", { session_id: chatSessionId(), message_id: messageId, rating });
}

/** Șterge conversația de pe server și din browser. */
export function forgetChat() {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return;
  localStorage.removeItem(SESSION_KEY);
  void fetch(`${CHAT_BASE}/session/${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
}

export type ChatFunnelStep =
  | "chat_opened"
  | "room_viewed"
  | "dates_selected"
  | "checkout_started"
  | "payment_succeeded";

/** Trimite discret pașii de conversie pentru funnel-ul din Admin (fără PII). */
export function trackChatFunnelStep(
  step: ChatFunnelStep,
  roomId?: string,
  amountRon?: number,
) {
  try {
    void postJson("/funnel-event", {
      session_id: chatSessionId(),
      step,
      ...(roomId ? { room_id: roomId } : {}),
      ...(amountRon != null ? { amount_ron: amountRon } : {}),
    }).catch(() => {});
  } catch {
    // ignore
  }
}
