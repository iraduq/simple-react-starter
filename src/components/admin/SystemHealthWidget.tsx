import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Database,
  BookOpen,
  Radio,
  Sparkles,
  CreditCard,
  Send,
  ShieldCheck,
  RefreshCw,
  Clock,
  Server,
  CheckCircle2,
  Cpu,
  Lock,
  Globe,
} from "lucide-react";
import { get, errMsg } from "../../lib/admin";
import { Card } from "./ui";

interface HealthServiceItem {
  key: string;
  name: string;
  status: "healthy" | "degraded" | "unhealthy" | string;
  detail: string;
  latency_ms?: number | null;
}

interface DetailedHealthResponse {
  status: "healthy" | "degraded" | "unhealthy" | string;
  uptime_seconds: number;
  environment: string;
  checked_at: string;
  services: HealthServiceItem[];
}

function fmtUptime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h >= 24) {
    const d = Math.floor(h / 24);
    return `${d}z ${h % 24}h ${m}m`;
  }
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function fmtCheckedTime(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString("ro-RO", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

const SERVICE_META: Record<
  string,
  { icon: typeof Activity; category: string; description: string; iconCls: string }
> = {
  database: {
    icon: Database,
    category: "Date",
    iconCls: "bg-indigo-50 border-indigo-200/80 text-indigo-600",
    description:
      "Stochează rezervările, camerele, unitățile fizice, utilizatorii, snapshot-urile zilnice de ocupare și jurnalele de audit cu verificări de latență în timp real.",
  },
  rag_kb: {
    icon: BookOpen,
    category: "Cunoștințe AI (RAG)",
    iconCls: "bg-violet-50 border-violet-200/80 text-violet-600",
    description:
      "Index hibrid BM25 + fuzzy + sinonime încărcat automat din fișiere Markdown modulare, izolat strict pe 3 niveluri de acces (public, guest și admin).",
  },
  websockets: {
    icon: Radio,
    category: "Sincronizare Live",
    iconCls: "bg-emerald-50 border-emerald-200/80 text-emerald-600",
    description:
      "Canal bidirecțional /ws/live care actualizează instant panoul Admin, KDS Bucătărie, Housekeeping, Smart Lock și pagina de urmărire a comenzii fără refresh.",
  },
  gemini_ai: {
    icon: Sparkles,
    category: "Inteligență Artificială",
    iconCls: "bg-sky-50 border-sky-200/80 text-sky-600",
    description:
      "Alimentează concierge-ul multilingv Esy (cu 15+ tool-uri live), Asistentul Executiv SQL/Telegram, analiza de sentiment pe recenzii și AI Quality Audit.",
  },
  stripe: {
    icon: CreditCard,
    category: "Procesare Plăți",
    iconCls: "bg-blue-50 border-blue-200/80 text-blue-600",
    description:
      "Procesează plățile securizate 3D Secure pentru rezervări de camere, comenzi Room Service și închiderea notei de cameră (Folio), cu confirmare prin webhook.",
  },
  telegram: {
    icon: Send,
    category: "Operațiuni Mobile",
    iconCls: "bg-cyan-50 border-cyan-200/80 text-cyan-600",
    description:
      "Botul executiv al proprietarului pentru interogări vocale/text în baza de date, acțiuni agentice live, alerte de erori 500 și briefing-ul automat de dimineață.",
  },
  email_security: {
    icon: ShieldCheck,
    category: "Comunicare",
    iconCls: "bg-orange-50 border-orange-200/80 text-orange-600",
    description:
      "Trimite confirmări de rezervare, coduri PIN Smart Lock, campanii newsletter cu dezabonare 1-click și protejează global toate cele 28 de routere prin SlowAPI Rate Limiter.",
  },
};

export default function SystemHealthWidget() {
  const [data, setData] = useState<DetailedHealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHealth = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await get<DetailedHealthResponse>("/health/detailed");
      setData(res);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHealth();
  }, [loadHealth]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => {
      void loadHealth(true);
    }, 15000);
    return () => window.clearInterval(id);
  }, [autoRefresh, loadHealth]);

  const services = data?.services || [];
  const healthyCount = services.filter((s) => s.status === "healthy").length;
  const dbService = services.find((s) => s.key === "database");
  const dbLatency = dbService?.latency_ms != null ? `${dbService.latency_ms} ms` : "—";

  const isHealthy = data?.status === "healthy";
  const isDegraded = data?.status === "degraded";

  const statusBar = isHealthy
    ? "from-emerald-500 via-teal-500 to-sky-500"
    : isDegraded
      ? "from-amber-500 to-orange-500"
      : "from-rose-500 to-pink-500";

  const statusIconCls = isHealthy
    ? "bg-emerald-50 border-emerald-200/80 text-emerald-600"
    : isDegraded
      ? "bg-orange-50 border-orange-200/80 text-orange-600"
      : "bg-rose-50 border-rose-200/80 text-rose-600";

  const statusBadgeCls = isHealthy
    ? "bg-emerald-50 border-emerald-200/80 text-emerald-700"
    : isDegraded
      ? "bg-orange-50 border-orange-200/80 text-orange-700"
      : "bg-rose-50 border-rose-200/80 text-rose-700";

  const overallDot = isHealthy
    ? "bg-emerald-500"
    : isDegraded
      ? "bg-orange-500"
      : "bg-rose-500";

  const overallLabel = isHealthy
    ? "Toate sistemele funcționează optim"
    : isDegraded
      ? "Anumite servicii necesită atenție"
      : data
        ? "Defecțiune critică detectată"
        : "Se verifică starea infrastructurii...";

  return (
    <div className="space-y-6">
      {/* 1. Clean White Status Header Card */}
      <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
        <div className={`h-1 w-full bg-gradient-to-r ${statusBar}`} />
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6">
          <div className="flex items-center gap-3.5">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${statusIconCls}`}>
              <Activity size={22} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[19px] font-extrabold text-slate-900 leading-tight">
                  {overallLabel}
                </h3>
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold ${statusBadgeCls}`}>
                  <span className={`h-2 w-2 rounded-full ${overallDot} animate-pulse`} />
                  {isHealthy ? "LIVE OK" : data?.status ? data.status.toUpperCase() : "VERIFICARE"}
                </span>
              </div>
              <p className="text-[12.5px] text-slate-500 mt-0.5">
                Monitorizare în timp real pentru baza de date, motorul AI RAG, plăți, WebSocket și automatizările Hotel Radu.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRefresh((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[12px] font-bold transition cursor-pointer ${
                autoRefresh
                  ? "border-emerald-200/80 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              <Clock size={13.5} />
              Auto-sync 15s: {autoRefresh ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() => void loadHealth()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d2c5c] px-4 py-2 text-[12px] font-bold text-white shadow-xs transition hover:bg-[#133b78] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw size={13.5} className={loading ? "animate-spin text-sky-300" : "text-sky-300"} />
              Verifică acum
            </button>
          </div>
        </div>
      </Card>

      {/* 2. 4 Separate KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
          <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Servicii Operaționale
              </span>
              <div className="mt-1.5 !font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold text-emerald-700 leading-none tabular-nums">
                {healthyCount}{" "}
                <span className="text-[15px] font-bold text-slate-400">/ {services.length || 7}</span>
              </div>
              <div className="text-[12px] text-slate-500 mt-1.5">Toate modulele critice monitorizate</div>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={18} />
            </span>
          </div>
        </Card>

        <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-indigo-500 to-blue-500" />
          <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Latență Bază de Date
              </span>
              <div className="mt-1.5 !font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold text-indigo-700 leading-none tabular-nums">
                {dbLatency}
              </div>
              <div className="text-[12px] text-slate-500 mt-1.5">Interogare live SELECT 1</div>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
              <Database size={18} />
            </span>
          </div>
        </Card>

        <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-sky-500 to-cyan-500" />
          <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Mediu &amp; Uptime
              </span>
              <div className="mt-1.5 !font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold text-sky-700 leading-none tabular-nums">
                {data ? fmtUptime(data.uptime_seconds) : "—"}
              </div>
              <div className="text-[12px] text-slate-500 mt-1.5">
                Mediu activ: <strong className="text-slate-800">{data?.environment || "—"}</strong>
              </div>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50 text-sky-600">
              <Server size={18} />
            </span>
          </div>
        </Card>

        <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-[#0d2c5c] to-blue-600" />
          <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Ultima Verificare
              </span>
              <div className="mt-1.5 !font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold text-[#0d2c5c] leading-none tabular-nums">
                {fmtCheckedTime(data?.checked_at)}
              </div>
              <div className="text-[12px] text-slate-500 mt-1.5">Endpoint /health/detailed</div>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/90 bg-slate-100 text-[#0d2c5c]">
              <Clock size={18} />
            </span>
          </div>
        </Card>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-[13px] font-semibold text-rose-700">
          Nu am putut interoga <code className="font-mono">/health/detailed</code>: {error}
        </div>
      )}

      {/* 3. Detailed Service Cards Grid */}
      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-4 ${loading && !data ? "opacity-60" : ""}`}>
        {services.map((svc) => {
          const meta = SERVICE_META[svc.key] || {
            icon: Activity,
            category: "Serviciu Sistem",
            iconCls: "bg-slate-100 border-slate-200 text-slate-700",
            description: "Componentă internă monitorizată automat de backend-ul Hotel Radu.",
          };
          const Icon = meta.icon;
          const isOk = svc.status === "healthy";
          const isWarn = svc.status === "degraded";

          const dotCls = isOk ? "bg-emerald-500" : isWarn ? "bg-orange-500" : "bg-rose-500";
          const badgeCls = isOk
            ? "text-emerald-700 bg-emerald-50 border-emerald-200/80"
            : isWarn
              ? "text-orange-700 bg-orange-50 border-orange-200/80"
              : "text-rose-700 bg-rose-50 border-rose-200/80";
          const barCls = isOk
            ? "bg-gradient-to-r from-emerald-500 to-teal-500 w-full"
            : isWarn
              ? "bg-gradient-to-r from-amber-500 to-orange-500 w-3/4"
              : "bg-gradient-to-r from-rose-500 to-pink-500 w-1/4";

          return (
            <Card
              key={svc.key}
              className="p-5 border-slate-200/80 bg-white flex flex-col justify-between gap-3.5 shadow-xs hover:border-slate-300 hover:shadow-[0_12px_28px_rgba(13,44,92,0.07)] transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${meta.iconCls}`}>
                    <Icon size={19} />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      {meta.category}
                    </span>
                    <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-extrabold text-slate-900 leading-snug">
                      {svc.name}
                    </h4>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold shrink-0 ${badgeCls}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${dotCls}`} />
                  {isOk ? "Operațional" : isWarn ? "Atenție" : "Eroare"}
                </span>
              </div>

              <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 px-3.5 py-2 text-[12.5px] font-semibold text-slate-800">
                {svc.detail}
              </div>

              <p className="text-[12.5px] leading-relaxed text-slate-500">
                {meta.description}
              </p>

              <div className="pt-1">
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${barCls}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* 4. Architecture & Active Automations Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 border-slate-200/80 bg-white space-y-3 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
              <Lock size={16} />
            </span>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14.5px] font-extrabold text-slate-900">
              Securitate &amp; Protecție API
            </h4>
          </div>
          <p className="text-[12.5px] leading-relaxed text-slate-600">
            Protecție globală <strong className="text-slate-900">SlowAPI Rate Limiter</strong> pe toate cele 28 de routere, matrice RBAC strictă pe 6 roluri, sesiuni JWT revocabile, firewall IP și Content-Security-Policy activă pe Netlify.
          </p>
        </Card>

        <Card className="p-5 border-slate-200/80 bg-white space-y-3 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-orange-200/80 bg-orange-50 text-orange-600">
              <Cpu size={16} />
            </span>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14.5px] font-extrabold text-slate-900">
              Job-uri Automate (Scheduler)
            </h4>
          </div>
          <p className="text-[12.5px] leading-relaxed text-slate-600">
            Briefing zilnic Telegram la <strong className="text-slate-900">08:00 (Europe/Bucharest)</strong> cu meteo și KPI-uri, recalculare nocturnă <strong className="text-slate-900">OccupancySnapshot</strong> pe 90 de zile și curățare automată sesiuni expirate la 30 minute.
          </p>
        </Card>

        <Card className="p-5 border-slate-200/80 bg-white space-y-3 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50 text-sky-600">
              <Globe size={16} />
            </span>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14.5px] font-extrabold text-slate-900">
              Integrări Externe &amp; Fallback
            </h4>
          </div>
          <p className="text-[12.5px] leading-relaxed text-slate-600">
            <strong className="text-slate-900">Nager.Date API</strong> pentru sărbătorile legale RO (+ algoritm Meeus Paște/Rusalii), <strong className="text-slate-900">Open-Meteo</strong> Eforie Nord, Stripe 3DS Checkout, Google OAuth 2.0 și Telegram Webhook.
          </p>
        </Card>
      </div>
    </div>
  );
}
