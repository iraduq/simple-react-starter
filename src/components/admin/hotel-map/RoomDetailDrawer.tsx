import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  BrushCleaning,
  CheckCircle2,
  Frown,
  HeartHandshake,
  RefreshCw,
  Sparkles,
  User,
  Wrench,
  X,
} from "lucide-react";
import {
  STATE_CONFIG,
  cleanStatusLabel,
  type HotelMapUnit,
  type UnitInsightResponse,
} from "./types";

interface RoomDetailDrawerProps {
  unit: HotelMapUnit | null;
  insight: UnitInsightResponse | null;
  insightLoading: boolean;
  insightError: string | null;
  onRetryInsight: () => void;
  onClose: () => void;
  canAccessRecovery: boolean;
  canAccessMaintenance: boolean;
  onNavigateTab?: (tab: "recovery" | "maintenance") => void;
}

const PRIORITY_RO: Record<string, string> = {
  urgent: "Urgent",
  high: "Ridicat",
  normal: "Normal",
  medium: "Mediu",
  low: "Redus",
};

const TICKET_STATUS_RO: Record<string, string> = {
  open: "Deschis",
  in_progress: "În lucru",
  resolved: "Rezolvat",
  closed: "Închis",
};

function TypewriterSummary({ text }: { text: string }) {
  const reducedMotion = useReducedMotion();
  const [shownLen, setShownLen] = useState(() => (reducedMotion ? text.length : 0));

  useEffect(() => {
    if (reducedMotion) return;
    let frame = 0;
    const step = Math.max(2, Math.ceil(text.length / 40));
    const timer = window.setInterval(() => {
      frame += step;
      if (frame >= text.length) {
        setShownLen(text.length);
        window.clearInterval(timer);
      } else {
        setShownLen(frame);
      }
    }, 18);
    return () => window.clearInterval(timer);
  }, [text, reducedMotion]);

  const visibleText = reducedMotion ? text : text.slice(0, shownLen);

  return (
    <p className="m-0 text-[13.5px] leading-relaxed text-[#0f2950] font-medium">
      {visibleText}
      {!reducedMotion && shownLen < text.length && (
        <span className="inline-block ml-0.5 h-3.5 w-0.5 bg-[#0284c7] align-middle animate-pulse" />
      )}
    </p>
  );
}

