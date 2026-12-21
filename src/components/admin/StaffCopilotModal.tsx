import { Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Command,
  CornerDownLeft,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import type { TabKey } from "./AdminDashboard";

interface CopilotCapabilities {
  role: string;
  role_label: string;
  tools: string[];
  suggestions: string[];
}

interface CopilotAskResponse {
  reply: string;
  role: string;
  tools_available: string[];
  tools_used: string[];
  actions: string[];
  suggestions: string[];
  model: string;
}

interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
  toolsUsed?: string[];
  actions?: string[];
  model?: string;
}

interface StaffCopilotModalProps {
  open: boolean;
  onClose: () => void;
  allowedTabs: TabKey[];
  onNavigateTab: (tab: TabKey) => void;
}

const QUICK_JUMPS: Array<{ tab: TabKey; label: string; hint: string }> = [
  { tab: "hotel_map", label: "Harta hotelului", hint: "Stare live camere" },
  { tab: "bookings", label: "Rezervări", hint: "Sosiri & plecări" },
  { tab: "housekeeping", label: "Housekeeping", hint: "Plan curățenie" },
  { tab: "recovery", label: "Recuperare oaspeți", hint: "Sesizări active" },
  { tab: "maintenance", label: "Mentenanță", hint: "Tichete tehnice" },
  { tab: "load_testing", label: "Laborator Teste", hint: "Load / Spike / Stress" },
];

const TOOL_LABEL: Record<string, string> = {
  unit_status: "Status camere",
  list_arrivals: "Sosiri azi",
  list_departures: "Plecări azi",
  unassigned_bookings: "Rezervări neatribuite",
  assign_free_unit: "Atribuire cameră",
  find_booking: "Căutare rezervare",
  beach_overview: "Plajă & șezlonguri",
  report_room_issue: "Raportare tichet",
  cleaning_plan: "Plan curățenie",
  set_unit_clean_status: "Update curățenie",
  breakfast_forecast: "Prognoză mic dejun",
  kitchen_orders: "Comenzi bucătărie",
  set_order_status: "Update comandă",
  my_tickets: "Tichete deschise",
  update_ticket: "Update tichet",
  business_metric: "Indicatori KPI",
  compare_periods: "Comparație perioade",
};

