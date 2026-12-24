import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  BrushCleaning,
  Check,
  CheckCircle2,
  Clock,
  Command,
  Compass,
  Copy,
  CornerDownLeft,
  Download,
  Gauge,
  HeartHandshake,
  Layers,
  LineChart,
  Loader2,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import type { TabKey } from "./AdminDashboard";
import CopilotAnalyticsPanel from "./copilot/CopilotAnalyticsPanel";
import CopilotToolsPanel from "./copilot/CopilotToolsPanel";
import PendingActionCard from "./copilot/PendingActionCard";
import {
  ALL_NAV_SHORTCUTS,
  SLASH_COMMANDS,
  TOOL_CATALOG,
  loadRecentPrompts,
  saveRecentPrompt,
  suggestionMeta,
  type CopilotActionConfirmResponse,
  type CopilotAskResponse,
  type CopilotBriefingPulse,
  type CopilotCapabilities,
  type PendingCopilotAction,
} from "./copilot/copilotMeta";

type CopilotMode = "chat" | "kpi" | "tools" | "navigate";

interface StoredPendingAction {
  action: PendingCopilotAction;
  expiresAtMs: number;
  sourceQuestion?: string;
}

interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
  toolsUsed?: string[];
  actions?: string[];
  pendingActions?: StoredPendingAction[];
  sourceQuestion?: string;
  model?: string;
  latencyMs?: number;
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

