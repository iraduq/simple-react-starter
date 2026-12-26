import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
  TrendingUp,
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
    <div className="space-y-2.5 text-[14.5px] leading-[1.72] text-slate-700">
      {lines.map((line, lineIdx) => {
        const parts = line.split(/(<b>.*?<\/b>|<i>.*?<\/i>|<code>.*?<\/code>)/gi);
        return (
          <p key={lineIdx} className="m-0">
            {parts.map((part, i) => {
              if (/^<b>.*<\/b>$/i.test(part)) {
                return (
                  <strong key={i} className="font-bold text-[#081c3b]">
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
                    className="rounded-md bg-[#eef6ff] border border-[#cce3f9] px-1.5 py-0.5 font-mono text-[12.5px] font-bold text-[#0284c7]"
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
  const reducedMotion = Boolean(useReducedMotion());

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

  const runQuickAction = async (key: string, fn: () => Promise<string>) => {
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

  const modeItems = [
    {
      key: "chat" as const,
      label: pendingActionCount > 0 ? `Copilot AI (${pendingActionCount})` : "Copilot AI",
      shortLabel: "Copilot AI",
      icon: MessageSquare,
    },
    {
      key: "kpi" as const,
      label: "Analiză KPI live",
      shortLabel: "KPI live",
      icon: BarChart3,
    },
    {
      key: "tools" as const,
      label: `Unelte și Telegram${capabilities ? ` (${capabilities.tools.length})` : ""}`,
      shortLabel: "Unelte",
      icon: Wrench,
    },
    {
      key: "navigate" as const,
      label: `Toate secțiunile (${allAllowedNav.length})`,
      shortLabel: "Secțiuni",
      icon: Compass,
    },
  ];

  const quickActions = [
    allowedTabs.includes("housekeeping")
      ? {
          key: "hk",
          label: "Sync Housekeeping",
          hint: "Turn-over & check-out",
          icon: RefreshCw,
          run: () =>
            runQuickAction("hk", async () => {
              const r = await apiFetch<{ marked_count: number }>("/housekeeping/auto-sync", {
                method: "POST",
              });
              return r.marked_count > 0
                ? `Housekeeping sincronizat: ${r.marked_count} camere marcate De curățat.`
                : "Planul Housekeeping este deja la zi.";
            }),
        }
      : null,
    isAdmin
      ? {
          key: "tg",
          label: "Briefing Telegram",
          hint: "Trimite sumarul acum",
          icon: Send,
          run: () =>
            runQuickAction("tg", async () => {
              await apiFetch("/api/telegram/morning-briefing/send", { method: "POST" });
              return "Briefing-ul matinal AI a fost trimis pe Telegram.";
            }),
        }
      : null,
    allowedTabs.includes("revenue_ai")
      ? {
          key: "rev",
          label: "Recalculează Prețuri",
          hint: "Revenue AI Engine",
          icon: LineChart,
          run: () =>
            runQuickAction("rev", async () => {
              const r = await apiFetch<{ created: number }>("/api/revenue/proposals/generate", {
                method: "POST",
              });
              return r.created > 0
                ? `Revenue AI a generat ${r.created} propuneri noi de preț.`
                : "Tarifele curente sunt deja optime (0 propuneri noi).";
            }),
        }
      : null,
    allowedTabs.includes("load_testing")
      ? {
          key: "smoke",
          label: "Smoke Test Live",
          hint: "Verificare SLA & RPS",
          icon: Gauge,
          run: () =>
            runQuickAction("smoke", async () => {
              const r = await apiFetch<{
                verdict: string;
                rps: number;
                latency: { p95_ms: number };
              }>("/admin/perf-lab/run", {
                method: "POST",
                body: JSON.stringify({ profile: "smoke", targets: ["health", "rooms"] }),
              });
              return `Smoke Test: ${r.verdict} · ${r.rps} req/s · P95 ${r.latency.p95_ms} ms.`;
            }),
        }
      : null,
  ].filter((x): x is NonNullable<typeof x> => x !== null);

  return createPortal(
    <div
      data-lenis-prevent
      className={`fixed inset-0 z-[9900] flex items-center justify-center ${
        expanded ? "p-1.5 sm:p-4" : "p-2 sm:p-6"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Copilot AI · Hotel Radu"
    >
      {/* Backdrop rafinat */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 bg-[#041026]/65 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Flagship Split-Rail AI Command Studio */}
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0.1 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-10 flex w-full overflow-hidden rounded-[24px] sm:rounded-[28px] border border-[#cce3f9]/85 bg-white shadow-[0_40px_110px_-24px_rgba(4,16,38,0.62)] transition-all ${
          expanded ? "max-w-[1460px] h-[94vh]" : "max-w-[1220px] h-[90vh] sm:h-[86vh]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ═══ LEFT EXECUTIVE SIDEBAR RAIL (Desktop lg+) ═══ */}
        <aside className="hidden lg:flex w-[286px] shrink-0 flex-col justify-between bg-gradient-to-b from-[#06152e] via-[#081c3b] to-[#0c264f] text-white border-r border-white/10">
          <div className="flex flex-col gap-5 p-5 overflow-y-auto [scrollbar-width:thin]">
            {/* Brand Identity */}
            <div className="flex items-center gap-3">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0284c7] to-[#38bdf8] text-white shadow-[0_10px_24px_-8px_rgba(56,189,248,0.65)]">
                <Sparkles size={19} />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                  {!reducedMotion && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                  )}
                  <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[#081c3b] bg-emerald-400" />
                </span>
              </div>
              <div className="min-w-0">
                <h3
                  id="staff-copilot-title"
                  className="m-0 !font-['Plus_Jakarta_Sans',sans-serif] text-[15.5px] font-extrabold tracking-[-0.02em] !text-white truncate"
                >
                  Copilot AI · Hotel Radu
                </h3>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-sky-200/80">
                  <ShieldCheck size={11.5} className="text-[#38bdf8] shrink-0" />
                  <span className="truncate">
                    {capabilities ? capabilities.role_label : "Personal"}
                  </span>
                  {capabilities && (
                    <>
                      <span className="opacity-35">·</span>
                      <span className="tabular-nums text-sky-300">
                        {capabilities.tools.length} unelte
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Vertical Workspace Switcher */}
            <div className="space-y-1" role="tablist" aria-label="Moduri Copilot">
              {modeItems.map((t) => {
                const Icon = t.icon;
                const active = mode === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(t.key)}
                    className={`relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13px] font-bold transition-all cursor-pointer border ${
                      active
                        ? "bg-white text-[#081c3b] border-white shadow-[0_8px_20px_-10px_rgba(0,0,0,0.45)]"
                        : "bg-transparent text-sky-100/80 border-transparent hover:bg-white/[0.07] hover:text-white"
                    }`}
                  >
                    <Icon size={15} className={active ? "text-[#0284c7]" : "text-sky-300/80"} />
                    <span className="truncate flex-1">{t.label}</span>
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Live Hotel Telemetry Cockpit (2x2 glass tiles) */}
            {pulse && (
              <div className="space-y-2 pt-1 border-t border-white/10">
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-sky-200/55 px-1">
                  Puls live hotel
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void askQuestion("Cine sosește azi?")}
                    className="rounded-xl border border-white/10 bg-white/[0.05] p-2.5 text-left hover:border-sky-300/40 hover:bg-white/[0.1] transition cursor-pointer"
                  >
                    <span className="flex items-center justify-between text-sky-300">
                      <UserCheck size={13} />
                      <span className="text-[16px] font-extrabold text-white tabular-nums leading-none">
                        {pulse.arrivalsCount}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-[10.5px] font-semibold text-sky-100/75">
                      Sosiri azi
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void askQuestion("În ce ordine trebuie curățate camerele azi?")}
                    className="rounded-xl border border-white/10 bg-white/[0.05] p-2.5 text-left hover:border-sky-300/40 hover:bg-white/[0.1] transition cursor-pointer"
                  >
                    <span className="flex items-center justify-between text-sky-300">
                      <BrushCleaning size={13} />
                      <span className="text-[16px] font-extrabold text-white tabular-nums leading-none">
                        {pulse.dirtyUnits}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-[10.5px] font-semibold text-sky-100/75">
                      De curățat
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void askQuestion("Ce reclamații am avut în ultimele 30 de zile?")
                    }
                    className="rounded-xl border border-white/10 bg-white/[0.05] p-2.5 text-left hover:border-sky-300/40 hover:bg-white/[0.1] transition cursor-pointer"
                  >
                    <span className="flex items-center justify-between text-[#fca5a5]">
                      <HeartHandshake size={13} />
                      <span className="text-[16px] font-extrabold text-white tabular-nums leading-none">
                        {pulse.openRecovery}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-[10.5px] font-semibold text-sky-100/75">
                      Recuperare
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void askQuestion("Care e gradul de ocupare săptămâna aceasta?")}
                    className="rounded-xl border border-white/10 bg-white/[0.05] p-2.5 text-left hover:border-sky-300/40 hover:bg-white/[0.1] transition cursor-pointer"
                  >
                    <span className="flex items-center justify-between text-emerald-300">
                      <TrendingUp size={13} />
                      <span className="text-[16px] font-extrabold text-white tabular-nums leading-none">
                        {pulse.occupancyPct !== null ? `${Math.round(pulse.occupancyPct)}%` : "—"}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-[10.5px] font-semibold text-sky-100/75">
                      Ocupare azi
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* 1-Click Server Actions */}
            {quickActions.length > 0 && (
              <div className="space-y-2 pt-1 border-t border-white/10">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-sky-200/55 px-1">
                  <Zap size={10.5} className="text-[#38bdf8]" />
                  Acțiuni 1-Click
                </span>
                <div className="space-y-1.5">
                  {quickActions.map((qa) => {
                    const Icon = qa.icon;
                    const busy = actionBusy === qa.key;
                    return (
                      <button
                        key={qa.key}
                        type="button"
                        disabled={actionBusy !== null}
                        onClick={() => void qa.run()}
                        className="group flex w-full items-center gap-2.5 rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2 text-left hover:border-sky-300/35 hover:bg-white/[0.1] transition cursor-pointer disabled:opacity-50"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0284c7]/25 text-sky-300">
                          {busy ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Icon size={13} />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-bold text-white">
                            {qa.label}
                          </span>
                          <span className="block truncate text-[10px] text-sky-200/60">
                            {qa.hint}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={12}
                          className="shrink-0 text-white/30 group-hover:text-sky-300"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Rail Footer */}
          <div className="border-t border-white/10 px-5 py-3 text-[10.5px] font-semibold text-sky-200/55 flex items-center justify-between">
            <span>Hotel Radu AI OS</span>
            <span className="rounded-md border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[9.5px] text-sky-200/80">
              RBAC Live
            </span>
          </div>
        </aside>

        {/* ═══ RIGHT MAIN AI STUDIO ═══ */}
        <div className="flex flex-1 min-w-0 flex-col bg-gradient-to-b from-[#f7faff] via-white to-white">
          {/* Top Slim Header Bar (Mobile title + Desktop utility actions) */}
          <header className="shrink-0 border-b border-[#e5eef8] bg-white/90 backdrop-blur-md px-3.5 py-3 sm:px-7">
            <div className="flex items-center justify-between gap-2">
              {/* Mobile/Tablet brand header (< lg) */}
              <div className="flex items-center gap-2.5 min-w-0 lg:hidden">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#081c3b] to-[#0284c7] text-white">
                  <Sparkles size={16} />
                </span>
                <div className="min-w-0">
                  <span className="block truncate text-[14.5px] font-extrabold text-[#081c3b]">
                    Copilot AI · Hotel Radu
                  </span>
                  <span className="block text-[11px] font-semibold text-[#0284c7]">
                    {capabilities ? capabilities.role_label : "Personal"}
                    {capabilities ? ` · ${capabilities.tools.length} unelte` : ""}
                  </span>
                </div>
              </div>

              {/* Desktop contextual breadcrumb */}
              <div className="hidden lg:flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-[11px] font-bold text-[#0f2950]">
                  <Layers size={11.5} className="text-[#0284c7]" />
                  <span>
                    {mode === "chat"
                      ? "Asistent operațional"
                      : mode === "kpi"
                        ? "Analiză KPI în timp real"
                        : mode === "tools"
                          ? "Catalog unelte & Telegram"
                          : "Navigare rapidă"}
                  </span>
                </span>
                {pendingActionCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f3c5bf] bg-[#fff4f2] px-2.5 py-1 text-[11px] font-bold text-[#a93c34]">
                    <ShieldCheck size={11.5} />
                    <span>{pendingActionCount} de confirmat</span>
                  </span>
                )}
              </div>

              {/* Window controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                {messages.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={exportMarkdown}
                      title="Descarcă conversația (.md)"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#dce7f4] bg-white px-2.5 text-[11.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer"
                    >
                      <Download size={13} className="text-[#0284c7]" />
                      <span className="hidden sm:inline">Export</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReset()}
                      title="Conversație nouă"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#dce7f4] bg-white px-2.5 text-[11.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer"
                    >
                      <RotateCcw size={13} className="text-[#0284c7]" />
                      <span className="hidden sm:inline">Nou</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  title={expanded ? "Dimensiune normală" : "Extinde pe tot ecranul"}
                  className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-[#dce7f4] bg-white text-slate-600 hover:border-[#0284c7] hover:text-[#0f2950] transition cursor-pointer"
                >
                  {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Închide Copilot AI"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dce7f4] bg-white text-slate-600 hover:border-[#0f2950] hover:bg-[#0f2950] hover:text-white transition cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Mobile compact mode switcher (< lg) */}
            <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {modeItems.map((t) => {
                const Icon = t.icon;
                const active = mode === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setMode(t.key)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
                      active
                        ? "border-[#081c3b] bg-[#081c3b] text-white"
                        : "border-[#dce7f4] bg-[#f5f8fc] text-[#133466]"
                    }`}
                  >
                    <Icon size={12.5} className={active ? "text-sky-300" : "text-[#0284c7]"} />
                    <span>{t.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </header>

          {/* Scrollable Studio Canvas */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-7 sm:py-6 space-y-5"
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
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0284c7]">
                    Secțiuni autorizate ({allAllowedNav.length})
                  </span>
                  <span className="text-[11.5px] text-slate-400">
                    Filtrează din bara de jos · Enter deschide prima potrivire
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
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
                        className="group flex items-center gap-3 rounded-2xl border border-[#e3edf8] bg-white p-3.5 text-left hover:border-[#0284c7] hover:bg-[#f5faff] transition-all cursor-pointer"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7] group-hover:bg-[#081c3b] group-hover:text-sky-300 group-hover:border-[#081c3b] transition-colors">
                          <Icon size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-bold text-[#081c3b]">
                            {j.label}
                          </span>
                          <span className="block truncate text-[11.5px] text-slate-400">
                            {j.hint}
                          </span>
                        </div>
                        <ArrowUpRight
                          size={14}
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0284c7]">
                        <ShieldCheck size={13} />
                        Acțiuni în așteptare ({restoredActions.length})
                      </span>
                      <span className="text-[11.5px] font-medium text-slate-400">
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
                  <div className="mx-auto flex max-w-[820px] flex-col gap-6 pt-2 sm:pt-5">
                    {/* Hero Welcome Orb + Editorial Greeting */}
                    <div className="flex flex-col items-center text-center">
                      <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#081c3b] via-[#133466] to-[#0284c7] text-white shadow-[0_18px_38px_-12px_rgba(2,132,199,0.55)]">
                        <Sparkles size={24} className="text-sky-200" />
                      </div>
                      <h4 className="m-0 !font-['Plus_Jakarta_Sans',sans-serif] text-[22px] sm:text-[28px] font-extrabold tracking-[-0.03em] text-[#081c3b]">
                        Cu ce te pot ajuta azi?
                      </h4>
                      <p className="m-0 mt-1.5 max-w-[500px] text-[13.5px] text-slate-500 leading-relaxed">
                        Interoghez datele live ale hotelului și propun acțiuni sigure cu confirmare umană înainte de execuție.
                      </p>
                    </div>

                    {/* Mobile 1-click quick actions strip (< lg) */}
                    {quickActions.length > 0 && (
                      <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {quickActions.map((qa) => {
                          const Icon = qa.icon;
                          const busy = actionBusy === qa.key;
                          return (
                            <button
                              key={qa.key}
                              type="button"
                              disabled={actionBusy !== null}
                              onClick={() => void qa.run()}
                              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#cce3f9] bg-[#eef6ff]/70 px-3 py-2 text-[12px] font-bold text-[#0f2950] cursor-pointer disabled:opacity-50"
                            >
                              {busy ? (
                                <Loader2 size={13} className="animate-spin text-[#0284c7]" />
                              ) : (
                                <Icon size={13} className="text-[#0284c7]" />
                              )}
                              <span>{qa.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Harmonized Editorial Prompt Cards (strict coastal palette) */}
                    {activeSuggestions.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 px-0.5">
                          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                            Întrebări recomandate
                          </span>
                          <span className="text-[11.5px] font-semibold text-[#0284c7]">
                            Tastează / pentru comenzi rapide
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {activeSuggestions.map((s, idx) => {
                            const meta = suggestionMeta(s);
                            const Icon = meta.icon;
                            return (
                              <motion.button
                                key={s}
                                type="button"
                                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.2) }}
                                onClick={() => void askQuestion(s)}
                                className="group relative flex items-start gap-3.5 rounded-2xl border border-[#e2ecf7] bg-white p-4 text-left shadow-[0_8px_24px_-18px_rgba(8,28,59,0.18)] hover:border-[#0284c7]/60 hover:bg-[#f6faff] hover:-translate-y-0.5 transition-all cursor-pointer"
                              >
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7] group-hover:bg-[#081c3b] group-hover:border-[#081c3b] group-hover:text-sky-200 transition-colors">
                                  <Icon size={17} />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-[10px] font-bold text-[#0284c7]">
                                      {String(idx + 1).padStart(2, "0")}
                                    </span>
                                    <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400 truncate">
                                      {meta.tag}
                                    </span>
                                  </div>
                                  <span className="mt-1 block text-[13.5px] font-bold text-[#081c3b] leading-snug group-hover:text-[#0284c7] transition-colors">
                                    {s}
                                  </span>
                                </div>
                                <ArrowRight
                                  size={15}
                                  className="mt-1 shrink-0 text-slate-300 group-hover:text-[#0284c7] group-hover:translate-x-0.5 transition-all"
                                />
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Recent Prompts */}
                    {recentPrompts.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <span className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                          <Clock size={11} /> Recente
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {recentPrompts.map((rp) => (
                            <button
                              key={rp}
                              type="button"
                              onClick={() => void askQuestion(rp)}
                              className="rounded-full border border-[#dce7f4] bg-white px-3 py-1 text-[12px] font-semibold text-[#133466] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer"
                            >
                              {rp}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mx-auto max-w-[840px] space-y-5">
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
                              ? "max-w-[90%] sm:max-w-[80%] rounded-2xl rounded-br-md px-4 py-3 sm:px-5 sm:py-3.5 bg-gradient-to-r from-[#081c3b] via-[#133466] to-[#0284c7] text-white shadow-[0_12px_28px_-14px_rgba(2,132,199,0.5)]"
                              : "w-full space-y-3"
                          }
                        >
                          <div
                            className={
                              m.role === "assistant"
                                ? "rounded-2xl px-4 py-4 sm:px-6 sm:py-5 border border-[#dce7f4] bg-white shadow-[0_10px_28px_-20px_rgba(8,28,59,0.18)] space-y-3.5"
                                : ""
                            }
                          >
                            {m.role === "assistant" && (
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf3fa] pb-2.5">
                                <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold">
                                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#081c3b] text-sky-300">
                                    <Bot size={13} />
                                  </span>
                                  <span className="text-[#081c3b]">Copilot Hotel Radu</span>
                                  {m.model && (
                                    <span className="rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#0284c7]">
                                      {m.model}
                                    </span>
                                  )}
                                  {m.latencyMs !== undefined && (
                                    <span className="font-mono text-[10.5px] text-slate-400 tabular-nums">
                                      {m.latencyMs} ms
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5">
                                  {ttsSupported && (
                                    <button
                                      type="button"
                                      onClick={() => toggleSpeak(m.id, m.text)}
                                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition cursor-pointer ${
                                        speakingId === m.id
                                          ? "border-[#0284c7] bg-[#eef6ff] text-[#0284c7]"
                                          : "border-[#e2ecf7] bg-[#f8fbff] text-slate-600 hover:border-[#0284c7] hover:text-[#081c3b]"
                                      }`}
                                    >
                                      {speakingId === m.id ? (
                                        <>
                                          <VolumeX size={11.5} /> Oprește
                                        </>
                                      ) : (
                                        <>
                                          <Volume2 size={11.5} /> Ascultă
                                        </>
                                      )}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => void copyReply(m.id, m.text)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#e2ecf7] bg-[#f8fbff] px-2 py-1 text-[11px] font-bold text-slate-600 hover:border-[#0284c7] hover:text-[#081c3b] transition cursor-pointer"
                                  >
                                    {copiedId === m.id ? (
                                      <>
                                        <Check size={11.5} className="text-emerald-600" /> Copiat
                                      </>
                                    ) : (
                                      <>
                                        <Copy size={11.5} /> Copiază
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            )}

                            {m.role === "user" ? (
                              <p className="m-0 text-[14.5px] font-semibold leading-relaxed break-words">
                                {m.text}
                              </p>
                            ) : (
                              <SafeFormattedText text={m.text} />
                            )}

                            {m.toolsUsed && m.toolsUsed.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#edf3fa]">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mr-1">
                                  Surse live:
                                </span>
                                {m.toolsUsed.map((t, idx) => (
                                  <span
                                    key={`${t}-${idx}`}
                                    className="inline-flex items-center gap-1 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0f2950]"
                                  >
                                    <Wrench size={10} className="text-[#0284c7]" />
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

                          {m.role === "assistant" &&
                            m.pendingActions &&
                            m.pendingActions.length > 0 && (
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
                      <div className="rounded-2xl border border-[#cce3f9] bg-[#f5faff] p-4 space-y-2.5 max-w-[85%]">
                        <div className="flex items-center gap-2.5 text-[12.5px] font-bold text-[#0f2950]">
                          <Loader2 size={15} className="animate-spin text-[#0284c7]" />
                          <span>Analizez cererea și interoghez uneltele autorizate…</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#dcebfa]">
                          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#081c3b] via-[#0284c7] to-[#38bdf8] animate-pulse" />
                        </div>
                      </div>
                    )}

                    {!sending && suggestions.length > 0 && (
                      <div className="pt-1 space-y-2">
                        <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                          Continuă conversația
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {suggestions.slice(0, 4).map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => void askQuestion(s)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer text-left"
                            >
                              <Sparkles size={12} className="shrink-0 text-[#0284c7]" />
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
                    className="mx-auto max-w-[840px] rounded-xl border border-[#f3c5bf] bg-[#fff4f2] px-4 py-3 text-[12.5px] font-semibold text-[#a93c34]"
                  >
                    {errorMsg}
                  </div>
                )}
              </>
            )}
          </div>

          {/* ═══ FLOATING BOTTOM SPOTLIGHT COMPOSER ═══ */}
          <div className="shrink-0 border-t border-[#e5eef8] bg-white/95 backdrop-blur-md px-3 py-3 sm:px-7 sm:py-4">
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
              className="relative mx-auto max-w-[840px]"
            >
              {/* Slash command popover above composer */}
              <AnimatePresence>
                {isSlashMode && matchingSlash.length > 0 && (
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: 6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute inset-x-0 bottom-[calc(100%+10px)] z-30 grid grid-cols-1 sm:grid-cols-2 gap-1.5 rounded-2xl border border-[#cce3f9] bg-white p-2.5 shadow-[0_22px_50px_-16px_rgba(8,28,59,0.28)]"
                  >
                    {matchingSlash.slice(0, 6).map((sc) => (
                      <button
                        key={sc.cmd}
                        type="button"
                        onClick={() => void askQuestion(sc.prompt)}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left hover:bg-[#eef6ff] transition cursor-pointer bg-transparent border-none"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-[12.5px] font-extrabold text-[#0284c7]">
                            {sc.cmd}
                          </span>
                          <span className="ml-2 text-[12.5px] font-semibold text-[#081c3b]">
                            {sc.label}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 shrink-0">
                          {sc.category}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Floating Input Pill */}
              <div className="flex items-center gap-2 rounded-2xl border border-[#cce3f9] bg-[#f8fbff] p-1.5 pl-3.5 sm:pl-4 shadow-[0_10px_28px_-18px_rgba(8,28,59,0.22)] focus-within:border-[#0284c7] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#0284c7]/10 transition-all">
                <Sparkles
                  size={17}
                  className={`shrink-0 text-[#0284c7] ${sending ? "animate-spin" : ""}`}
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
                        ? "Filtrează secțiunile (ex: hartă, camere, prețuri)…"
                        : "Întreabă Copilot AI sau tastează / pentru comenzi rapide…"
                  }
                  className="min-w-0 flex-1 bg-transparent border-none py-2 text-[14px] sm:text-[14.5px] font-medium text-[#081c3b] outline-none placeholder:text-slate-400"
                />

                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleVoice}
                    title={listening ? "Oprește dictarea" : "Dictare vocală (RO)"}
                    aria-label={listening ? "Oprește dictarea vocală" : "Pornește dictarea vocală"}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
                      listening
                        ? "border-[#f3c5bf] bg-[#d9534f] text-white motion-safe:animate-pulse"
                        : "border-[#dce7f4] bg-white text-[#133466] hover:border-[#0284c7] hover:text-[#0284c7]"
                    }`}
                  >
                    {listening ? <MicOff size={15} /> : <Mic size={15} />}
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Execută"
                  disabled={sending || (!trimmedInput && mode !== "navigate")}
                  className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#081c3b] via-[#133466] to-[#0284c7] px-4 text-[13px] font-bold text-white border-none shadow-[0_8px_20px_-8px_rgba(2,132,199,0.65)] hover:brightness-110 transition cursor-pointer disabled:opacity-40"
                >
                  {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  <span className="hidden sm:inline">Execută</span>
                </button>
              </div>

              {/* Discrete keyboard hints */}
              <div className="mt-2 hidden sm:flex items-center justify-between text-[10.5px] font-semibold text-slate-400 px-1">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <kbd className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-slate-600">
                      <CornerDownLeft size={9} />
                    </kbd>
                    Execută
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-slate-600">
                      /
                    </kbd>
                    Comenzi
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-slate-600">
                      Esc
                    </kbd>
                    Închide
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-slate-600">
                      <Command size={9} className="mr-0.5" />K
                    </kbd>
                    Comută
                  </span>
                </div>
                <span className="text-slate-400">Date live RBAC · Confirmare umană activă</span>
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