/** Parsează sigur tag-urile simple <b>, <i>, <code> venite din backend fără dangerouslySetInnerHTML. */
function SafeFormattedText({ text }: { text: string }) {
  const normalized = text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

  const lines = normalized.split("\n");
  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed">
      {lines.map((line, lineIdx) => {
        const parts = line.split(/(<b>.*?<\/b>|<i>.*?<\/i>|<code>.*?<\/code>)/gi);
        return (
          <p key={lineIdx} className="m-0">
            {parts.map((part, i) => {
              if (/^<b>.*<\/b>$/i.test(part)) {
                return (
                  <strong key={i} className="font-bold text-[#0f2950]">
                    {part.slice(3, -4)}
                  </strong>
                );
              }
              if (/^<i>.*<\/i>$/i.test(part)) {
                return (
                  <em key={i} className="italic text-slate-600">
                    {part.slice(3, -4)}
                  </em>
                );
              }
              if (/^<code>.*<\/code>$/i.test(part)) {
                return (
                  <code
                    key={i}
                    className="rounded bg-sky-50 border border-sky-200/80 px-1.5 py-0.5 font-mono text-[12px] font-bold text-[#0369a1]"
                  >
                    {part.slice(6, -7)}
                  </code>
                );
              }
              return <Fragment key={i}>{part.replace(/<\/?[^>]+>/g, "")}</Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export default function StaffCopilotModal({
  open,
  onClose,
  allowedTabs,
  onNavigateTab,
}: StaffCopilotModalProps) {
  const reducedMotion = useReducedMotion();
  const [capabilities, setCapabilities] = useState<CopilotCapabilities | null>(null);
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sessionId] = useState<string>(() => `web-${crypto.randomUUID().slice(0, 8)}`);
  const msgSeqRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    apiFetch<CopilotCapabilities>("/staff-copilot/capabilities")
      .then((cap) => {
        if (!active) return;
        setCapabilities(cap);
        setSuggestions((prev) => (prev.length > 0 ? prev : cap.suggestions.slice(0, 4)));
      })
      .catch(() => {
        // fallback silent — user can still type
      });
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const askQuestion = async (rawQuestion: string) => {
    const q = rawQuestion.trim();
    if (!q || sending) return;
    setErrorMsg(null);
    setInput("");
    setSending(true);

    msgSeqRef.current += 1;
    const userMsg: ChatEntry = { id: `u-${msgSeqRef.current}`, role: "user", text: q };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await apiFetch<CopilotAskResponse>("/staff-copilot/ask", {
        method: "POST",
        body: JSON.stringify({ question: q, session_id: sessionId }),
      });
      msgSeqRef.current += 1;
      const aiMsg: ChatEntry = {
        id: `a-${msgSeqRef.current}`,
        role: "assistant",
        text: res.reply,
        toolsUsed: res.tools_used,
        actions: res.actions,
        model: res.model,
      };
      setMessages((prev) => [...prev, aiMsg]);
      if (Array.isArray(res.suggestions) && res.suggestions.length > 0) {
        setSuggestions(res.suggestions);
      }
    } catch (err: unknown) {
      setErrorMsg(humanizeError(err, "chat").message);
    } finally {
      setSending(false);
    }
  };

  const handleReset = async () => {
    try {
      await apiFetch(`/staff-copilot/reset?session_id=${encodeURIComponent(sessionId)}`, {
        method: "POST",
      });
    } catch {
      // ignore
    }
    setMessages([]);
    setErrorMsg(null);
    if (capabilities) setSuggestions(capabilities.suggestions.slice(0, 4));
  };

  if (!open) return null;

  const visibleJumps = QUICK_JUMPS.filter((j) => allowedTabs.includes(j.tab));

  return createPortal(
    <div
      className="fixed inset-0 z-[9900] flex items-start justify-center p-3 pt-10 sm:p-6 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-copilot-title"
    >
      <div
        className="fixed inset-0 bg-[#081c3b]/55 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0.1 : 0.18 }}
        className="relative z-10 flex w-full max-w-[740px] max-h-[82vh] flex-col overflow-hidden rounded-[28px] border border-slate-200/90 bg-white shadow-[0_32px_90px_-20px_rgba(8,28,59,0.52)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Coastal Navy Header */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] px-6 py-4 text-white">
          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-[#38bdf8]/18 blur-2xl" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-sky-300">
                <Sparkles size={18} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3
                    id="staff-copilot-title"
                    className="m-0 text-[17px] font-extrabold tracking-tight text-white"
                  >
                    Copilot AI · Personal Hotel Radu
                  </h3>
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-md border border-white/20 bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">
                    <Command size={10} /> K
                  </span>
                </div>
                <p className="m-0 mt-0.5 text-[12px] text-sky-100/80 truncate">
                  {capabilities
                    ? `Rol activ: ${capabilities.role_label} · ${capabilities.tools.length} unelte autorizate RBAC`
                    : "Asistent operațional cu acces securizat la datele hotelului"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleReset()}
                  title="Conversație nouă"
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11.5px] font-bold text-sky-100 hover:bg-white/20 transition cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Închide Copilot AI"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#38bdf8] via-[#0284c7] to-transparent" />
        </div>

        {/* Body: Messages or Welcome + Quick Jumps */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto bg-[#f8fafd] px-5 py-4 space-y-4 min-h-[260px]"
        >
          {messages.length === 0 ? (
            <div className="space-y-5">
              {/* Role-tailored AI prompts */}
              <div className="space-y-2">
                <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                  Întrebări rapide pentru rolul tău
                </span>
                <div className="flex flex-wrap gap-2">
                  {(suggestions.length > 0
                    ? suggestions
                    : [
                        "Cine sosește azi?",
                        "Care e gradul de ocupare săptămâna aceasta?",
                        "Cum stăm cu tichetele de mentenanță?",
                      ]
                  ).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void askQuestion(s)}
                      className="rounded-xl border border-sky-200/80 bg-white px-3.5 py-2 text-left text-[12.5px] font-semibold text-[#0f2950] shadow-2xs hover:border-[#0284c7] hover:bg-sky-50/60 transition cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Instant tab jumps */}
              {visibleJumps.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                    Navigare rapidă în panou
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {visibleJumps.map((j) => (
                      <button
                        key={j.tab}
                        type="button"
                        onClick={() => {
                          onNavigateTab(j.tab);
                          onClose();
                        }}
                        className="group flex items-center justify-between gap-2 rounded-xl border border-[#e1e8f0] bg-white px-3 py-2.5 text-left hover:border-sky-300 hover:bg-sky-50/40 transition cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="block text-[12.5px] font-bold text-[#0f2950] truncate">
                            {j.label}
                          </span>
                          <span className="block text-[11px] text-slate-400 truncate">
                            {j.hint}
                          </span>
                        </div>
                        <ArrowUpRight
                          size={14}
                          className="shrink-0 text-slate-400 group-hover:text-[#0284c7]"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                      m.role === "user"
                        ? "bg-gradient-to-r from-[#0f2950] to-[#0284c7] text-white shadow-xs"
                        : "border border-[#e1e8f0] bg-white text-slate-700 shadow-2xs space-y-2.5"
                    }`}
                  >
                    {m.role === "assistant" && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold text-slate-400">
                        <Bot size={13} className="text-[#0284c7]" />
                        <span className="text-[#0f2950]">Copilot Staff</span>
                        {m.model && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                            {m.model}
                          </span>
                        )}
                      </div>
                    )}

                    {m.role === "user" ? (
                      <p className="m-0 text-[13.5px] font-medium">{m.text}</p>
                    ) : (
                      <SafeFormattedText text={m.text} />
                    )}

                    {m.toolsUsed && m.toolsUsed.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
                        {m.toolsUsed.map((t, idx) => (
                          <span
                            key={`${t}-${idx}`}
                            className="inline-flex items-center gap-1 rounded-full border border-sky-200/80 bg-sky-50 px-2 py-0.5 text-[10.5px] font-bold text-[#0369a1]"
                          >
                            <Wrench size={10} />
                            {TOOL_LABEL[t] ?? t}
                          </span>
                        ))}
                      </div>
                    )}

                    {m.actions && m.actions.length > 0 && (
                      <div className="space-y-1 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-[11.5px] font-semibold text-emerald-800">
                        {m.actions.map((act, idx) => (
                          <div key={idx} className="flex items-center gap-1.5">
                            <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                            <span>{act}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex items-center gap-2 text-[12.5px] font-semibold text-slate-500 pl-1">
                  <Loader2 size={14} className="animate-spin text-[#0284c7]" />
                  <span>Copilotul consultă baza de date și uneltele rolului tău…</span>
                </div>
              )}

              {!sending && suggestions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {suggestions.slice(0, 3).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void askQuestion(s)}
                      className="rounded-full border border-sky-200/80 bg-white px-3 py-1 text-[11.5px] font-semibold text-[#0369a1] hover:bg-sky-50 transition cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-semibold text-red-700"
            >
              {errorMsg}
            </div>
          )}
        </div>

        {/* Input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void askQuestion(input);
          }}
          className="shrink-0 flex items-center gap-2 border-t border-[#e5edf6] bg-white px-4 py-3"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Întreabă sau dă o comandă (ex: Cine sosește azi? / Marchează 204 curată)…"
            className="flex-1 rounded-xl border border-slate-200/90 bg-[#f8fafd] px-4 py-2.5 text-[13.5px] text-[#0f2950] outline-none focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-[#0284c7]/15 placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-bold text-white border-none shadow-xs hover:from-[#133466] hover:to-[#0ea5e9] transition cursor-pointer disabled:opacity-50"
          >
            {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            <span className="hidden sm:inline">Trimite</span>
            <CornerDownLeft size={12} className="hidden sm:inline opacity-75" />
          </button>
        </form>
      </motion.div>
    </div>,
    document.body,
  );
}
