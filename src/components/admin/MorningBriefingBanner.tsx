import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BrushCleaning,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Command,
  HeartHandshake,
  Loader2,
  Send,
  Sparkles,
  Sun,
  UserCheck,
  Wrench,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import type { TabKey } from "./AdminDashboard";

interface NoShowRisk {
  code: string;
  name: string;
  unit: string | null;
  level: "high" | "medium";
  reasons: string[];
}

interface BriefingResponse {
  date: string;
  greeting_name: string;
  role: string;
  role_label: string;
  operations: {
    arrivals: Array<{
      code: string;
      name: string;
      unit: string;
      special_requests: string;
      guests: number;
    }>;
    turnarounds: string[];
    no_show_risk: NoShowRisk[];
    open_recovery: number;
    high_recovery: number;
    overdue_tickets: number;
    tomorrow_arrivals: number;
  };
  stats: {
    total_units: number;
    dirty_units: number;
    maintenance_units: number;
    active_orders: number;
    occupancy_today_pct: number | null;
    revenue_month_ron: number | null;
  };
  telegram_configured: boolean;
  can_send_telegram: boolean;
}

interface MorningBriefingBannerProps {
  allowedTabs: TabKey[];
  onNavigateTab: (tab: TabKey) => void;
  onOpenCopilot: () => void;
}