interface BriefingRaw {
  operations?: {
    arrivals?: unknown[];
    open_recovery?: number;
    overdue_tickets?: number;
  };
  stats?: {
    dirty_units?: number;
    occupancy_today_pct?: number | null;
    revenue_month_ron?: number | null;
  };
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
    <div className="space-y-2.5 text-[15px] leading-[1.72] text-slate-700">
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
                    className="rounded-md bg-sky-50 border border-sky-200/80 px-2 py-0.5 font-mono text-[13px] font-bold text-[#0369a1]"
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
  const { toast } = useToast();
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState<CopilotMode>("chat");
  const [expanded, setExpanded] = useState(false);
  const [capabilities, setCapabilities] = useState<CopilotCapabilities | null>(null);
  const [pulse, setPulse] = useState<CopilotBriefingPulse | null>(null);
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [restoredActions, setRestoredActions] = useState<StoredPendingAction[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [recentPrompts, setRecentPrompts] = useState<string[]>(() => loadRecentPrompts());
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const [sessionId] = useState<string>(() => `web-${crypto.randomUUID().slice(0, 8)}`);
  const msgSeqRef = useRef(0);
  const lastQuestionRef = useRef("");
  const messagesRef = useRef<ChatEntry[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const refreshPulse = useCallback(() => {
    apiFetch<BriefingRaw>("/staff-copilot/briefing")
      .then((b) => {
        setPulse({
          arrivalsCount: Array.isArray(b.operations?.arrivals) ? b.operations.arrivals.length : 0,
          dirtyUnits: b.stats?.dirty_units ?? 0,
          openRecovery: b.operations?.open_recovery ?? 0,
          overdueTickets: b.operations?.overdue_tickets ?? 0,
          occupancyPct: b.stats?.occupancy_today_pct ?? null,
          revenueMonthRon: b.stats?.revenue_month_ron ?? null,
        });
      })
      .catch(() => {});
  }, []);

  const speechSupported = useMemo(() => {
    if (typeof window === "undefined") return false;
    const w = window as unknown as {
      SpeechRecognition?: SpeechCtor;
      webkitSpeechRecognition?: SpeechCtor;
    };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }, []);

  const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!open) return;
    let active = true;
    apiFetch<CopilotCapabilities>("/staff-copilot/capabilities")
      .then((cap) => {
        if (!active) return;
        setCapabilities(cap);
        if (Array.isArray(cap.suggestions) && cap.suggestions.length > 0) {
          setSuggestions((prev) => (prev.length > 0 ? prev : cap.suggestions));
        }
      })
      .catch(() => {});

    apiFetch<BriefingRaw>("/staff-copilot/briefing")
      .then((b) => {
        if (!active) return;
        setPulse({
          arrivalsCount: Array.isArray(b.operations?.arrivals) ? b.operations.arrivals.length : 0,
          dirtyUnits: b.stats?.dirty_units ?? 0,
          openRecovery: b.operations?.open_recovery ?? 0,
          overdueTickets: b.operations?.overdue_tickets ?? 0,
          occupancyPct: b.stats?.occupancy_today_pct ?? null,
          revenueMonthRon: b.stats?.revenue_month_ron ?? null,
        });
      })
      .catch(() => {});

    apiFetch<PendingCopilotAction[] | { actions?: PendingCopilotAction[] }>("/staff-copilot/actions")
      .then((raw) => {
        if (!active) return;
        const list = Array.isArray(raw)
          ? raw
          : raw && typeof raw === "object" && Array.isArray(raw.actions)
            ? raw.actions
            : [];
        const knownInMessages = new Set<string>();
        for (const entry of messagesRef.current) {
          for (const pa of entry.pendingActions ?? []) {
            knownInMessages.add(pa.action.token);
          }
        }
        const now = Date.now();
        const fresh: StoredPendingAction[] = list
          .filter((item) => item && typeof item.token === "string" && !knownInMessages.has(item.token))
          .map((item) => ({
            action: item,
            expiresAtMs: now + Math.max(0, Number(item.expires_in) || 0) * 1000,
          }));
        setRestoredActions(fresh);
      })
      .catch(() => {});

    const timer = window.setTimeout(() => inputRef.current?.focus(), 70);
    return () => {
      active = false;
      window.clearTimeout(timer);
      recognitionRef.current?.stop();
      if (ttsSupported) window.speechSynthesis.cancel();
    };
  }, [open, ttsSupported]);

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
    setMode("chat");
    setErrorMsg(null);
    setInput("");
    setSending(true);
    lastQuestionRef.current = q;
    setRecentPrompts(saveRecentPrompt(q));

    msgSeqRef.current += 1;
    const userMsg: ChatEntry = { id: `u-${msgSeqRef.current}`, role: "user", text: q };
    setMessages((prev) => [...prev, userMsg]);
    const t0 = performance.now();

    try {
      const res = await apiFetch<CopilotAskResponse>("/staff-copilot/ask", {
        method: "POST",
        body: JSON.stringify({ question: q, session_id: sessionId }),
      });
      const elapsed = Math.round(performance.now() - t0);
      const now = Date.now();
      const incomingPending: StoredPendingAction[] = Array.isArray(res.pending_actions)
        ? res.pending_actions
            .filter((item) => item && typeof item.token === "string")
            .map((item) => ({
              action: item,
              expiresAtMs: now + Math.max(0, Number(item.expires_in) || 0) * 1000,
              sourceQuestion: q,
            }))
        : [];
      if (incomingPending.length > 0) {
        const incomingTokens = new Set(incomingPending.map((p) => p.action.token));
        setRestoredActions((prev) => prev.filter((p) => !incomingTokens.has(p.action.token)));
      }

      msgSeqRef.current += 1;
      const aiMsg: ChatEntry = {
        id: `a-${msgSeqRef.current}`,
        role: "assistant",
        text: res.reply,
        toolsUsed: res.tools_used,
        actions: res.actions,
        pendingActions: incomingPending.length > 0 ? incomingPending : undefined,
        sourceQuestion: q,
        model: res.model,
        latencyMs: elapsed,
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

  const updateStoredAction = useCallback(
    (token: string, updater: (item: StoredPendingAction) => StoredPendingAction) => {
      setMessages((prev) =>
        prev.map((entry) => {
          if (!entry.pendingActions || !entry.pendingActions.some((pa) => pa.action.token === token)) {
            return entry;
          }
          return {
            ...entry,
            pendingActions: entry.pendingActions.map((pa) =>
              pa.action.token === token ? updater(pa) : pa,
            ),
          };
        }),
      );
      setRestoredActions((prev) =>
        prev.map((pa) => (pa.action.token === token ? updater(pa) : pa)),
      );
    },
    [],
  );

  const handleActionConfirmed = useCallback(
    (token: string, updated: CopilotActionConfirmResponse) => {
      updateStoredAction(token, (item) => ({
        ...item,
        action: { ...item.action, status: "confirmed", result: updated.result },
      }));
      toast(updated.result || "Acțiunea a fost confirmată și executată.", "success", {
        title: "Acțiune confirmată",
      });
      refreshPulse();
    },
    [updateStoredAction, toast, refreshPulse],
  );

  const handleActionCancelled = useCallback(
    (token: string) => {
      updateStoredAction(token, (item) => ({
        ...item,
        action: { ...item.action, status: "cancelled" },
      }));
    },
    [updateStoredAction],
  );

  const handleActionExpired = useCallback(
    (token: string) => {
      updateStoredAction(token, (item) => ({
        ...item,
        action: { ...item.action, status: "expired" },
      }));
    },
    [updateStoredAction],
  );

  const runQuickAction = async (
    key: string,
    fn: () => Promise<string>,
  ) => {
    setActionBusy(key);
    try {
      const summary = await fn();
      toast(summary, "success", { title: "Acțiune executată" });
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setActionBusy(null);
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

  const toggleSpeak = (id: string, rawText: string) => {
    if (!ttsSupported) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const clean = rawText.replace(/<\/?[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = "ro-RO";
    utter.rate = 1.03;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  };

  const exportMarkdown = () => {
    if (messages.length === 0) return;
    const content = [
      `# Conversație Copilot AI · Hotel Radu (${new Date().toLocaleString("ro-RO")})`,
      "",
      ...messages.map((m) =>
        m.role === "user"
          ? `**Utilizator:** ${m.text}`
          : `**Copilot AI** (${m.model || "AI"}):\n${m.text.replace(/<\/?[^>]+>/g, "")}`,
      ),
    ].join("\n\n");
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `copilot-hotel-radu-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Conversația a fost descărcată ca raport Markdown.", "success");
  };

  const handleReset = async () => {
    if (ttsSupported) window.speechSynthesis.cancel();
    setSpeakingId(null);
    try {
      await apiFetch(`/staff-copilot/reset?session_id=${encodeURIComponent(sessionId)}`, {
        method: "POST",
      });
    } catch {
      // ignore
    }
    setMessages([]);
    setErrorMsg(null);
    if (capabilities && Array.isArray(capabilities.suggestions)) {
      setSuggestions(capabilities.suggestions);
    }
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

  const trimmedInput = input.trim();
  const isSlashMode = trimmedInput.startsWith("/");
  const matchingSlash = isSlashMode
    ? SLASH_COMMANDS.filter(
        (s) =>
          s.cmd.includes(trimmedInput.toLowerCase()) ||
          s.label.toLowerCase().includes(trimmedInput.slice(1).toLowerCase()),
      )
    : [];

  const navSearch = mode === "navigate" ? trimmedInput.toLowerCase() : "";
  const allAllowedNav = ALL_NAV_SHORTCUTS.filter((j) => {
    if (!allowedTabs.includes(j.tab)) return false;
    if (!navSearch) return true;
    return (
      j.label.toLowerCase().includes(navSearch) ||
      j.hint.toLowerCase().includes(navSearch)
    );
  });

  const activeSuggestions = suggestions;

  const pendingActionCount =
    restoredActions.filter((pa) => pa.action.status === "pending").length +
    messages.reduce(
      (acc, m) =>
        acc + (m.pendingActions?.filter((pa) => pa.action.status === "pending").length ?? 0),
      0,
    );

  const isAdmin = capabilities?.role === "admin";

  return createPortal(
    <div
      className={`fixed inset-0 z-[9900] flex items-center justify-center ${
        expanded ? "p-1.5 sm:p-4" : "p-2 sm:p-6"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-copilot-title"
    >
      {/* Atmospheric backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16 }}
        className="fixed inset-0 bg-[#041026]/70 backdrop-blur-lg"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Luminous AI OS Chassis — generous executive proportions */}
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0.1 : 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-10 flex w-full flex-col overflow-hidden rounded-[22px] sm:rounded-[30px] border border-sky-300/30 bg-white shadow-[0_44px_130px_-20px_rgba(3,12,30,0.82),0_0_80px_-20px_rgba(56,189,248,0.42)] transition-all ${
          expanded ? "max-w-[1480px] h-[94vh]" : "max-w-[1220px] h-[90vh] sm:h-[88vh]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── 1. AURORA EXECUTIVE HEADER + LIVE PULSE + SPOTLIGHT INPUT ── */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#05142d] via-[#0c264f] to-[#084478] px-4 pt-4 pb-4 sm:px-9 sm:pt-6 sm:pb-5 text-white">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#38bdf8]/25 blur-3xl" />
          <div className="pointer-events-none absolute -left-14 bottom-0 h-44 w-44 rounded-full bg-[#0284c7]/25 blur-3xl" />
          <div className="pointer-events-none absolute left-1/2 -top-12 h-36 w-96 -translate-x-1/2 rounded-full bg-indigo-400/15 blur-3xl" />

          {/* Top bar */}
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#38bdf8] via-[#0284c7] to-[#1e3a8a] p-[1px] shadow-[0_0_26px_rgba(56,189,248,0.48)]">
                <div className="flex h-full w-full items-center justify-center rounded-[15px] bg-[#071a38]/85 backdrop-blur-md">
                  <Sparkles size={21} className="text-sky-300" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-[#071a38] bg-emerald-400" />
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3
                    id="staff-copilot-title"
                    className="m-0 !font-['Plus_Jakarta_Sans',sans-serif] text-[19px] sm:text-[22px] font-extrabold tracking-tight !text-white"
                  >
                    Copilot AI · Hotel Radu
                  </h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/35 bg-sky-400/15 px-3 py-1 text-[11.5px] font-bold text-sky-200">
                    <ShieldCheck size={12} />
                    {capabilities ? capabilities.role_label : "Personal"}
                  </span>
                  {capabilities && (
                    <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11.5px] font-bold text-sky-100">
                      <Layers size={11} />
                      {capabilities.tools.length} unelte live
                    </span>
                  )}
                </div>

                {/* Live Pulse telemetry strip */}
                {pulse && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] font-semibold text-sky-100/85">
                    <button
                      type="button"
                      onClick={() => void askQuestion("Cine sosește azi?")}
                      className="inline-flex items-center gap-1.5 bg-transparent border-none p-0 text-sky-100/90 hover:text-white cursor-pointer"
                    >
                      <UserCheck size={13} className="text-sky-300" />
                      <strong>{pulse.arrivalsCount}</strong> sosiri azi
                    </button>
                    <button
                      type="button"
                      onClick={() => void askQuestion("În ce ordine trebuie curățate camerele azi?")}
                      className="inline-flex items-center gap-1.5 bg-transparent border-none p-0 text-sky-100/90 hover:text-white cursor-pointer"
                    >
                      <BrushCleaning size={13} className="text-amber-300" />
                      <strong>{pulse.dirtyUnits}</strong> de curățat
                    </button>
                    {pulse.openRecovery > 0 && (
                      <button
                        type="button"
                        onClick={() => void askQuestion("Ce reclamații am avut în ultimele 30 de zile?")}
                        className="inline-flex items-center gap-1.5 bg-transparent border-none p-0 text-rose-200 hover:text-white cursor-pointer"
                      >
                        <HeartHandshake size={13} className="text-rose-300" />
                        <strong>{pulse.openRecovery}</strong> cazuri recuperare
                      </button>
                    )}
                    {pulse.occupancyPct !== null && (
                      <span className="hidden md:inline-flex items-center gap-1.5 text-emerald-200">
                        Ocupare azi: <strong>{Math.round(pulse.occupancyPct)}%</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {messages.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={exportMarkdown}
                    title="Descarcă conversația (.md)"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-[12px] font-bold text-sky-100 hover:bg-white/20 transition cursor-pointer"
                  >
                    <Download size={14} />
                    <span className="hidden md:inline">Export</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleReset()}
                    title="Conversație nouă"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-[12px] font-bold text-sky-100 hover:bg-white/20 transition cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span className="hidden md:inline">Reset</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                title={expanded ? "Dimensiune normală" : "Extinde pe tot ecranul"}
                className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
              >
                {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Închide Copilot AI"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Spotlight Command Input + Slash Command Autocomplete */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (mode === "navigate" && allAllowedNav.length > 0) {
                onNavigateTab(allAllowedNav[0].tab);
                onClose();
                return;
              }
              if (isSlashMode && matchingSlash.length > 0) {
                void askQuestion(matchingSlash[0].prompt);
                return;
              }
              void askQuestion(input);
            }}
            className="relative mt-5"
          >
            <div className="flex items-center gap-2 sm:gap-3 rounded-2xl border border-white/25 bg-white/12 p-1.5 pl-3.5 sm:p-2 sm:pl-5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] focus-within:border-sky-300/80 focus-within:bg-white/16 transition-all">
              <Sparkles
                size={19}
                className={`shrink-0 text-sky-300 ${sending ? "animate-spin" : ""}`}
              />
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  listening
                    ? "Ascult comanda ta vocală în română…"
                    : mode === "navigate"
                      ? "Caută rapid orice secțiune (ex: hartă, camere, prețuri, teste)…"
                      : "Întreabă AI-ul sau tastează / pentru comenzi rapide (ex: /sosiri, /venituri, /raport)…"
                }
                className="min-w-0 flex-1 bg-transparent border-none py-2.5 text-[14.5px] sm:text-[15.5px] font-medium text-white outline-none placeholder:text-sky-100/60"
              />

              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleVoice}
                  title={listening ? "Oprește dictarea" : "Dictare vocală (RO)"}
                  aria-label={listening ? "Oprește dictarea vocală" : "Pornește dictarea vocală"}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
                    listening
                      ? "border-rose-300/60 bg-rose-500/85 text-white shadow-[0_0_16px_rgba(244,63,94,0.65)] motion-safe:animate-pulse"
                      : "border-white/15 bg-white/10 text-sky-100 hover:bg-white/20"
                  }`}
                >
                  {listening ? <MicOff size={16} /> : <Mic size={16} />}
                </button>
              )}

              <button
                type="submit"
                disabled={sending || (!trimmedInput && mode !== "navigate")}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#0284c7] px-5 py-2.5 text-[13.5px] font-extrabold text-white border-none shadow-[0_8px_22px_-8px_rgba(56,189,248,0.8)] hover:from-[#7dd3fc] hover:to-[#0ea5e9] transition cursor-pointer disabled:opacity-40"
              >
                {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                <span className="hidden sm:inline">Execută</span>
              </button>
            </div>

            {/* Slash Command Dropdown */}
            {isSlashMode && matchingSlash.length > 0 && (
              <div className="mt-2.5 rounded-2xl border border-white/15 bg-[#071c3d]/95 p-2.5 backdrop-blur-xl shadow-xl grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matchingSlash.slice(0, 6).map((sc) => (
                  <button
                    key={sc.cmd}
                    type="button"
                    onClick={() => void askQuestion(sc.prompt)}
                    className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left hover:bg-white/12 transition cursor-pointer bg-transparent border-none text-white"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[13px] font-extrabold text-sky-300">
                        {sc.cmd}
                      </span>
                      <span className="ml-2.5 text-[13px] font-semibold text-white">
                        {sc.label}
                      </span>
                    </div>
                    <span className="text-[10.5px] font-bold uppercase text-sky-200/70 shrink-0">
                      {sc.category}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </form>

          {/* 4-Mode Navigation Pills */}
          <div className="relative mt-4 flex flex-wrap items-center gap-2" role="tablist">
            {(
              [
                {
                  key: "chat",
                  label:
                    pendingActionCount > 0
                      ? `Copilot AI (${pendingActionCount})`
                      : "Copilot AI",
                  icon: MessageSquare,
                },
                { key: "kpi", label: "Analiză KPI live", icon: BarChart3 },
                {
                  key: "tools",
                  label: `Unelte și Telegram${capabilities ? ` (${capabilities.tools.length})` : ""}`,
                  icon: Wrench,
                },
                {
                  key: "navigate",
                  label: `Toate secțiunile (${allAllowedNav.length})`,
                  icon: Compass,
                },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = mode === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(t.key)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-bold transition cursor-pointer border ${
                    active
                      ? "bg-white text-[#0f2950] border-white shadow-sm"
                      : "bg-white/8 text-sky-100 border-white/12 hover:bg-white/16"
                  }`}
                >
                  <Icon size={14} className={active ? "text-[#0284c7]" : "text-sky-300"} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── 2. DYNAMIC WORKSPACE BODY ── */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto overflow-x-hidden bg-gradient-to-b from-[#f5f9ff] to-white px-3.5 py-4 sm:px-9 sm:py-7 space-y-6 sm:space-y-7"
        >
          {mode === "kpi" && (
            <CopilotAnalyticsPanel onAskAi={(prompt) => void askQuestion(prompt)} />
          )}

          {mode === "tools" && (
            <CopilotToolsPanel
              capabilities={capabilities}
              onRunPrompt={(prompt) => void askQuestion(prompt)}
            />
          )}

          {mode === "navigate" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
                  Secțiuni autorizate ({allAllowedNav.length})
                </span>
                <span className="text-[11px] text-slate-400">
                  Tastează sus pentru filtrare · Enter pentru prima opțiune
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {allAllowedNav.map((j) => {
                  const Icon = j.icon;
                  return (
                    <button
                      key={j.tab}
                      type="button"
                      onClick={() => {
                        onNavigateTab(j.tab);
                        onClose();
                      }}
                      className="group flex items-center gap-3.5 rounded-2xl border border-[#e3ebf4] bg-white p-4 text-left hover:border-sky-300 hover:bg-[#f6faff] hover:-translate-y-0.5 transition-all cursor-pointer"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${j.tone}`}
                      >
                        <Icon size={17} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[14px] font-extrabold text-[#0f2950] truncate">
                          {j.label}
                        </span>
                        <span className="block mt-0.5 text-[12px] text-slate-400 truncate">{j.hint}</span>
                      </div>
                      <ArrowUpRight
                        size={15}
                        className="shrink-0 text-slate-300 group-hover:text-[#0284c7]"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {mode === "chat" && (
            <>
              {restoredActions.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0369a1] flex items-center gap-1.5">
                      <ShieldCheck size={13} />
                      Acțiuni în așteptare ({restoredActions.length})
                    </span>
                    <span className="text-[11.5px] font-semibold text-slate-400">
                      Confirmă sau anulează înainte de expirare
                    </span>
                  </div>
                  <div className="space-y-3">
                    {restoredActions.map((item) => (
                      <PendingActionCard
                        key={item.action.token}
                        action={item.action}
                        expiresAtMs={item.expiresAtMs}
                        onConfirmed={handleActionConfirmed}
                        onCancelled={handleActionCancelled}
                        onExpired={handleActionExpired}
                        onRetryQuestion={() => {
                          const retryPrompt =
                            item.sourceQuestion ||
                            lastQuestionRef.current ||
                            `Propune din nou: ${item.action.preview}`;
                          void askQuestion(retryPrompt);
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {messages.length === 0 ? (
                <div className="space-y-7">
                  {/* 1-Click Live Executable Actions */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400 flex items-center gap-1.5">
                        <Zap size={13} className="text-[#0284c7]" />
                        Acțiuni operaționale 1-Click
                      </span>
                      <span className="text-[12px] font-semibold text-slate-400">
                        Execuție reală pe server
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {allowedTabs.includes("housekeeping") && (
                        <button
                          type="button"
                          disabled={actionBusy !== null}
                          onClick={() =>
                            void runQuickAction("hk", async () => {
                              const r = await apiFetch<{ marked_count: number }>("/housekeeping/auto-sync", {
                                method: "POST",
                              });
                              return r.marked_count > 0
                                ? `Housekeeping sincronizat: ${r.marked_count} camere marcate De curățat.`
                                : "Planul Housekeeping este deja la zi.";
                            })
                          }
                          className="flex items-center gap-3.5 rounded-2xl border border-[#dce6f2] bg-white p-4 text-left hover:border-sky-300 hover:bg-sky-50/50 hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            {actionBusy === "hk" ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <RefreshCw size={16} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-[13.5px] font-extrabold text-[#0f2950] truncate">
                              Sync Housekeeping
                            </span>
                            <span className="block mt-0.5 text-[12px] text-slate-400 truncate">
                              Turn-over &amp; check-out
                            </span>
                          </div>
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          disabled={actionBusy !== null}
                          onClick={() =>
                            void runQuickAction("tg", async () => {
                              await apiFetch("/morning-briefing/send", { method: "POST" });
                              return "Briefing-ul matinal AI a fost trimis pe Telegram.";
                            })
                          }
                          className="flex items-center gap-3.5 rounded-2xl border border-[#dce6f2] bg-white p-4 text-left hover:border-sky-300 hover:bg-sky-50/50 hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7]">
                            {actionBusy === "tg" ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Send size={16} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-[13.5px] font-extrabold text-[#0f2950] truncate">
                              Briefing Telegram
                            </span>
                            <span className="block mt-0.5 text-[12px] text-slate-400 truncate">
                              Trimite acum
                            </span>
                          </div>
                        </button>
                      )}

                      {allowedTabs.includes("revenue_ai") && (
                        <button
                          type="button"
                          disabled={actionBusy !== null}
                          onClick={() =>
                            void runQuickAction("rev", async () => {
                              const r = await apiFetch<{ created: number }>(
                                "/api/revenue/proposals/generate",
                                { method: "POST" },
                              );
                              return r.created > 0
                                ? `Revenue AI a generat ${r.created} propuneri noi de preț.`
                                : "Tarifele curente sunt deja optime (0 propuneri noi).";
                            })
                          }
                          className="flex items-center gap-3.5 rounded-2xl border border-[#dce6f2] bg-white p-4 text-left hover:border-sky-300 hover:bg-sky-50/50 hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                            {actionBusy === "rev" ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <LineChart size={16} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-[13.5px] font-extrabold text-[#0f2950] truncate">
                              Recalculează Prețuri
                            </span>
                            <span className="block mt-0.5 text-[12px] text-slate-400 truncate">
                              Revenue AI Engine
                            </span>
                          </div>
                        </button>
                      )}

                      {allowedTabs.includes("load_testing") && (
                        <button
                          type="button"
                          disabled={actionBusy !== null}
                          onClick={() =>
                            void runQuickAction("smoke", async () => {
                              const r = await apiFetch<{
                                verdict: string;
                                rps: number;
                                latency: { p95_ms: number };
                              }>("/admin/perf-lab/run", {
                                method: "POST",
                                body: JSON.stringify({ profile: "smoke", targets: ["health", "rooms"] }),
                              });
                              return `Smoke Test: ${r.verdict} · ${r.rps} req/s · P95 ${r.latency.p95_ms} ms.`;
                            })
                          }
                          className="flex items-center gap-3.5 rounded-2xl border border-[#dce6f2] bg-white p-4 text-left hover:border-sky-300 hover:bg-sky-50/50 hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0f2950]">
                            {actionBusy === "smoke" ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Gauge size={16} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-[13.5px] font-extrabold text-[#0f2950] truncate">
                              Smoke Test Live
                            </span>
                            <span className="block mt-0.5 text-[12px] text-slate-400 truncate">
                              Verificare SLA &amp; RPS
                            </span>
                          </div>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Smart Prompt Cards — doar sugestiile trimise de backend în funcție de rol */}
                  {activeSuggestions.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                          Întrebări recomandate pentru rolul tău
                        </span>
                        <span className="text-[12px] font-semibold text-[#0284c7]">
                          Tastează / pentru comenzi slash
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {activeSuggestions.map((s) => {
                          const meta = suggestionMeta(s);
                          const Icon = meta.icon;
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => void askQuestion(s)}
                              className="group flex items-start gap-4 rounded-2xl border border-[#e1e8f0] bg-white p-4 sm:p-5 text-left shadow-[0_6px_18px_-12px_rgba(15,41,80,0.14)] hover:border-sky-300 hover:bg-[#f6fbff] hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-14px_rgba(2,132,199,0.28)] transition-all cursor-pointer"
                            >
                              <span
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.tone}`}
                              >
                                <Icon size={18} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                                  {meta.tag}
                                </span>
                                <span className="mt-1 block text-[14.5px] font-bold text-[#0f2950] leading-snug group-hover:text-[#0369a1]">
                                  {s}
                                </span>
                              </div>
                              <ArrowRight
                                size={16}
                                className="mt-1.5 shrink-0 text-slate-300 group-hover:text-[#0284c7] group-hover:translate-x-0.5 transition-all"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Recent Prompts History */}
                  {recentPrompts.length > 0 && (
                    <div className="space-y-2">
                      <span className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
                        <Clock size={11} /> Istoric întrebări recente
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {recentPrompts.map((rp) => (
                          <button
                            key={rp}
                            type="button"
                            onClick={() => void askQuestion(rp)}
                            className="rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-600 hover:border-sky-300 hover:text-[#0f2950] transition cursor-pointer"
                          >
                            {rp}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {messages.map((m) => (
                    <motion.div
                      key={m.id}
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18 }}
                      className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={
                          m.role === "user"
                            ? "max-w-[92%] sm:max-w-[88%] rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] text-white shadow-[0_12px_28px_-14px_rgba(2,132,199,0.55)]"
                            : "w-full sm:max-w-[90%] space-y-3"
                        }
                      >
                        <div
                          className={
                            m.role === "assistant"
                              ? "rounded-2xl px-4 py-4 sm:px-6 sm:py-5 border border-[#dce6f2] bg-white shadow-[0_10px_30px_-20px_rgba(15,41,80,0.22)] space-y-4"
                              : ""
                          }
                        >
                        {m.role === "assistant" && (
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                            <div className="flex flex-wrap items-center gap-2.5 text-[12.5px] font-bold">
                              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white">
                                <Bot size={14} />
                              </span>
                              <span className="text-[#0f2950]">Copilot Hotel Radu</span>
                              {m.model && (
                                <span className="rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0369a1]">
                                  {m.model}
                                </span>
                              )}
                              {m.latencyMs !== undefined && (
                                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                                  {m.latencyMs} ms
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              {ttsSupported && (
                                <button
                                  type="button"
                                  onClick={() => toggleSpeak(m.id, m.text)}
                                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] font-bold transition cursor-pointer ${
                                    speakingId === m.id
                                      ? "border-sky-300 bg-sky-50 text-[#0284c7]"
                                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-300 hover:text-[#0f2950]"
                                  }`}
                                >
                                  {speakingId === m.id ? (
                                    <>
                                      <VolumeX size={12} /> Oprește
                                    </>
                                  ) : (
                                    <>
                                      <Volume2 size={12} /> Ascultă
                                    </>
                                  )}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void copyReply(m.id, m.text)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11.5px] font-bold text-slate-600 hover:border-sky-300 hover:text-[#0f2950] transition cursor-pointer"
                              >
                                {copiedId === m.id ? (
                                  <>
                                    <Check size={12} className="text-emerald-600" /> Copiat
                                  </>
                                ) : (
                                  <>
                                    <Copy size={12} /> Copiază
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        )}

                        {m.role === "user" ? (
                          <p className="m-0 text-[15px] font-semibold leading-relaxed break-words">{m.text}</p>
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
                                {TOOL_CATALOG[t]?.label ?? t}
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

                        {m.role === "assistant" && m.pendingActions && m.pendingActions.length > 0 && (
                          <div className="space-y-3">
                            {m.pendingActions.map((pa) => (
                              <PendingActionCard
                                key={pa.action.token}
                                action={pa.action}
                                expiresAtMs={pa.expiresAtMs}
                                onConfirmed={handleActionConfirmed}
                                onCancelled={handleActionCancelled}
                                onExpired={handleActionExpired}
                                onRetryQuestion={() => {
                                  const retryPrompt =
                                    pa.sourceQuestion ||
                                    m.sourceQuestion ||
                                    lastQuestionRef.current ||
                                    `Propune din nou: ${pa.action.preview}`;
                                  void askQuestion(retryPrompt);
                                }}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}

                  {sending && (
                    <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-r from-[#f3f9ff] to-white p-4 space-y-2.5 max-w-[85%]">
                      <div className="flex items-center gap-2.5 text-[12.5px] font-bold text-[#0f2950]">
                        <Loader2 size={15} className="animate-spin text-[#0284c7]" />
                        <span>Analizez cererea și interoghez uneltele autorizate…</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sky-100">
                        <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#0f2950] via-[#0284c7] to-[#38bdf8] animate-pulse" />
                      </div>
                    </div>
                  )}

                  {!sending && suggestions.length > 0 && (
                    <div className="pt-2 space-y-2.5">
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                        Continuă conversația
                      </span>
                      <div className="flex flex-wrap gap-2.5">
                        {suggestions.slice(0, 4).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => void askQuestion(s)}
                            className="inline-flex items-center gap-2 rounded-xl border border-sky-200/85 bg-white px-3.5 py-2 sm:px-4 sm:py-2.5 text-[13px] font-bold text-[#0369a1] hover:border-[#0284c7] hover:bg-sky-50/70 transition cursor-pointer text-left"
                          >
                            <Sparkles size={13} className="shrink-0" />
                            <span>{s}</span>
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
            </>
          )}
        </div>

        {/* ── 3. FOOTER SHORTCUTS BAR ── */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#e6eef7] bg-[#f8fafd] px-5 py-2.5 text-[11px] font-semibold text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 shadow-2xs">
                <CornerDownLeft size={9} />
              </kbd>
              Execută
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 shadow-2xs">
                /
              </kbd>
              Comenzi rapide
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
              Comută
            </span>
          </div>
          <span className="text-[10.5px] font-bold text-[#0f2950]/70">
            Hotel Radu AI OS · Date live RBAC
          </span>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