export default function RoomDetailDrawer({
  unit,
  insight,
  insightLoading,
  insightError,
  onRetryInsight,
  onClose,
  canAccessRecovery,
  canAccessMaintenance,
  onNavigateTab,
}: RoomDetailDrawerProps) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!unit) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [unit, onClose]);

  if (!unit) return null;

  const cfg = STATE_CONFIG[unit.state] ?? STATE_CONFIG.free;
  const StateIcon = cfg.icon;
  const insightTitle =
    insight?.engine === "rules" ? "Situația camerei" : "Recomandarea AI";
  const rawTitle = (unit.room_title || "").trim();
  const displayTitle =
    !rawTitle || /(.)\1{7,}/.test(rawTitle) ? "Cameră Hotel Radu" : rawTitle;

  return createPortal(
    <div
      className="fixed inset-0 z-[9800] flex items-end sm:items-center sm:justify-end sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hotel-map-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#081c3b]/55 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Floating coastal modal/drawer (bottom sheet on mobile, elevated card drawer on desktop) */}
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0.1 : 0.22 }}
        className="relative z-10 flex w-full max-h-[88vh] sm:max-h-[calc(100vh-2rem)] sm:h-full sm:w-[460px] flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-slate-200/90 bg-white shadow-[0_32px_90px_-20px_rgba(8,28,59,0.48)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Coastal Navy Header — matching Hotel Radu Admin Modal */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] px-6 py-5 text-white">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#38bdf8]/15 blur-2xl" />
          <div className="pointer-events-none absolute -left-8 -bottom-10 h-28 w-28 rounded-full bg-[#0284c7]/20 blur-2xl" />
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25 sm:hidden" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 mb-1.5">
                <span className="h-[2px] w-4 rounded-full bg-[#38bdf8]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300">
                  Hotel Radu · Detalii cameră
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3
                  id="hotel-map-drawer-title"
                  className="m-0 !font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold leading-tight tracking-tight !text-white"
                >
                  Camera {unit.unit_number}
                </h3>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                  <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotCls}`} />
                  <StateIcon size={11} className="sr-only" aria-hidden="true" />
                  {cfg.label}
                </span>
              </div>
              <p className="m-0 mt-1 text-[13px] text-sky-100/80 truncate">{displayTitle}</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Închide panoul camerei"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-all hover:bg-white/20 hover:border-white/30 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#38bdf8] via-[#0284c7] to-transparent" />
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 bg-[#fafcff] text-[#0f2950]">
          {/* Compact 2-column operational snapshot */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-[#e3ebf4] bg-white p-3.5">
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                <User size={11} className="text-[#0284c7]" aria-hidden="true" />
                Oaspete
              </span>
              <span className="mt-1 block truncate text-[13.5px] font-extrabold text-[#0f2950]">
                {unit.guest_name || (unit.occupied ? "Cazat" : "Cameră liberă")}
              </span>
            </div>

            <div className="rounded-2xl border border-[#e3ebf4] bg-white p-3.5">
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                <BrushCleaning size={11} className="text-[#0284c7]" aria-hidden="true" />
                Igienizare
              </span>
              <span className="mt-1 block truncate text-[13.5px] font-extrabold text-[#0f2950]">
                {cleanStatusLabel(unit.clean_status)}
              </span>
            </div>
          </div>

          {/* Today movement chips (only if relevant) */}
          {(unit.occupied || unit.arrival_today || unit.departure_today) && (
            <div className="flex flex-wrap gap-2">
              {unit.occupied && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50 px-3 py-1 text-[11.5px] font-bold text-[#0369a1]">
                  <BedDouble size={12} aria-hidden="true" /> Ocupată în prezent
                </span>
              )}
              {unit.arrival_today && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-[11.5px] font-bold text-emerald-700">
                  <ArrowDownLeft size={12} aria-hidden="true" /> Sosire azi
                </span>
              )}
              {unit.departure_today && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-3 py-1 text-[11.5px] font-bold text-amber-800">
                  <ArrowUpRight size={12} aria-hidden="true" /> Plecare azi
                </span>
              )}
            </div>
          )}

          {/* AI / Rules insight card (hero block) */}
          <section
            aria-label={insightTitle}
            className="rounded-2xl border border-sky-200/85 bg-gradient-to-br from-[#f2f8ff] via-white to-[#edf6ff] p-4 shadow-[0_10px_28px_-18px_rgba(2,132,199,0.3)] space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="m-0 flex items-center gap-2 text-[13.5px] font-extrabold text-[#0f2950]">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-xs">
                  <Sparkles size={13} aria-hidden="true" />
                </span>
                <span>{insightTitle}</span>
              </h4>
              {insight && (
                <span className="rounded-full border border-sky-200/90 bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0369a1]">
                  {insight.engine === "ai" ? "AI" : "Reguli"}
                </span>
              )}
            </div>

            {insightLoading ? (
              <div className="space-y-2" role="status" aria-live="polite">
                <div className="h-3.5 w-11/12 animate-pulse rounded-md bg-sky-200/60" />
                <div className="h-3.5 w-4/5 animate-pulse rounded-md bg-sky-200/50" />
                <div className="h-3 w-2/3 animate-pulse rounded-md bg-sky-100" />
                <span className="sr-only">Se analizează situația camerei…</span>
              </div>
            ) : insightError ? (
              <div role="alert" className="space-y-2.5">
                <p className="m-0 flex items-start gap-2 text-[12.5px] font-medium text-red-700">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{insightError}</span>
                </p>
                <button
                  type="button"
                  onClick={onRetryInsight}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-[12px] font-bold text-[#0f2950] hover:bg-sky-50 cursor-pointer"
                >
                  <RefreshCw size={12} aria-hidden="true" />
                  Încearcă din nou
                </button>
              </div>
            ) : insight ? (
              <div className="space-y-3">
                <TypewriterSummary
                  key={`${unit.unit_id}:${insight.summary}`}
                  text={insight.summary}
                />
                {insight.recommendations.length > 0 && (
                  <ul className="m-0 list-none space-y-2 p-0 border-t border-sky-200/70 pt-3">
                    {insight.recommendations.map((rec, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-[12.5px] leading-snug text-slate-700"
                      >
                        <ArrowRight
                          size={13}
                          className="mt-0.5 shrink-0 text-[#0284c7]"
                          aria-hidden="true"
                        />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </section>

          {/* Tickets */}
          <section aria-label="Tichete mentenanță" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="m-0 flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                <Wrench size={13} className="text-[#0284c7]" aria-hidden="true" />
                Tichete tehnice ({unit.tickets.length})
              </h4>
              {unit.urgent_tickets > 0 && (
                <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10.5px] font-bold text-red-700">
                  {unit.urgent_tickets} urgente
                </span>
              )}
            </div>

            {unit.tickets.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-[#e5edf6] bg-white px-3.5 py-2.5 text-[12.5px] text-slate-500">
                <CheckCircle2 size={14} className="text-emerald-500 shrink-0" aria-hidden="true" />
                <span>Niciun tichet tehnic deschis.</span>
              </div>
            ) : (
              <ul className="m-0 list-none space-y-2 p-0">
                {unit.tickets.map((t) => (
                  <li
                    key={t.code}
                    className="rounded-xl border border-[#e1e8f0] bg-white p-3.5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11.5px] font-extrabold text-[#0f2950]">
                        {t.code}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                          t.priority === "urgent" || t.priority === "high"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-slate-200 bg-slate-50 text-slate-600"
                        }`}
                      >
                        {PRIORITY_RO[t.priority] ?? t.priority}
                      </span>
                    </div>
                    <p className="m-0 mt-1 text-[13px] font-bold text-[#0f2950]">{t.title}</p>
                    <span className="mt-1 block text-[11.5px] text-slate-500">
                      {t.category} · {TICKET_STATUS_RO[t.status] ?? t.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Complaints */}
          <section aria-label="Plângeri oaspeți" className="space-y-2.5">
            <h4 className="m-0 flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
              <Frown size={13} className="text-rose-500" aria-hidden="true" />
              Plângeri / Recuperare ({unit.complaints.length})
            </h4>

            {unit.complaints.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-[#e5edf6] bg-white px-3.5 py-2.5 text-[12.5px] text-slate-500">
                <CheckCircle2 size={14} className="text-emerald-500 shrink-0" aria-hidden="true" />
                <span>Nicio plângere activă.</span>
              </div>
            ) : (
              <ul className="m-0 list-none space-y-2 p-0">
                {unit.complaints.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-xl border border-red-200/85 bg-white p-3.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-extrabold capitalize text-[#0f2950]">
                        {c.category}
                      </span>
                      <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-bold uppercase text-red-700">
                        {PRIORITY_RO[c.severity] ?? c.severity}
                      </span>
                    </div>
                    {c.summary && (
                      <p className="m-0 mt-1.5 text-[12.5px] leading-relaxed text-slate-600">
                        {c.summary}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Footer quick links */}
        {(canAccessRecovery || canAccessMaintenance) && onNavigateTab && (
          <div className="shrink-0 flex flex-wrap gap-2.5 border-t border-[#e5edf6] bg-white px-6 py-4">
            {canAccessRecovery && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab("recovery");
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#dce6f2] bg-[#f8fafd] px-3.5 py-2.5 text-[12px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/70 transition cursor-pointer"
              >
                <HeartHandshake size={14} className="text-[#0284c7]" aria-hidden="true" />
                Recuperare oaspeți
              </button>
            )}
            {canAccessMaintenance && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab("maintenance");
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-3.5 py-2.5 text-[12px] font-bold text-white border-none shadow-[0_8px_20px_-10px_rgba(2,132,199,0.55)] hover:from-[#133466] hover:to-[#0ea5e9] transition cursor-pointer"
              >
                <Wrench size={14} aria-hidden="true" />
                Mentenanță
              </button>
            )}
          </div>
        )}
      </motion.div>
    </div>,
    document.body,
  );
}