export default function MorningBriefingBanner({
  allowedTabs,
  onNavigateTab,
  onOpenCopilot,
}: MorningBriefingBannerProps) {
  const { toast } = useToast();
  const [data, setData] = useState<BriefingResponse | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [sendingTg, setSendingTg] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<BriefingResponse>("/staff-copilot/briefing")
      .then((res) => {
        if (
          active &&
          res &&
          res.operations &&
          Array.isArray(res.operations.arrivals) &&
          Array.isArray(res.operations.turnarounds) &&
          Array.isArray(res.operations.no_show_risk) &&
          res.stats
        ) {
          setData(res);
        }
      })
      .catch(() => {
        // Silențios dacă rolul nu are acces sau serverul nu a finalizat deploy-ul
      });
    return () => {
      active = false;
    };
  }, []);

  if (!data) return null;

  const { operations: ops, stats } = data;
  const formattedDate = (() => {
    try {
      return new Date(data.date).toLocaleDateString("ro-RO", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });
    } catch {
      return data.date;
    }
  })();

  const handleSendTelegram = async () => {
    setSendingTg(true);
    try {
      await apiFetch("/api/telegram/morning-briefing/send", { method: "POST" });
      toast("Briefing-ul matinal a fost trimis pe Telegram.", "success");
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setSendingTg(false);
    }
  };

  const urgentCount =
    ops.turnarounds.length +
    ops.no_show_risk.length +
    ops.open_recovery +
    ops.overdue_tickets;

  return (
    <div className="mb-5 overflow-hidden rounded-2xl border border-[#dce6f2] bg-gradient-to-r from-[#f5f9ff] via-white to-[#f2f8ff] shadow-[0_10px_28px_-20px_rgba(15,41,80,0.22)]">
      {/* Compact always-visible bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-xs">
            <Sun size={17} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13.5px] font-extrabold text-[#0f2950] truncate">
                Briefing matinal AI · {data.greeting_name}
              </span>
              <span className="text-[11px] font-semibold capitalize text-slate-400">
                {formattedDate}
              </span>
              {urgentCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10.5px] font-bold text-amber-800">
                  {urgentCount} puncte de atenție
                </span>
              )}
            </div>

            {/* Inline quick KPI strip */}
            <div className="mt-1 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11.5px] font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1">
                <UserCheck size={12} className="text-[#0284c7]" />
                <strong>{ops.arrivals.length}</strong> sosiri azi
              </span>
              <span className="inline-flex items-center gap-1">
                <BrushCleaning size={12} className="text-amber-600" />
                <strong>{stats.dirty_units}</strong> de curățat
              </span>
              {ops.open_recovery > 0 && (
                <button
                  type="button"
                  onClick={() => allowedTabs.includes("recovery") && onNavigateTab("recovery")}
                  className="inline-flex items-center gap-1 bg-transparent border-none p-0 text-[11.5px] font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  <HeartHandshake size={12} />
                  {ops.open_recovery} cazuri recuperare
                </button>
              )}
              {stats.occupancy_today_pct !== null && (
                <span className="hidden md:inline-flex items-center gap-1 text-[#0f2950]">
                  Ocupare azi: <strong>{Math.round(stats.occupancy_today_pct)}%</strong>
                </span>
              )}
              {stats.revenue_month_ron !== null && (
                <span className="hidden xl:inline-flex items-center gap-1 text-[#0f2950]">
                  Încasări lună:{" "}
                  <strong>{Math.round(stats.revenue_month_ron).toLocaleString("ro-RO")} RON</strong>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCopilot}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f2950] px-3 py-1.5 text-[11.5px] font-bold text-white border-none hover:bg-[#133466] transition cursor-pointer shadow-xs"
          >
            <Sparkles size={12} className="text-sky-300" />
            <span>Copilot AI</span>
            <span className="hidden sm:inline-flex items-center rounded bg-white/15 px-1 py-0.5 text-[9.5px] text-sky-200">
              <Command size={9} className="mr-0.5" />K
            </span>
          </button>

          {data.can_send_telegram && data.telegram_configured && (
            <button
              type="button"
              disabled={sendingTg}
              onClick={() => void handleSendTelegram()}
              className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-white px-2.5 py-1.5 text-[11.5px] font-bold text-[#0369a1] hover:bg-sky-50 transition cursor-pointer disabled:opacity-50"
            >
              {sendingTg ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
              <span className="hidden sm:inline">Telegram</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-bold text-[#0f2950] hover:border-sky-300 transition cursor-pointer"
          >
            <span>{expanded ? "Restrânge" : "Detalii"}</span>
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>

      {/* Expanded briefing breakdown */}
      {expanded && (
        <div className="border-t border-[#e5edf6] bg-white/80 px-4 py-4 sm:px-5 grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Column 1: Turn-over & Housekeeping */}
          <div className="rounded-xl border border-[#e5edf6] bg-white p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                Operațiuni azi
              </span>
              {allowedTabs.includes("housekeeping") && (
                <button
                  type="button"
                  onClick={() => onNavigateTab("housekeeping")}
                  className="text-[11px] font-bold text-[#0284c7] bg-transparent border-none p-0 cursor-pointer hover:underline"
                >
                  Housekeeping →
                </button>
              )}
            </div>
            <p className="m-0 text-[12.5px] text-slate-700">
              {ops.turnarounds.length > 0 ? (
                <>
                  <strong>Turn-over urgent</strong> (plecare + sosire azi): camerele{" "}
                  <strong className="text-rose-700">{ops.turnarounds.join(", ")}</strong>.
                </>
              ) : (
                "Nicio cameră cu turn-over dublu astăzi."
              )}
            </p>
            <p className="m-0 text-[12px] text-slate-500">
              Mâine sunt programate <strong>{ops.tomorrow_arrivals}</strong> sosiri ·{" "}
              <strong>{stats.active_orders}</strong> comenzi room service active.
            </p>
          </div>

          {/* Column 2: No-show risk */}
          <div className="rounded-xl border border-[#e5edf6] bg-white p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400 flex items-center gap-1">
                <CalendarClock size={12} className="text-amber-500" />
                Risc de neprezentare ({ops.no_show_risk.length})
              </span>
              {allowedTabs.includes("bookings") && (
                <button
                  type="button"
                  onClick={() => onNavigateTab("bookings")}
                  className="text-[11px] font-bold text-[#0284c7] bg-transparent border-none p-0 cursor-pointer hover:underline"
                >
                  Rezervări →
                </button>
              )}
            </div>
            {ops.no_show_risk.length === 0 ? (
              <p className="m-0 text-[12.5px] text-slate-500">
                Toate sosirile de azi prezintă risc scăzut de neprezentare.
              </p>
            ) : (
              <ul className="m-0 list-none p-0 space-y-1.5">
                {ops.no_show_risk.slice(0, 3).map((r) => (
                  <li key={r.code} className="text-[12px] text-slate-700">
                    <span className="font-bold text-[#0f2950]">
                      Cam. {r.unit || "?"} · {r.name}
                    </span>{" "}
                    <span className="text-slate-500">— {r.reasons.join("; ")}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Column 3: Recovery & Maintenance SLA */}
          <div className="rounded-xl border border-[#e5edf6] bg-white p-3.5 space-y-2">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Alerte calitate &amp; SLA
            </span>
            <div className="space-y-1.5 text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <HeartHandshake size={13} className="text-rose-500" />
                  Cazuri recuperare deschise
                </span>
                <strong className={ops.open_recovery > 0 ? "text-rose-600" : "text-emerald-700"}>
                  {ops.open_recovery}
                  {ops.high_recovery > 0 ? ` (${ops.high_recovery} urgente)` : ""}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <Wrench size={13} className="text-amber-600" />
                  Tichete peste SLA
                </span>
                <strong className={ops.overdue_tickets > 0 ? "text-amber-700" : "text-emerald-700"}>
                  {ops.overdue_tickets}
                </strong>
              </div>
              {ops.arrivals.some((a) => a.special_requests) && (
                <div className="pt-1 border-t border-slate-100 text-[11.5px] text-slate-500 flex items-start gap-1.5">
                  <AlertTriangle size={12} className="mt-0.5 shrink-0 text-[#0284c7]" />
                  <span>
                    Există cereri speciale la sosirile de azi — verifică în Rezervări.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
