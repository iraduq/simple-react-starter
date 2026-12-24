import { useCallback, useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  AlertTriangle,
  Download,
  Database,
  Send,
  Sparkles,
  Clock,
  Globe,
  User,
  Bot,
  Cpu,
  Save,
  RotateCcw,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  DoorOpen,
  CheckCircle2,
  Trophy,
  Crown,
  Zap,
  Wand2,
  Sun,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { useToast } from "../Toast";
import { get, post, put, fetchBlob, dateTimeFmt, errMsg } from "../../lib/admin";
import { createVoicePlayer, type VoicePlayer } from "../../lib/voicePlayer";
import { sanitizeRichText } from "../../lib/sanitizeHtml";
import AiVoiceWave from "../AiVoiceWave";
import AiQualityAuditPanel from "./AiQualityAuditPanel";
import ChatInsightsPanel from "./ChatInsightsPanel";
import { Card, EmptyState, Field, SectionHeader, TableSkeleton, inputCls } from "./ui";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";

interface ConversationSummary {
  session_id: string;
  turns: number;
  created_at: string;
  updated_at: string;
  last_message?: string | null;
}

interface MessageDetail {
  id: number;
  role: "user" | "model" | string;
  text: string;
  intent?: string | null;
  language?: string | null;
  sentiment?: string | null;
  latency_ms?: number | null;
  created_at: string;
}

interface EscalationItem {
  message_id: number;
  session_id: string;
  intent?: string | null;
  sentiment?: string | null;
  reply: string;
  created_at: string;
  kb_miss?: boolean | null;
}

interface ConciergeConfig {
  custom_rules: string;
  house_rules: string;
  breakfast_and_dining_info: string;
  local_area_tips: string;
}

interface ConciergeStats {
  rooms_count: number;
  units_count: number;
  places_count: number;
  menu_items_count: number;
  facilities_count: number;
  coupons_count: number;
  knowledge_docs_count: number;
  tools_count: number;
}

interface UnitChoice {
  unit_number: string;
  room_title: string;
  base_price: number;
}

interface SimResult {
  reply: string;
  intent: string;
  language: string;
  tools_used: string[];
  retrieved_docs: string[];
  latency_ms: number;
  cta?: { label: string; url: string } | null;
}

interface ExecutiveSummary {
  today_date: string;
  most_expensive_booking?: {
    booking_code: string;
    guest_name: string;
    guest_email: string;
    guest_phone?: string;
    room_title: string;
    unit_number: string;
    total_price_ron: number;
    nights: number;
    check_in: string | null;
    check_out: string | null;
  } | null;
  top_room_type?: {
    room_title: string;
    total_revenue_ron: number;
    bookings_count: number;
    total_nights: number;
  } | null;
  top_unit?: {
    unit_number: string;
    room_title: string;
    total_revenue_ron: number;
    bookings_count: number;
  } | null;
  top_vip_guest?: {
    guest_name: string;
    guest_email: string;
    bookings_count: number;
    total_spent_ron: number;
    favorite_room: string;
  } | null;
  revenue_accommodation_total_ron: number;
  revenue_room_service_total_ron: number;
  room_service_orders_count: number;
  total_combined_revenue_ron: number;
  occupancy: {
    occupied: number;
    vacant: number;
    total: number;
  };
  telegram_configured: boolean;
}

interface DbTurn {
  id: string;
  question: string;
  responseHtml: string;
  plainSummary: string;
  intent: string;
  bookingCode?: string | null;
  telegramSent?: boolean;
}

const SIMULATOR_PRESETS = [
  "Ce paste și fructe de mare aveți la restaurant și cât costă?",
  "Ce pot face și ce nu am voie în cameră? Care este parola Wi-Fi?",
  "Trimite-mi în camera 201 un Aperol Spritz și un Tiramisu pe nota camerei.",
  "Avem nevoie de încă 2 prosoape mari în camera 201.",
  "Ce oferte, cupoane de reducere și atracții turistice aveți în zonă?",
];

const QUICK_DB_QUESTIONS = [
  "Care a fost cea mai scumpă cameră care s-a închiriat, cât mi-a adus și cine a făcut rezervarea?",
  "Care tip de cameră mi-a adus cei mai mulți bani în total și câte rezervări are?",
  "Cine este clientul care a cheltuit cei mai mulți bani la hotel (Top VIP)?",
  "Ce camere sunt libere în acest moment și ce camere sunt ocupate?",
  "Cine sosește azi la check-in și cine eliberează camera?",
  "Ce încasări și ce comenzi avem la Room Service?",
  "Avem vreo problemă sau tichet de mentenanță nerezolvat?",
];

const AGENTIC_ACTION_PRESETS = [
  "Marchează camera 201 ca igienizată și curată",
  "Creează un cupon de 15% reducere cu codul VARA15",
  "Schimbă ultima comandă de room service în livrată",
  "Trimite pe e-mail codul PIN și confirmarea către oaspetele din camera 301",
  "Generează un cod PIN nou pentru camera 301",
  "Marchează tichetul de mentenanță din camera 201 ca rezolvat",
];

export default function ConversationsTab() {
  const { toast } = useToast();
  const [subTab, setSubTab] = useState<"ask_db" | "ai_concierge" | "quality_audit" | "insights" | "conversations" | "escalations">("ask_db");

  // Natural Language DB Query & Executive AI state
  const [dbSessionId, setDbSessionId] = useState<string>(() => `admin-web-${Date.now()}`);
  const [dbQuestion, setDbQuestion] = useState("");
  const [quickDeckTab, setQuickDeckTab] = useState<"analytics" | "actions">("analytics");
  const [dbTurns, setDbTurns] = useState<DbTurn[]>([]);
  const [askingDb, setAskingDb] = useState(false);
  const [execSummary, setExecSummary] = useState<ExecutiveSummary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [sendToTelegram, setSendToTelegram] = useState(false);
  const [dbVoiceEnabled, setDbVoiceEnabled] = useState(true);
  const [dbSpeaking, setDbSpeaking] = useState(false);
  const [dbListening, setDbListening] = useState(false);
  const dbVoiceRef = useRef(true);
  const dbVoicePlayerRef = useRef<VoicePlayer | null>(null);
  const dbRecRef = useRef<any>(null);

  // Smart Concierge Config & Simulator state
  const [conciergeCfg, setConciergeCfg] = useState<ConciergeConfig>({
    custom_rules: "",
    house_rules: "",
    breakfast_and_dining_info: "",
    local_area_tips: "",
  });
  const [conciergeDefaults, setConciergeDefaults] = useState<ConciergeConfig | null>(null);
  const [conciergeStats, setConciergeStats] = useState<ConciergeStats | null>(null);
  const [conciergeUnits, setConciergeUnits] = useState<UnitChoice[]>([]);
  const [loadingCfg, setLoadingCfg] = useState(false);
  const [savingCfg, setSavingCfg] = useState(false);

  const [simRoom, setSimRoom] = useState<string>("201");
  const [simInput, setSimInput] = useState<string>(SIMULATOR_PRESETS[0]);
  const [simLoading, setSimLoading] = useState(false);
  const [simResult, setSimResult] = useState<SimResult | null>(null);
  const [simListening, setSimListening] = useState(false);
  const [simVoiceEnabled, setSimVoiceEnabled] = useState(true);
  const [simSpeaking, setSimSpeaking] = useState(false);
  const simVoiceRef = useRef(true);
  const simVoicePlayerRef = useRef<VoicePlayer | null>(null);
  const simRecRef = useRef<any>(null);

  // Conversations & Escalations state
  const [sessions, setSessions] = useState<ConversationSummary[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageDetail[]>([]);
  const [escalations, setEscalations] = useState<EscalationItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [exporting, setExporting] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoadingList(true);
    try {
      const [convData, escData] = await Promise.all([
        get<ConversationSummary[]>("/api/chat/admin/conversations?limit=50").catch(() => []),
        get<EscalationItem[]>("/api/chat/admin/escalations?limit=50").catch(() => []),
      ]);
      const convArr = Array.isArray(convData) ? convData : [];
      setSessions(convArr);
      setEscalations(Array.isArray(escData) ? escData : []);
      if (convArr.length > 0 && !selectedSessionId) {
        setSelectedSessionId(convArr[0].session_id);
      }
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setLoadingList(false);
    }
  }, [selectedSessionId, toast]);

  const loadConciergeConfig = useCallback(async () => {
    setLoadingCfg(true);
    try {
      const res = await get<{
        config: ConciergeConfig;
        defaults: ConciergeConfig;
        stats: ConciergeStats;
        units: UnitChoice[];
      }>("/api/chat/admin/concierge-config");
      if (res?.config) setConciergeCfg(res.config);
      if (res?.defaults) setConciergeDefaults(res.defaults);
      if (res?.stats) setConciergeStats(res.stats);
      if (Array.isArray(res?.units)) setConciergeUnits(res.units);
    } catch {
      // ignore if backend restarts
    } finally {
      setLoadingCfg(false);
    }
  }, []);

  const loadExecutiveSummary = useCallback(async () => {
    setLoadingSummary(true);
    try {
      const data = await get<ExecutiveSummary>("/api/telegram/executive-summary");
      if (data) setExecSummary(data);
    } catch {
      // ignore transient errors if not configured
    } finally {
      setLoadingSummary(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
    void loadConciergeConfig();
    void loadExecutiveSummary();
  }, [loadOverview, loadConciergeConfig, loadExecutiveSummary]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => {
      void loadOverview();
      void loadConciergeConfig();
      void loadExecutiveSummary();
    },
  });

  const handleSaveConciergeConfig = async () => {
    setSavingCfg(true);
    try {
      const res = await put<{ config: ConciergeConfig; stats: ConciergeStats }>(
        "/api/chat/admin/concierge-config",
        conciergeCfg,
      );
      if (res?.config) setConciergeCfg(res.config);
      if (res?.stats) setConciergeStats(res.stats);
      toast("Regulile și contextul AI Concierge au fost salvate live!", "success");
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSavingCfg(false);
    }
  };

  const handleResetConciergeDefaults = () => {
    if (!conciergeDefaults) return;
    setConciergeCfg(conciergeDefaults);
    toast("Câmpurile au fost completate cu șablonul implicit. Apasă Salvează pentru a aplica.", "info");
  };

  useEffect(() => {
    simVoicePlayerRef.current = createVoicePlayer(setSimSpeaking);
    return () => {
      simVoicePlayerRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    simVoiceRef.current = simVoiceEnabled;
    if (!simVoiceEnabled) {
      simVoicePlayerRef.current?.stop();
    }
  }, [simVoiceEnabled]);

  const handleRunSimulator = async (qOverride?: string) => {
    const q = (qOverride ?? simInput).trim();
    if (!q || simLoading) return;
    if (qOverride) setSimInput(qOverride);
    simVoicePlayerRef.current?.stop();
    setSimLoading(true);
    try {
      const res = await post<any>("/api/chat/", {
        message: q,
        history: [],
        session_id: `admin-sim-${simRoom || "public"}`,
        context: { room_number: simRoom },
      });
      const finalReply = res.reply || "Fără răspuns.";
      const replyLang = res.language || "ro";
      setSimResult({
        reply: finalReply,
        intent: res.intent || "other",
        language: replyLang,
        tools_used: res.meta?.tools_used || [],
        retrieved_docs: res.meta?.retrieved_docs || [],
        latency_ms: res.meta?.latency_ms || 0,
        cta: res.cta || null,
      });
      if (simVoiceRef.current && res.reply) {
        void simVoicePlayerRef.current?.speak(finalReply, replyLang);
      }
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSimLoading(false);
    }
  };

  const speakSimulatorReply = (text: string, lang: string = "ro") => {
    if (!text) return;
    if (simSpeaking) {
      simVoicePlayerRef.current?.stop();
      return;
    }
    void simVoicePlayerRef.current?.speak(text, lang);
  };

  useEffect(() => {
    dbVoicePlayerRef.current = createVoicePlayer(setDbSpeaking);
    return () => {
      dbVoicePlayerRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    dbVoiceRef.current = dbVoiceEnabled;
    if (!dbVoiceEnabled) {
      dbVoicePlayerRef.current?.stop();
    }
  }, [dbVoiceEnabled]);

  const startSpeechDictation = ({
    isListening,
    recRef,
    onStopVoice,
    onListeningChange,
    onTextUpdate,
    onSubmitFinal,
  }: {
    isListening: boolean;
    recRef: { current: any };
    onStopVoice: () => void;
    onListeningChange: (v: boolean) => void;
    onTextUpdate: (txt: string) => void;
    onSubmitFinal: (txt: string) => void;
  }) => {
    if (typeof window === "undefined") return;
    onStopVoice();
    if (isListening && recRef.current) {
      recRef.current.stop();
      onListeningChange(false);
      return;
    }
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      toast("Browserul tău nu suportă recunoașterea vocală nativă (folosește Chrome/Edge).", "error");
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = "ro-RO";
      rec.interimResults = true;
      let finalTxt = "";
      rec.onstart = () => onListeningChange(true);
      rec.onresult = (ev: any) => {
        let interim = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const t = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) finalTxt += t + " ";
          else interim += t;
        }
        onTextUpdate((finalTxt + interim).trim());
      };
      rec.onerror = () => onListeningChange(false);
      rec.onend = () => {
        onListeningChange(false);
        if (finalTxt.trim()) onSubmitFinal(finalTxt.trim());
      };
      recRef.current = rec;
      rec.start();
    } catch {
      onListeningChange(false);
    }
  };

  const toggleSimVoice = () => {
    startSpeechDictation({
      isListening: simListening,
      recRef: simRecRef,
      onStopVoice: () => simVoicePlayerRef.current?.stop(),
      onListeningChange: setSimListening,
      onTextUpdate: setSimInput,
      onSubmitFinal: (t) => void handleRunSimulator(t),
    });
  };

  const toggleDbVoice = () => {
    startSpeechDictation({
      isListening: dbListening,
      recRef: dbRecRef,
      onStopVoice: () => dbVoicePlayerRef.current?.stop(),
      onListeningChange: setDbListening,
      onTextUpdate: setDbQuestion,
      onSubmitFinal: (t) => void handleAskDatabase(t),
    });
  };

  useEffect(() => {
    if (!selectedSessionId) {
      setMessages([]);
      return;
    }
    let active = true;
    setLoadingMessages(true);
    get<MessageDetail[]>(`/api/chat/admin/conversations/${encodeURIComponent(selectedSessionId)}`)
      .then((res) => {
        if (active) setMessages(Array.isArray(res) ? res : []);
      })
      .catch(() => {
        if (active) setMessages([]);
      })
      .finally(() => {
        if (active) setLoadingMessages(false);
      });
    return () => {
      active = false;
    };
  }, [selectedSessionId]);

  const handleAskDatabase = async (qOverride?: string) => {
    const q = (qOverride ?? dbQuestion).trim();
    if (!q || askingDb) return;
    if (qOverride) setDbQuestion(qOverride);
    dbVoicePlayerRef.current?.stop();
    setAskingDb(true);
    try {
      const res = await post<{
        response: string;
        plain_summary?: string;
        intent: string;
        booking_code?: string | null;
        telegram_sent?: boolean;
      }>("/api/telegram/ask-db", {
        question: q,
        session_id: dbSessionId,
        send_to_telegram: sendToTelegram,
      });
      const htmlResp = res.response || "Nu a fost returnat niciun răspuns.";
      const plainResp =
        res.plain_summary || htmlResp.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      setDbTurns((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          question: q,
          responseHtml: htmlResp,
          plainSummary: plainResp,
          intent: res.intent || "db_query",
          bookingCode: res.booking_code ?? null,
          telegramSent: Boolean(res.telegram_sent),
        },
      ]);
      setDbQuestion("");
      if (res.intent?.startsWith("action_")) {
        void loadExecutiveSummary();
      }
      if (res.telegram_sent) {
        toast("Raportul a fost trimis și pe Telegram!", "success");
      }
      if (dbVoiceRef.current && plainResp) {
        void dbVoicePlayerRef.current?.speak(plainResp, "ro");
      }
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setAskingDb(false);
    }
  };

  const [sendingBriefing, setSendingBriefing] = useState(false);

  const handleSendMorningBriefing = async () => {
    setSendingBriefing(true);
    try {
      const res = await post<{
        html?: string;
        telegram_sent?: boolean;
        schedule?: { time_label?: string };
      }>("/api/telegram/morning-briefing/send", {});
      const htmlResp = res.html || "Briefing-ul de dimineață a fost generat.";
      const plainResp = htmlResp.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      setDbTurns((prev) => [
        ...prev,
        {
          id: `${Date.now()}-briefing`,
          question: `Briefing Executiv de Dimineață (programat zilnic la ${res.schedule?.time_label || "08:00"})`,
          responseHtml: htmlResp,
          plainSummary: plainResp,
          intent: "morning_briefing",
          bookingCode: null,
          telegramSent: Boolean(res.telegram_sent),
        },
      ]);
      toast(
        res.telegram_sent
          ? "Briefing-ul de dimineață a fost trimis pe Telegram!"
          : "Briefing generat (verifică TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID pentru livrare Telegram).",
        res.telegram_sent ? "success" : "info",
      );
      if (dbVoiceRef.current && plainResp) {
        void dbVoicePlayerRef.current?.speak(plainResp, "ro");
      }
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSendingBriefing(false);
    }
  };

  const handleResetDbChat = async () => {
    dbVoicePlayerRef.current?.stop();
    try {
      await post("/api/telegram/ask-db/reset", { session_id: dbSessionId });
    } catch {
      // ignore
    }
    setDbSessionId(`admin-web-${Date.now()}`);
    setDbTurns([]);
    setDbQuestion("Care a fost cea mai scumpă cameră care s-a închiriat, cât mi-a adus și cine a făcut-o?");
    toast("Conversația executivă a fost resetată.", "info");
  };

  const speakDbReply = (plainText: string) => {
    if (!plainText) return;
    if (dbSpeaking) {
      dbVoicePlayerRef.current?.stop();
      return;
    }
    void dbVoicePlayerRef.current?.speak(plainText, "ro");
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const blob = await fetchBlob("/api/chat/admin/export");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `conversatii-oaspeti-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast("Exportul CSV a fost descărcat!", "success");
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Interogare directă și dialog cu oaspeții"
        title="Asistent pentru baza de date și conversații"
        description="Interoghează live baza de date în limbaj natural, configurează creierul AI Esy, auditează calitatea răspunsurilor și analizează dialogurile oaspeților."
        action={
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0d2c5c] px-4 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-[#133b78] disabled:opacity-50 cursor-pointer"
          >
            <Download size={14} className="text-sky-300" />
            {exporting ? "Se exportă..." : "Exportă conversații CSV"}
          </button>
        }
      />

      {/* ── SELECTOR MODURI (SEGMENTED CONTROL) ── */}
      <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[#dce6f2] bg-[#f4f8fd] p-1.5">
        {(
          [
            { key: "ask_db", label: "Întreabă baza de date", icon: Database, count: null as number | null, alert: false },
            { key: "ai_concierge", label: "Configurare AI", icon: Cpu, count: null, alert: false },
            { key: "quality_audit", label: "Audit calitate AI", icon: ShieldCheck, count: null, alert: false },
            { key: "insights", label: "Statistici și securitate", icon: ShieldCheck, count: null, alert: false },
            { key: "conversations", label: "Conversații oaspeți", icon: MessageSquare, count: sessions.length, alert: false },
            { key: "escalations", label: "Alerte și escaladări", icon: AlertTriangle, count: escalations.length, alert: escalations.length > 0 },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = subTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSubTab(item.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold transition-all border-none cursor-pointer ${
                active
                  ? "bg-[#0f2950] text-white shadow-[0_6px_14px_-8px_rgba(15,41,80,0.55)]"
                  : "bg-transparent text-slate-600 hover:bg-white/90 hover:text-[#133466]"
              }`}
            >
              <Icon
                size={14}
                className={
                  active
                    ? item.alert
                      ? "text-orange-300"
                      : "text-sky-300"
                    : item.alert
                      ? "text-orange-500"
                      : "text-slate-400"
                }
              />
              <span>{item.label}</span>
              {item.count !== null && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : item.alert
                        ? "bg-rose-100 text-rose-700"
                        : "bg-white text-slate-600 border border-slate-200/80"
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── SUB-TAB: AUDIT CALITATE AI & AUTO-ÎNVĂȚARE RAG ── */}
      {subTab === "insights" && <ChatInsightsPanel />}

      {subTab === "quality_audit" && (
        <AiQualityAuditPanel
          onOpenSession={(sid) => {
            setSelectedSessionId(sid);
            setSubTab("conversations");
          }}
          onConfigUpdated={() => void loadConciergeConfig()}
        />
      )}

      {/* ── SUB-TAB: CONFIGURARE & SIMULATOR SMART AI CONCIERGE ── */}
      {subTab === "ai_concierge" && (
        <div className="space-y-6">
          {/* Statistici live creier AI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
              <div className="h-1 w-full bg-gradient-to-r from-indigo-500 to-blue-500" />
              <div className="p-4 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                    Camere
                  </span>
                  <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-indigo-700 mt-1.5 block tabular-nums">
                    {conciergeStats?.rooms_count ?? "—"} tipuri
                  </span>
                  <span className="text-[12px] text-slate-500 mt-0.5 block">
                    {conciergeStats?.units_count ?? "—"} unități fizice active
                  </span>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
                  <DoorOpen size={18} />
                </span>
              </div>
            </Card>

            <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
              <div className="h-1 w-full bg-gradient-to-r from-amber-500 to-orange-500" />
              <div className="p-4 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                    Meniu Restaurant &amp; SPA
                  </span>
                  <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-orange-600 mt-1.5 block tabular-nums">
                    {conciergeStats?.menu_items_count ?? "—"} produse
                  </span>
                  <span className="text-[12px] text-slate-500 mt-0.5 block">
                    Sincronizat live cu KDS
                  </span>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-200/80 bg-orange-50 text-orange-600">
                  <Sparkles size={18} />
                </span>
              </div>
            </Card>

            <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
              <div className="h-1 w-full bg-gradient-to-r from-sky-500 to-cyan-500" />
              <div className="p-4 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                    Locații și Cupoane
                  </span>
                  <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-sky-700 mt-1.5 block tabular-nums">
                    {conciergeStats?.places_count ?? "—"} locuri
                  </span>
                  <span className="text-[12px] text-slate-500 mt-0.5 block">
                    {conciergeStats?.coupons_count ?? "—"} coduri promoționale
                  </span>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50 text-sky-600">
                  <Globe size={18} />
                </span>
              </div>
            </Card>

            <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
              <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
              <div className="p-4 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                    Unelte Gemini Active
                  </span>
                  <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-emerald-700 mt-1.5 block tabular-nums">
                    {conciergeStats?.tools_count ?? 9} funcții
                  </span>
                  <span className="text-[12px] text-slate-500 mt-0.5 block">
                    {conciergeStats?.knowledge_docs_count ?? 15} documente RAG
                  </span>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-600">
                  <Cpu size={18} />
                </span>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Coloana Stângă: Editor Reguli & Context Hotel */}
            <Card className="lg:col-span-6 p-6 border-slate-200/80 shadow-xs space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
                    <Sparkles size={18} />
                  </span>
                  <div>
                    <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900 leading-tight">
                      Reguli Cameră, Program și AI
                    </h3>
                    <p className="text-[12.5px] text-slate-500 mt-0.5">
                      Orice modifici și salvezi aici devine instant adevărul oficial folosit de Esy pentru oaspeții din camere și vizitatorii publici.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Gratuit · Gemini + DB
                </span>
              </div>

              {loadingCfg ? (
                <TableSkeleton rows={4} />
              ) : (
                <div className="space-y-4">
                  <Field label="Reguli în Cameră (Ce are voie și ce NU are voie oaspetele)">
                    <textarea
                      rows={4}
                      value={conciergeCfg.house_rules}
                      onChange={(e) => setConciergeCfg((p) => ({ ...p, house_rules: e.target.value }))}
                      className={`${inputCls} resize-y text-[13px]`}
                      placeholder="Ex: Fumatul interzis în interior, permis pe balcon..."
                    />
                  </Field>

                  <Field label="Program Mese, Mic Dejun, Restaurant, Bar și room service">
                    <textarea
                      rows={4}
                      value={conciergeCfg.breakfast_and_dining_info}
                      onChange={(e) =>
                        setConciergeCfg((p) => ({ ...p, breakfast_and_dining_info: e.target.value }))
                      }
                      className={`${inputCls} resize-y text-[13px]`}
                    />
                  </Field>

                  <Field label="Ce poți vizita în Eforie Nord / Constanța">
                    <textarea
                      rows={3}
                      value={conciergeCfg.local_area_tips}
                      onChange={(e) =>
                        setConciergeCfg((p) => ({ ...p, local_area_tips: e.target.value }))
                      }
                      className={`${inputCls} resize-y text-[13px]`}
                    />
                  </Field>

                  <Field label="Instrucțiuni Suplimentare Personalizate (Parcare, Animale, Smart Lock)">
                    <textarea
                      rows={3}
                      value={conciergeCfg.custom_rules}
                      onChange={(e) => setConciergeCfg((p) => ({ ...p, custom_rules: e.target.value }))}
                      className={`${inputCls} resize-y text-[13px]`}
                    />
                  </Field>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleResetConciergeDefaults}
                      disabled={!conciergeDefaults}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[12px] font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                    >
                      <RotateCcw size={14} className="text-slate-500" /> Resetează la șablon
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSaveConciergeConfig()}
                      disabled={savingCfg}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d2c5c] px-4 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-[#133b78] disabled:opacity-50 cursor-pointer"
                    >
                      <Save size={14} className="text-sky-300" />
                      {savingCfg ? "Se salvează..." : "Salvează în Creierul AI"}
                    </button>
                  </div>
                </div>
              )}
            </Card>

            {/* Coloana Dreaptă: Simulator Interactiv Live */}
            <Card className="lg:col-span-6 relative overflow-hidden border-slate-200/80 shadow-xs">
              <div className="h-1 w-full bg-gradient-to-r from-[#0d2c5c] via-indigo-500 to-sky-500" />
              <div className="p-6 space-y-5">
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
                      <Bot size={20} />
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                    </div>
                    <div>
                      <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900 leading-tight">
                        Simulator Live · Voce &amp; Mod Cameră
                      </h3>
                      <p className="text-[12.5px] text-slate-500 mt-0.5 leading-relaxed">
                        Testează orice întrebare sau comandă de Room Service exact ca un oaspete din cameră.
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Funcții Reale Active
                  </span>
                </div>

                {/* Room Context Keycard Selector */}
                <div className="rounded-xl bg-slate-50/80 border border-slate-200/80 p-3 flex flex-col sm:flex-row sm:items-center gap-3">
                  <span className="text-[12px] font-bold text-slate-700 flex items-center gap-2 shrink-0">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 border border-indigo-200/80 text-indigo-600">
                      <DoorOpen size={14} />
                    </span>
                    Simulează din:
                  </span>
                  <select
                    value={simRoom}
                    onChange={(e) => setSimRoom(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-800 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none cursor-pointer"
                  >
                    <option value="">Vizitator (fără cameră)</option>
                    {conciergeUnits.length > 0 ? (
                      conciergeUnits.map((u) => (
                        <option key={u.unit_number} value={u.unit_number}>
                          Camera {u.unit_number} — {u.room_title} ({u.base_price} RON)
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="101">Camera 101 — Standard Twin Room</option>
                        <option value="201">Camera 201 — Deluxe Double Room</option>
                        <option value="301">Camera 301 — Luxury Suite</option>
                        <option value="401">Camera 401 — Family Room</option>
                      </>
                    )}
                  </select>
                </div>

                {/* AI Prompt Bar */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 shadow-xs transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100">
                    <Wand2 size={16} className="text-indigo-500 shrink-0" />
                    <input
                      value={simInput}
                      onChange={(e) => setSimInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void handleRunSimulator();
                      }}
                      placeholder={simListening ? "Vorbește acum..." : "Întreabă sau comandă în cameră..."}
                      className="w-full bg-transparent text-[13.5px] text-slate-900 placeholder:text-slate-400 outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={toggleSimVoice}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[12px] font-bold transition cursor-pointer ${
                      simListening
                        ? "bg-rose-600 text-white shadow-sm animate-pulse"
                        : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40"
                    }`}
                  >
                    {simListening ? <MicOff size={15} /> : <Mic size={15} className="text-indigo-600" />}
                    {simListening ? "Ascult..." : "Voce"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRunSimulator()}
                    disabled={simLoading || !simInput.trim()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0d2c5c] px-5 py-2.5 text-[12px] font-bold text-white shadow-xs transition hover:bg-[#133b78] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shrink-0"
                  >
                    <Send size={14} className="text-sky-300" /> {simLoading ? "Gândește..." : "Testează"}
                  </button>
                </div>

                {/* Scenarii Rapide */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
                    Scenarii de test rapide
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SIMULATOR_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => void handleRunSimulator(preset)}
                        className="text-left rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-[12px] font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-900 transition-all cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <AiVoiceWave
                  active={simSpeaking || simListening}
                  mode={simListening ? "listening" : "speaking"}
                  theme="light"
                  label={
                    simListening
                      ? "Simulatorul ascultă vocea ta..."
                      : "Concierge AI redă răspunsul vocal..."
                  }
                  onStop={() => {
                    if (simListening) toggleSimVoice();
                    else simVoicePlayerRef.current?.stop();
                  }}
                  compact
                />

                {simLoading && (
                  <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 flex items-center gap-3.5 animate-pulse">
                    <span className="h-9 w-9 rounded-xl bg-indigo-600/15 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
                      <Sparkles size={16} />
                    </span>
                    <div className="space-y-0.5">
                      <div className="text-[13px] font-bold text-slate-900">Esy Concierge AI procesează...</div>
                      <div className="text-[12px] text-slate-500">Verifică baza de cunoștințe RAG, disponibilitatea și instrumentele live.</div>
                    </div>
                  </div>
                )}

                {!simLoading && simResult && (
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/70">
                      <span className="text-[12px] font-bold text-slate-800 flex items-center gap-1.5">
                        <CheckCircle2 size={15} className="text-emerald-600" /> Răspuns Concierge AI
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setSimVoiceEnabled((v) => !v)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                            simVoiceEnabled
                              ? "border-indigo-200/80 bg-indigo-50 text-indigo-700"
                              : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                          }`}
                        >
                          {simVoiceEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
                          {simVoiceEnabled ? "Auto-Voce ON" : "Auto-Voce OFF"}
                        </button>
                        <button
                          type="button"
                          onClick={() => speakSimulatorReply(simResult.reply, simResult.language)}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition cursor-pointer"
                        >
                          {simSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} className="text-indigo-600" />}
                          {simSpeaking ? "Oprește" : "Ascultă"}
                        </button>
                        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 tabular-nums">
                          {simResult.latency_ms} ms
                        </span>
                      </div>
                    </div>

                    <p className="text-[13.5px] leading-relaxed text-slate-800 whitespace-pre-line">
                      {simResult.reply}
                    </p>

                    <div className="pt-3 border-t border-slate-200/70 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 font-semibold text-slate-700">
                        Intent: {simResult.intent}
                      </span>
                      <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 font-semibold text-slate-700">
                        Limbă: {simResult.language.toUpperCase()}
                      </span>
                      {simResult.tools_used.length > 0 ? (
                        simResult.tools_used.map((tl, idx) => (
                          <span
                            key={`${tl}-${idx}`}
                            className="rounded-lg border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700"
                          >
                            Tool: {tl}
                          </span>
                        ))
                      ) : (
                        <span className="rounded-lg border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                          Context direct System Prompt
                        </span>
                      )}
                      {simResult.cta && (
                        <span className="rounded-lg bg-[#0d2c5c] px-2.5 py-0.5 font-bold text-white">
                          CTA: {simResult.cta.label} ({simResult.cta.url})
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ── SUB-TAB 1: ASISTENT EXECUTIV AI (RECONSTRUIT COMPLET) ── */}
      {subTab === "ask_db" && (
        <div className="space-y-5">
          {/* 1. Unified Executive Metrics Bar (crisp white, zero rainbow carnival) */}
          {loadingSummary && !execSummary ? (
            <TableSkeleton rows={2} />
          ) : (
            execSummary && (
              <div className="rounded-2xl border border-[#dce6f2] bg-white overflow-hidden shadow-[0_8px_24px_-20px_rgba(15,41,80,0.2)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#eef3f9]">
                <button
                  type="button"
                  onClick={() =>
                    void handleAskDatabase(
                      "Care a fost cea mai scumpă cameră care s-a închiriat, cât mi-a adus și cine a făcut rezervarea?",
                    )
                  }
                  className="group p-4 sm:p-5 text-left bg-white hover:bg-[#f7fbff] transition-colors border-none cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
                      Cea mai mare rezervare
                    </span>
                    {execSummary.most_expensive_booking ? (
                      <>
                        <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-bold text-[#133466] mt-1.5 block tabular-nums leading-tight">
                          {execSummary.most_expensive_booking.total_price_ron.toLocaleString("ro-RO", {
                            minimumFractionDigits: 2,
                          })}{" "}
                          RON
                        </span>
                        <span className="text-[12px] font-semibold text-slate-700 block truncate mt-1">
                          {execSummary.most_expensive_booking.room_title} · Cam.{" "}
                          {execSummary.most_expensive_booking.unit_number}
                        </span>
                        <span className="text-[11px] text-slate-400 block truncate mt-0.5">
                          {execSummary.most_expensive_booking.guest_name} ({execSummary.most_expensive_booking.booking_code})
                        </span>
                      </>
                    ) : (
                      <span className="text-sm text-slate-400 mt-2 block">Fără rezervări încă</span>
                    )}
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] text-[#0284c7] group-hover:bg-white transition-colors">
                    <Trophy size={16} />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void handleAskDatabase(
                      "Care este clasamentul camerelor după încasări și câte rezervări are fiecare cameră?",
                    )
                  }
                  className="group p-4 sm:p-5 text-left bg-white hover:bg-[#f7fbff] transition-colors border-none cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
                      Top tip de cameră
                    </span>
                    {execSummary.top_room_type ? (
                      <>
                        <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-bold text-[#133466] mt-1.5 block tabular-nums leading-tight">
                          {execSummary.top_room_type.total_revenue_ron.toLocaleString("ro-RO", {
                            minimumFractionDigits: 2,
                          })}{" "}
                          RON
                        </span>
                        <span className="text-[12px] font-semibold text-slate-700 block truncate mt-1">
                          {execSummary.top_room_type.room_title}
                        </span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {execSummary.top_room_type.bookings_count} rezervări ·{" "}
                          {execSummary.top_room_type.total_nights} nopți
                        </span>
                      </>
                    ) : (
                      <span className="text-sm text-slate-400 mt-2 block">Fără date încă</span>
                    )}
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] text-[#0284c7] group-hover:bg-white transition-colors">
                    <DoorOpen size={16} />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void handleAskDatabase(
                      "Cine sunt top clienții VIP care au cheltuit cei mai mulți bani la hotel?",
                    )
                  }
                  className="group p-4 sm:p-5 text-left bg-white hover:bg-[#f7fbff] transition-colors border-none cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
                      Top oaspete VIP
                    </span>
                    {execSummary.top_vip_guest ? (
                      <>
                        <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-bold text-[#133466] mt-1.5 block tabular-nums leading-tight">
                          {execSummary.top_vip_guest.total_spent_ron.toLocaleString("ro-RO", {
                            minimumFractionDigits: 2,
                          })}{" "}
                          RON
                        </span>
                        <span className="text-[12px] font-semibold text-slate-700 block truncate mt-1">
                          {execSummary.top_vip_guest.guest_name}
                        </span>
                        <span className="text-[11px] text-slate-400 block truncate mt-0.5">
                          {execSummary.top_vip_guest.bookings_count} rezervări ·{" "}
                          {execSummary.top_vip_guest.favorite_room}
                        </span>
                      </>
                    ) : (
                      <span className="text-sm text-slate-400 mt-2 block">Fără oaspeți încă</span>
                    )}
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] text-[#0284c7] group-hover:bg-white transition-colors">
                    <Crown size={16} />
                  </span>
                </button>

                <div className="p-4 sm:p-5 bg-white flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
                      Venit total și ocupare
                    </span>
                    <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-bold text-[#0284c7] mt-1.5 block tabular-nums leading-tight">
                      {execSummary.total_combined_revenue_ron.toLocaleString("ro-RO", {
                        minimumFractionDigits: 2,
                      })}{" "}
                      RON
                    </span>
                    <span className="text-[12px] text-slate-600 block mt-1">
                      Ocupare <strong className="text-[#133466]">{execSummary.occupancy.occupied}/{execSummary.occupancy.total}</strong> ·{" "}
                      {execSummary.room_service_orders_count} comenzi
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          execSummary.telegram_configured ? "bg-emerald-500" : "bg-amber-400"
                        }`}
                      />
                      {execSummary.telegram_configured ? "Telegram conectat" : "Telegram neconfigurat"}
                    </span>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] text-[#133466]">
                    <Sparkles size={16} />
                  </span>
                </div>
              </div>
            )
          )}

          {/* 2. Modern 2-Column Executive AI Studio */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left/Main (8 cols): Clean Conversation & Integrated Composer */}
            <div className="xl:col-span-8 rounded-2xl border border-[#dce6f2] bg-white overflow-hidden shadow-[0_10px_28px_-22px_rgba(15,41,80,0.2)] flex flex-col">
              {/* Calm Slim Header */}
              <div className="px-5 py-3.5 border-b border-[#eef3f9] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-sky-300">
                    <Sparkles size={16} />
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] m-0 text-[15.5px] font-bold text-[#133466] leading-tight">
                        Asistent executiv AI
                      </h3>
                      <span className="rounded-md bg-[#f4f8fd] border border-[#dce6f2] px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                        SQL și RAG
                      </span>
                    </div>
                    <p className="m-0 text-[11.5px] text-slate-400 truncate">
                      Memorie conversațională activă · sincronizat cu botul Telegram
                    </p>
                  </div>
                </div>

                {/* Unified calm controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleSendMorningBriefing()}
                    disabled={sendingBriefing}
                    title="Programat automat zilnic la 08:00. Apasă pentru a trimite raportul acum pe Telegram."
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#133466] hover:bg-[#f4f8fd] transition disabled:opacity-50 cursor-pointer"
                  >
                    <Sun size={13} className={`text-amber-500 ${sendingBriefing ? "animate-spin" : ""}`} />
                    <span>{sendingBriefing ? "Generez…" : "Briefing 08:00"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDbVoiceEnabled((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                      dbVoiceEnabled
                        ? "border-[#0284c7]/35 bg-[#eef6ff] text-[#0369a1]"
                        : "border-[#dce6f2] bg-white text-slate-500 hover:text-[#133466]"
                    }`}
                  >
                    {dbVoiceEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
                    <span>{dbVoiceEnabled ? "Auto-voce pornit" : "Auto-voce oprit"}</span>
                  </button>

                  {dbTurns.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleResetDbChat()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-500 hover:bg-[#f4f8fd] hover:text-[#133466] transition cursor-pointer"
                    >
                      <RotateCcw size={12} />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Conversation Canvas */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5 min-h-[380px]">
                {dbTurns.length === 0 && !askingDb ? (
                  <div className="my-auto py-4 space-y-5">
                    <div className="max-w-xl">
                      <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] m-0 text-[20px] font-bold text-[#133466] tracking-tight">
                        Cu ce te pot ajuta astăzi?
                      </h4>
                      <p className="m-0 mt-1.5 text-[13px] text-slate-500 leading-relaxed">
                        Întreabă în limbaj natural despre încasări, camere, oaspeți sau comenzi — poți continua conversația cu întrebări de urmărire precum{" "}
                        <span className="font-semibold text-[#133466]">„Cine a făcut-o?”</span> sau{" "}
                        <span className="font-semibold text-[#133466]">„Ce telefon are?”</span>.
                      </p>
                    </div>

                    {/* Clean 2x2 starter prompt cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {QUICK_DB_QUESTIONS.slice(0, 4).map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void handleAskDatabase(q)}
                          className="group rounded-xl border border-[#e3ecf7] bg-[#f8fbff] hover:bg-white hover:border-[#0284c7]/50 p-3.5 text-left transition-all cursor-pointer flex items-start justify-between gap-2.5"
                        >
                          <span className="text-[12.5px] font-medium text-[#1e3554] group-hover:text-[#0f2950] leading-snug">
                            {q}
                          </span>
                          <ArrowUpRight
                            size={14}
                            className="text-slate-400 group-hover:text-[#0284c7] shrink-0 mt-0.5 transition-colors"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
                    {askingDb && (
                      <div className="rounded-xl border border-[#dce6f2] bg-[#f4f8fd] p-4 flex items-center gap-3 animate-pulse">
                        <span className="h-8 w-8 rounded-lg bg-white border border-[#dce6f2] flex items-center justify-center text-[#0284c7] shrink-0">
                          <Sparkles size={15} />
                        </span>
                        <div>
                          <div className="text-[13px] font-bold text-[#133466]">
                            Asistentul analizează baza de date…
                          </div>
                          <div className="text-[11.5px] text-slate-500">
                            Verifică tabelele live, ghidurile operaționale și pregătește răspunsul.
                          </div>
                        </div>
                      </div>
                    )}

                    {[...dbTurns].reverse().map((turn) => (
                      <div
                        key={turn.id}
                        className="rounded-2xl border border-[#e3ecf7] bg-[#f8fbff]/70 p-4 sm:p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e6eef8]">
                          <div className="text-[13.5px] font-bold text-[#133466] flex items-center gap-2">
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-white border border-[#dce6f2] text-[#0284c7] shrink-0">
                              <User size={13} />
                            </span>
                            <span>{turn.question}</span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {turn.intent?.startsWith("action_") && (
                              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                                Acțiune executată
                              </span>
                            )}
                            {turn.bookingCode && (
                              <span className="inline-flex items-center rounded-full border border-[#dce6f2] bg-white px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#133466]">
                                #{turn.bookingCode}
                              </span>
                            )}
                            {turn.telegramSent && (
                              <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10.5px] font-semibold text-[#0369a1]">
                                Trimis pe Telegram
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => speakDbReply(turn.plainSummary)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#dce6f2] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#133466] hover:border-[#0284c7] hover:text-[#0284c7] transition cursor-pointer"
                            >
                              {dbSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
                              <span>{dbSpeaking ? "Oprește" : "Ascultă"}</span>
                            </button>
                          </div>
                        </div>

                        <div
                          className="text-[13.5px] leading-relaxed text-[#1e3554] whitespace-pre-line space-y-1.5 [&_b]:text-[#0f2950] [&_strong]:text-[#0f2950] [&_code]:bg-white [&_code]:text-[#0369a1] [&_code]:border [&_code]:border-[#dce6f2] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:font-mono [&_code]:text-[12px]"
                          dangerouslySetInnerHTML={{ __html: sanitizeRichText(turn.responseHtml) }}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Voice Waveform (only shown while active) */}
                <AiVoiceWave
                  active={dbSpeaking || dbListening}
                  mode={dbListening ? "listening" : "speaking"}
                  theme="light"
                  label={
                    dbListening
                      ? "Te ascult… rostește întrebarea"
                      : "Asistentul citește analiza…"
                  }
                  onStop={() => {
                    if (dbListening) toggleDbVoice();
                    else dbVoicePlayerRef.current?.stop();
                  }}
                  compact
                />

                {/* Integrated Modern Composer Box */}
                <div className="rounded-2xl border border-[#dce6f2] bg-[#f8fbff] p-2.5 transition focus-within:border-[#0284c7] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#0284c7]/10">
                  <div className="px-2 pt-1 pb-2">
                    <input
                      value={dbQuestion}
                      onChange={(e) => setDbQuestion(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void handleAskDatabase();
                      }}
                      placeholder={
                        dbListening
                          ? "Te ascult… rostește întrebarea"
                          : "Scrie o întrebare sau o comandă operațională (ex: Care camere sunt libere azi?)…"
                      }
                      className="w-full bg-transparent text-[14px] text-[#133466] placeholder:text-slate-400 outline-none border-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e6eef8] px-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={toggleDbVoice}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                          dbListening
                            ? "border-none bg-rose-600 text-white animate-pulse"
                            : "border border-[#dce6f2] bg-white text-slate-600 hover:border-[#0284c7]/60 hover:text-[#133466]"
                        }`}
                      >
                        {dbListening ? <MicOff size={13} /> : <Mic size={13} className="text-[#0284c7]" />}
                        <span>{dbListening ? "Ascult…" : "Voce"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSendToTelegram((v) => !v)}
                        aria-pressed={sendToTelegram}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                          sendToTelegram
                            ? "border-[#0284c7]/45 bg-[#eef6ff] text-[#0369a1]"
                            : "border-[#dce6f2] bg-white text-slate-500 hover:text-[#133466]"
                        }`}
                      >
                        <Send size={12} />
                        <span>{sendToTelegram ? "Trimite și pe Telegram: activ" : "Trimite și pe Telegram"}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleAskDatabase()}
                      disabled={askingDb || !dbQuestion.trim()}
                      className="inline-flex items-center gap-1.5 rounded-xl border-none bg-[#0f2950] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#133466] transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Send size={13} className="text-sky-300" />
                      <span>{askingDb ? "Analizez…" : "Întreabă AI"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar (4 cols): Clean Tabbed Shortcuts Panel */}
            <div className="xl:col-span-4 rounded-2xl border border-[#dce6f2] bg-white overflow-hidden shadow-[0_8px_24px_-20px_rgba(15,41,80,0.18)]">
              <div className="p-2.5 border-b border-[#eef3f9] bg-[#f8fbff]">
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#e3ecf7] bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setQuickDeckTab("analytics")}
                    className={`rounded-lg py-1.5 px-2.5 text-[12px] font-semibold border-none transition cursor-pointer ${
                      quickDeckTab === "analytics"
                        ? "bg-[#0f2950] text-white"
                        : "bg-transparent text-slate-500 hover:text-[#133466]"
                    }`}
                  >
                    Analize rapide
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDeckTab("actions")}
                    className={`rounded-lg py-1.5 px-2.5 text-[12px] font-semibold border-none transition cursor-pointer ${
                      quickDeckTab === "actions"
                        ? "bg-[#0f2950] text-white"
                        : "bg-transparent text-slate-500 hover:text-[#133466]"
                    }`}
                  >
                    Acțiuni directe
                  </button>
                </div>
              </div>

              <div className="px-4 py-2.5 border-b border-[#eef3f9] bg-white">
                <p className="m-0 text-[11.5px] text-slate-400">
                  {quickDeckTab === "analytics"
                    ? "Apasă pe o întrebare pentru a interoga instant baza de date."
                    : "Comenzi operaționale live pentru camere, cupoane, PIN și tichete."}
                </p>
              </div>

              <div className="divide-y divide-[#eef3f9] max-h-[420px] overflow-y-auto">
                {(quickDeckTab === "analytics" ? QUICK_DB_QUESTIONS : AGENTIC_ACTION_PRESETS).map(
                  (prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void handleAskDatabase(prompt)}
                      className="group w-full px-4 py-3 text-left bg-white hover:bg-[#f7fbff] transition-colors border-none cursor-pointer flex items-start justify-between gap-2.5"
                    >
                      <span className="flex items-start gap-2.5 min-w-0">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#f4f8fd] text-[#0284c7]">
                          {quickDeckTab === "actions" ? <Zap size={11} /> : <Database size={11} />}
                        </span>
                        <span className="text-[12.5px] font-medium text-slate-700 group-hover:text-[#133466] leading-snug">
                          {prompt}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={13}
                        className="text-slate-300 group-hover:text-[#0284c7] shrink-0 mt-1 transition-colors"
                      />
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── SUB-TAB 2: INSPECTOR CONVERSAȚII OASPEȚI ── */}
      {subTab === "conversations" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4 border-slate-200/80 shadow-xs overflow-hidden flex flex-col max-h-[680px]">
            <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 flex items-center justify-between">
              <span className="text-[12px] font-bold uppercase tracking-wider text-slate-700">
                Sesiuni Chat ({sessions.length})
              </span>
              <span className="rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                Istoric
              </span>
            </div>
            {loadingList ? (
              <TableSkeleton rows={6} />
            ) : sessions.length === 0 ? (
              <EmptyState title="Nicio conversație" hint="Încă nu există sesiuni de chat înregistrate." />
            ) : (
              <div className="overflow-y-auto divide-y divide-slate-100">
                {sessions.map((s, idx) => {
                  const active = s.session_id === selectedSessionId;
                  return (
                    <button
                      key={s.session_id}
                      type="button"
                      onClick={() => setSelectedSessionId(s.session_id)}
                      className={`w-full p-4 text-left transition-colors cursor-pointer ${
                        active ? "bg-[#0d2c5c] text-white" : "hover:bg-slate-50 text-slate-900"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-bold">
                          Convorbire Oaspete #{sessions.length - idx}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold tabular-nums ${
                            active ? "bg-white/20 text-sky-200" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {s.turns} mesaje
                        </span>
                      </div>
                      <p
                        className={`mt-1.5 text-[12px] line-clamp-2 ${
                          active ? "text-white/80" : "text-slate-500"
                        }`}
                      >
                        {s.last_message || "Fără text previzualizare"}
                      </p>
                      <div
                        className={`mt-2 text-[11px] ${
                          active ? "text-white/60" : "text-slate-400"
                        }`}
                      >
                        {dateTimeFmt(s.updated_at)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="lg:col-span-8 border-slate-200/80 shadow-xs flex flex-col max-h-[680px] overflow-hidden">
            <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-3.5 flex items-center justify-between">
              <span className="text-[13px] font-bold text-slate-900">
                Transcriere Completă Dialog
              </span>
              {selectedSessionId && (
                <span className="rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 tabular-nums">
                  {messages.length} replici
                </span>
              )}
            </div>

            {loadingMessages ? (
              <TableSkeleton rows={6} />
            ) : messages.length === 0 ? (
              <EmptyState
                title="Selectează o conversație"
                hint="Alege o sesiune din lista din stânga pentru a vedea întrebările oaspetelui și răspunsurile oferite."
              />
            ) : (
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/40">
                {messages.map((m) => {
                  const isUser = m.role === "user";
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed shadow-xs ${
                          isUser
                            ? "bg-[#0d2c5c] text-white rounded-br-sm"
                            : "bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm"
                        }`}
                      >
                        <div className="mb-1.5 flex items-center gap-2 text-[11px] font-bold opacity-80">
                          {isUser ? (
                            <>
                              <User size={12} /> Oaspete
                            </>
                          ) : (
                            <>
                              <Bot size={13} className="text-indigo-600" /> Concierge Hotel Radu
                            </>
                          )}
                          <span className="font-normal">• {dateTimeFmt(m.created_at)}</span>
                        </div>
                        <div className="whitespace-pre-line">{m.text}</div>

                        {!isUser && (m.intent || m.language || m.sentiment || m.latency_ms) && (
                          <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold text-slate-500">
                            {m.intent && (
                              <span className="rounded-md border border-indigo-200/70 bg-indigo-50 px-2 py-0.5 text-indigo-700">
                                Subiect: {m.intent}
                              </span>
                            )}
                            {m.language && (
                              <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-600">
                                <Globe size={10} /> {m.language.toUpperCase()}
                              </span>
                            )}
                            {m.sentiment && (
                              <span
                                className={`rounded-md border px-2 py-0.5 ${
                                  m.sentiment === "negative"
                                    ? "border-rose-200 bg-rose-50 text-rose-700"
                                    : m.sentiment === "positive"
                                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                      : "border-slate-200 bg-slate-100 text-slate-600"
                                }`}
                              >
                                Ton: {m.sentiment}
                              </span>
                            )}
                            {m.latency_ms != null && (
                              <span className="inline-flex items-center gap-1 text-slate-400 ml-1 tabular-nums">
                                <Clock size={10} /> {m.latency_ms} ms
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ── SUB-TAB 3: ALERTE & ESCALADĂRI ── */}
      {subTab === "escalations" && (
        <Card className="border-slate-200/80 shadow-xs overflow-hidden">
          {loadingList ? (
            <TableSkeleton rows={5} />
          ) : escalations.length === 0 ? (
            <EmptyState
              title="Nicio alertă sau nemulțumire detectată"
              hint="Toate întrebările oaspeților au primit răspunsuri complete fără escaladare."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {escalations.map((esc) => (
                <div key={esc.message_id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {esc.sentiment === "negative" && (
                        <span className="inline-flex items-center rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                          Sentiment Negativ
                        </span>
                      )}
                      {esc.kb_miss && (
                        <span className="inline-flex items-center rounded-full border border-orange-200/80 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-700">
                          Întrebare Nouă (Lipsă în Ghid)
                        </span>
                      )}
                      {esc.intent && (
                        <span className="inline-flex items-center rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                          {esc.intent}
                        </span>
                      )}
                      <span className="text-[11.5px] text-slate-400">{dateTimeFmt(esc.created_at)}</span>
                    </div>
                    <p className="text-[13.5px] text-slate-800 leading-relaxed">{esc.reply}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSessionId(esc.session_id);
                      setSubTab("conversations");
                    }}
                    className="inline-flex items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2 text-[12px] font-bold text-[#0d2c5c] hover:bg-indigo-100/70 transition cursor-pointer shrink-0"
                  >
                    Vezi Dialogul →
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
