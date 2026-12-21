import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  Command,
  Copy,
  CornerDownLeft,
  Gauge,
  HeartHandshake,
  Layers,
  Loader2,
  Map as MapIcon,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
  X,
  type LucideIcon,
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

interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => BrowserSpeechRecognition;

const QUICK_JUMPS: Array<{
  tab: TabKey;
  label: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
}> = [
  {
    tab: "hotel_map",
    label: "Harta hotelului",
    hint: "Stare live camere",
    icon: MapIcon,
    tone: "bg-sky-50 text-[#0284c7] border-sky-200/80",
  },
  {
    tab: "bookings",
    label: "Rezervări",
    hint: "Sosiri & plecări",
    icon: CalendarDays,
    tone: "bg-indigo-50 text-indigo-600 border-indigo-200/80",
  },
  {
    tab: "housekeeping",
    label: "Housekeeping",
    hint: "Plan curățenie",
    icon: Sparkles,
    tone: "bg-emerald-50 text-emerald-600 border-emerald-200/80",
  },
  {
    tab: "recovery",
    label: "Recuperare oaspeți",
    hint: "Sesizări active",
    icon: HeartHandshake,
    tone: "bg-rose-50 text-rose-600 border-rose-200/80",
  },
  {
    tab: "maintenance",
    label: "Mentenanță",
    hint: "Tichete tehnice",
    icon: Wrench,
    tone: "bg-amber-50 text-amber-600 border-amber-200/80",
  },
  {
    tab: "load_testing",
    label: "Laborator Teste",
    hint: "Load / Spike / Stress",
    icon: Gauge,
    tone: "bg-slate-100 text-[#0f2950] border-slate-200/90",
  },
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

function suggestionMeta(text: string): { tag: string; icon: LucideIcon; tone: string } {
  const lower = text.toLowerCase();
  if (lower.includes("încasat") || lower.includes("venit") || lower.includes("adus")) {
    return { tag: "Venituri & KPI", icon: TrendingUp, tone: "bg-emerald-50 text-emerald-600" };
  }
  if (lower.includes("ocupare") || lower.includes("sosește") || lower.includes("pleacă")) {
    return { tag: "Ocupare & Sosiri", icon: BedDouble, tone: "bg-sky-50 text-[#0284c7]" };
  }
  if (lower.includes("reclama") || lower.includes("nemulțum")) {
    return { tag: "Calitate Oaspeți", icon: HeartHandshake, tone: "bg-rose-50 text-rose-600" };
  }
  if (lower.includes("tichet") || lower.includes("mentenan") || lower.includes("curge")) {
    return { tag: "Mentenanță", icon: Wrench, tone: "bg-amber-50 text-amber-600" };
  }
  return { tag: "Asistent Live", icon: Sparkles, tone: "bg-sky-50 text-[#0284c7]" };
}

/** Parsează sigur tag-urile simple <b>, <i>, <code> venite din backend fără dangerouslySetInnerHTML. */
function SafeFormattedText({ text }: { text: string }) {
  const normalized = text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

  const lines = normalized.split("\n");
  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed text-slate-700">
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
                    className="rounded-md bg-sky-50 border border-sky-200/80 px-1.5 py-0.5 font-mono text-[12px] font-bold text-[#0369a1]"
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
  const [showToolsDrawer, setShowToolsDrawer] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const [sessionId] = useState<string>(() => `web-${crypto.randomUUID().slice(0, 8)}`);
  const msgSeqRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const speechSupported = useMemo(() => {
    if (typeof window === "undefined") return false;
    const w = window as unknown as {
      SpeechRecognition?: SpeechCtor;
      webkitSpeechRecognition?: SpeechCtor;
    };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }, []);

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
        // silent fallback
      });
    const timer = window.setTimeout(() => inputRef.current?.focus(), 70);
    return () => {
      active = false;
      window.clearTimeout(timer);
      recognitionRef.current?.stop();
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
    setShowToolsDrawer(false);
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

  const toggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: SpeechCtor;
      webkitSpeechRecognition?: SpeechCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "ro-RO";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript?.trim();
      if (spoken) {
        setInput(spoken);
        void askQuestion(spoken);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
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

  const copyReply = async (id: string, text: string) => {
    const clean = text.replace(/<\/?[^>]+>/g, "");
    try {
      await navigator.clipboard.writeText(clean);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  if (!open) return null;

  const queryFilter = input.trim().toLowerCase();
  const visibleJumps = QUICK_JUMPS.filter((j) => {
    if (!allowedTabs.includes(j.tab)) return false;
    if (!queryFilter || messages.length > 0) return true;
    return (
      j.label.toLowerCase().includes(queryFilter) ||
      j.hint.toLowerCase().includes(queryFilter)
    );
  });

  const activeSuggestions =
    suggestions.length > 0
      ? suggestions
      : [
          "Cât am încasat luna aceasta față de luna trecută?",
          "Care e gradul de ocupare săptămâna aceasta?",
          "Ce camere au adus cel mai mult luna aceasta?",
          "Ce reclamații am avut în ultimele 30 de zile?",
        ];

  return createPortal(
    <div
      className="fixed inset-0 z-[9900] flex items-start justify-center p-3 pt-8 sm:p-6 sm:pt-[7vh]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-copilot-title"
    >
      {/* Rich atmospheric backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16 }}
        className="fixed inset-0 bg-[#051229]/65 backdrop-blur-lg"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Luminous AI Command Chassis */}
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0.1 : 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full max-w-[780px] max-h-[84vh] flex-col overflow-hidden rounded-[28px] border border-sky-300/25 bg-white/98 shadow-[0_40px_120px_-20px_rgba(3,12,30,0.75),0_0_70px_-20px_rgba(56,189,248,0.38)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── 1. AURORA HERO HEADER + SPOTLIGHT COMMAND INPUT ── */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#06152e] via-[#0c244a] to-[#0a3c6b] px-5 pt-5 pb-4 sm:px-6 text-white">
          {/* Ambient aurora glow orbs */}
          <div className="pointer-events-none absolute -right-14 -top-16 h-52 w-52 rounded-full bg-[#38bdf8]/25 blur-3xl" />
          <div className="pointer-events-none absolute -left-12 bottom-0 h-36 w-36 rounded-full bg-[#0284c7]/25 blur-3xl" />
          <div className="pointer-events-none absolute left-1/2 -top-10 h-28 w-64 -translate-x-1/2 rounded-full bg-indigo-400/15 blur-2xl" />

          {/* Top identity bar */}
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Glowing AI Orb */}
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#38bdf8] via-[#0284c7] to-[#1e3a8a] p-[1px] shadow-[0_0_24px_rgba(56,189,248,0.45)]">
                <div className="flex h-full w-full items-center justify-center rounded-[15px] bg-[#081c3b]/85 backdrop-blur-md">
                  <Sparkles size={19} className="text-sky-300" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[#081c3b] bg-emerald-400" />
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    id="staff-copilot-title"
                    className="m-0 !font-['Plus_Jakarta_Sans',sans-serif] text-[17px] sm:text-[18px] font-extrabold tracking-tight !text-white"
                  >
                    Copilot AI · Hotel Radu
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-300/30 bg-sky-400/15 px-2.5 py-0.5 text-[10.5px] font-bold text-sky-200 backdrop-blur-xs">
                    <ShieldCheck size={11} />
                    {capabilities ? capabilities.role_label : "Personal"}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-sky-200/80">
                  <span>Asistent operațional cu date live din PMS</span>
                  {capabilities && capabilities.tools.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowToolsDrawer((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[10.5px] font-bold text-sky-100 hover:bg-white/20 transition cursor-pointer"
                    >
                      <Layers size={10} />
                      {capabilities.tools.length} unelte RBAC
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleReset()}
                  title="Conversație nouă"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-[11.5px] font-bold text-sky-100 hover:bg-white/20 transition cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span className="hidden sm:inline">Conversație nouă</span>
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

          {/* Collapsible RBAC Tools Inspector */}
          <AnimatePresence>
            {showToolsDrawer && capabilities && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="relative overflow-hidden"
              >
                <div className="mt-3 rounded-2xl border border-white/15 bg-white/8 p-3 backdrop-blur-md">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-sky-300 mb-2">
                    Unelte autorizate pentru {capabilities.role_label}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {capabilities.tools.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-[11px] font-semibold text-sky-100"
                      >
                        <Wrench size={10} className="text-sky-300" />
                        {TOOL_LABEL[t] ?? t}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hero Spotlight Command Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askQuestion(input);
            }}
            className="relative mt-4"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-white/20 bg-white/12 p-1.5 pl-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] focus-within:border-sky-300/70 focus-within:bg-white/16 transition-all">
              <Sparkles
                size={17}
                className={`shrink-0 ${sending ? "text-sky-300 animate-spin" : "text-sky-300"}`}
              />
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  listening
                    ? "Ascult comanda ta vocală în română…"
                    : "Întreabă orice despre hotel sau dă o comandă (ex: Cine sosește azi?)"
                }
                className="flex-1 bg-transparent border-none py-2 text-[14px] font-medium text-white outline-none placeholder:text-sky-100/55"
              />

              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleVoice}
                  title={listening ? "Oprește dictarea" : "Dictare vocală (RO)"}
                  aria-label={listening ? "Oprește dictarea vocală" : "Pornește dictarea vocală"}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
                    listening
                      ? "border-rose-300/60 bg-rose-500/80 text-white shadow-[0_0_16px_rgba(244,63,94,0.6)] motion-safe:animate-pulse"
                      : "border-white/15 bg-white/10 text-sky-100 hover:bg-white/20"
                  }`}
                >
                  {listening ? <MicOff size={15} /> : <Mic size={15} />}
                </button>
              )}

              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#0284c7] px-4 py-2 text-[12.5px] font-extrabold text-white border-none shadow-[0_8px_22px_-8px_rgba(56,189,248,0.75)] hover:from-[#7dd3fc] hover:to-[#0ea5e9] transition cursor-pointer disabled:opacity-40"
              >
                {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                <span className="hidden sm:inline">Întreabă</span>
              </button>
            </div>
          </form>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#38bdf8] to-transparent opacity-70" />
        </div>

        {/* ── 2. BODY: RICH PROMPT CARDS / LIVE AI THREAD ── */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto bg-gradient-to-b from-[#f6f9fe] to-white px-5 py-5 sm:px-6 space-y-5 min-h-[290px]"
        >
          {messages.length === 0 ? (
            <div className="space-y-6">
              {/* Smart Prompt Cards (2 columns with icons & category tags) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
                    Întrebări recomandate pentru rolul tău
                  </span>
                  <span className="text-[11px] font-semibold text-[#0284c7]">
                    Click pentru execuție live
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeSuggestions.map((s) => {
                    const meta = suggestionMeta(s);
                    const Icon = meta.icon;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void askQuestion(s)}
                        className="group relative flex items-start gap-3 rounded-2xl border border-[#e1e8f0] bg-white p-3.5 text-left shadow-[0_4px_14px_-10px_rgba(15,41,80,0.16)] hover:border-sky-300 hover:bg-[#f7fbff] hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-14px_rgba(2,132,199,0.28)] transition-all cursor-pointer"
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.tone}`}
                        >
                          <Icon size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                            {meta.tag}
                          </span>
                          <span className="mt-0.5 block text-[13px] font-bold text-[#0f2950] leading-snug group-hover:text-[#0369a1] transition-colors">
                            {s}
                          </span>
                        </div>
                        <ArrowRight
                          size={14}
                          className="mt-1 shrink-0 text-slate-300 group-hover:text-[#0284c7] group-hover:translate-x-0.5 transition-all"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Instant Navigation Cards */}
              {visibleJumps.length > 0 && (
                <div className="space-y-2.5">
                  <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
                    Salt rapid în panoul de administrare
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {visibleJumps.map((j) => {
                      const Icon = j.icon;
                      return (
                        <button
                          key={j.tab}
                          type="button"
                          onClick={() => {
                            onNavigateTab(j.tab);
                            onClose();
                          }}
                          className="group flex items-center gap-2.5 rounded-2xl border border-[#e3ebf4] bg-white p-3 text-left hover:border-sky-300 hover:bg-[#f7fbff] transition-all cursor-pointer"
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${j.tone}`}
                          >
                            <Icon size={15} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="block text-[12.5px] font-extrabold text-[#0f2950] truncate">
                              {j.label}
                            </span>
                            <span className="block text-[11px] text-slate-400 truncate">
                              {j.hint}
                            </span>
                          </div>
                          <ArrowUpRight
                            size={13}
                            className="shrink-0 text-slate-300 group-hover:text-[#0284c7] transition-colors"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3.5 ${
                      m.role === "user"
                        ? "bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] text-white shadow-[0_10px_24px_-12px_rgba(2,132,199,0.55)]"
                        : "border border-[#dce6f2] bg-white shadow-[0_8px_26px_-18px_rgba(15,41,80,0.22)] space-y-3"
                    }`}
                  >
                    {m.role === "assistant" && (
                      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2">
                        <div className="flex items-center gap-2 text-[11px] font-bold">
                          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white">
                            <Bot size={13} />
                          </span>
                          <span className="text-[#0f2950]">Copilot Hotel Radu</span>
                          {m.model && (
                            <span className="rounded-full border border-sky-200/80 bg-sky-50 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0369a1]">
                              {m.model}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => void copyReply(m.id, m.text)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10.5px] font-bold text-slate-500 hover:border-sky-300 hover:text-[#0f2950] transition cursor-pointer"
                        >
                          {copiedId === m.id ? (
                            <>
                              <Check size={11} className="text-emerald-600" /> Copiat
                            </>
                          ) : (
                            <>
                              <Copy size={11} /> Copiază
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {m.role === "user" ? (
                      <p className="m-0 text-[13.5px] font-semibold leading-relaxed">{m.text}</p>
                    ) : (
                      <SafeFormattedText text={m.text} />
                    )}

                    {m.toolsUsed && m.toolsUsed.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mr-1">
                          Surse live:
                        </span>
                        {m.toolsUsed.map((t, idx) => (
                          <span
                            key={`${t}-${idx}`}
                            className="inline-flex items-center gap-1 rounded-full border border-sky-200/80 bg-sky-50/90 px-2.5 py-0.5 text-[10.5px] font-bold text-[#0369a1]"
                          >
                            <Wrench size={10} />
                            {TOOL_LABEL[t] ?? t}
                          </span>
                        ))}
                      </div>
                    )}

                    {m.actions && m.actions.length > 0 && (
                      <div className="space-y-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/75 px-3.5 py-2.5 text-[12px] font-semibold text-emerald-900">
                        {m.actions.map((act, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                            <span>{act}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Sleek thinking card */}
              {sending && (
                <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-r from-[#f3f9ff] to-white p-4 space-y-2.5 max-w-[85%]">
                  <div className="flex items-center gap-2.5 text-[12.5px] font-bold text-[#0f2950]">
                    <Loader2 size={15} className="animate-spin text-[#0284c7]" />
                    <span>Interoghez baza de date și uneltele autorizate…</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-sky-100">
                    <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#0f2950] via-[#0284c7] to-[#38bdf8] animate-pulse" />
                  </div>
                </div>
              )}

              {/* Follow-up suggestions */}
              {!sending && suggestions.length > 0 && (
                <div className="pt-1 space-y-1.5">
                  <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                    Continuă conversația
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.slice(0, 3).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void askQuestion(s)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/85 bg-white px-3 py-1.5 text-[12px] font-bold text-[#0369a1] hover:border-[#0284c7] hover:bg-sky-50/70 transition cursor-pointer"
                      >
                        <Sparkles size={11} />
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] font-semibold text-rose-700"
            >
              {errorMsg}
            </div>
          )}
        </div>

        {/* ── 3. SLEEK KEYBOARD SHORTCUTS FOOTER ── */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#e6eef7] bg-[#f8fafd] px-5 py-2.5 text-[11px] font-semibold text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 shadow-2xs">
                <CornerDownLeft size={9} />
              </kbd>
              Trimite
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 shadow-2xs">
                Esc
              </kbd>
              Închide
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 shadow-2xs">
                <Command size={9} className="mr-0.5" />K
              </kbd>
              Deschide rapid
            </span>
          </div>
          <span className="text-[10.5px] font-bold text-[#0f2950]/70">
            Date live · Securizat RBAC
          </span>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
