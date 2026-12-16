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

  return createPortal(
    <div
      className="fixed inset-0 z-[9800] flex items-end sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hotel-map-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#081c3b]/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel: bottom sheet on mobile, right drawer on desktop */}
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0.1 : 0.22 }}
        className="relative z-10 flex w-full max-h-[88vh] sm:max-h-none sm:h-full sm:w-[440px] flex-col overflow-hidden rounded-t-[28px] sm:rounded-t-none sm:rounded-l-[28px] border border-slate-200/90 bg-white shadow-[0_24px_70px_-18px_rgba(8,28,59,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] px-5 py-5 text-white">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25 sm:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[22px] font-black leading-none text-white">
                  Camera {unit.unit_number}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${cfg.badgeCls}`}
                >
                  <StateIcon size={11} aria-hidden="true" />
                  {cfg.label}
                </span>
              </div>
              <h3
                id="hotel-map-drawer-title"
                className="m-0 mt-1.5 text-[14px] font-semibold text-sky-100 truncate"
              >
                {unit.room_title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Închide panoul camerei"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Quick status pills */}
          <div className="mt-3.5 flex flex-wrap gap-1.5 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-sky-100">
              <BrushCleaning size={12} aria-hidden="true" />
              {cleanStatusLabel(unit.clean_status)}
            </span>
            {unit.occupied && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-sky-400/20 px-2.5 py-1 text-sky-100">
                <BedDouble size={12} aria-hidden="true" /> Ocupată
              </span>
            )}
            {unit.arrival_today && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-400/20 px-2.5 py-1 text-emerald-100">
                <ArrowDownLeft size={12} aria-hidden="true" /> Sosire azi
              </span>
            )}
            {unit.departure_today && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400/25 px-2.5 py-1 text-amber-100">
                <ArrowUpRight size={12} aria-hidden="true" /> Plecare azi
              </span>
            )}
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 text-[#0f2950]">
          {/* Guest info */}
          {unit.guest_name && (
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/85 bg-[#f8fafd] p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-[#0284c7]">
                <User size={16} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  Oaspete curent
                </span>
                <span className="block truncate text-[14px] font-extrabold text-[#0f2950]">
                  {unit.guest_name}
                </span>
              </div>
            </div>
          )}

          {/* Tickets */}
          <section aria-label="Tichete mentenanță" className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="m-0 flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                <Wrench size={13} className="text-[#0284c7]" aria-hidden="true" />
                Tichete tehnice ({unit.tickets.length})
              </h4>
              {unit.urgent_tickets > 0 && (
                <span className="rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[10.5px] font-bold text-red-700">
                  {unit.urgent_tickets} urgente
                </span>
              )}
            </div>

            {unit.tickets.length === 0 ? (
              <p className="m-0 rounded-xl border border-dashed border-slate-200 bg-[#f8fafd] px-3.5 py-2.5 text-[12.5px] text-slate-500">
                Niciun tichet de mentenanță deschis pentru această cameră.
              </p>
            ) : (
              <ul className="m-0 list-none space-y-2 p-0">
                {unit.tickets.map((t) => (
                  <li
                    key={t.code}
                    className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11.5px] font-extrabold text-[#0f2950]">
                        {t.code}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          t.priority === "urgent" || t.priority === "high"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>
                    <p className="m-0 mt-1 text-[13px] font-bold text-[#0f2950]">{t.title}</p>
                    <span className="mt-0.5 block text-[11.5px] text-slate-500">
                      {t.category} · {t.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Complaints */}
          <section aria-label="Plângeri oaspeți" className="space-y-2">
            <h4 className="m-0 flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
              <Frown size={13} className="text-red-500" aria-hidden="true" />
              Plângeri / Recuperare ({unit.complaints.length})
            </h4>

            {unit.complaints.length === 0 ? (
              <p className="m-0 rounded-xl border border-dashed border-slate-200 bg-[#f8fafd] px-3.5 py-2.5 text-[12.5px] text-slate-500">
                Nicio plângere activă înregistrată.
              </p>
            ) : (
              <ul className="m-0 list-none space-y-2 p-0">
                {unit.complaints.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-xl border border-red-200/80 bg-red-50/45 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-extrabold capitalize text-[#0f2950]">
                        {c.category}
                      </span>
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase text-red-700">
                        {c.severity}
                      </span>
                    </div>
                    {c.summary && (
                      <p className="m-0 mt-1 text-[12.5px] leading-relaxed text-slate-700">
                        {c.summary}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* AI / Rules insight block */}
          <section
            aria-label={insightTitle}
            className="rounded-2xl border border-sky-200/90 bg-gradient-to-br from-[#f2f8ff] via-white to-[#eef6ff] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="m-0 flex items-center gap-2 text-[13px] font-extrabold text-[#0f2950]">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0f2950] text-sky-300">
                  <Sparkles size={14} aria-hidden="true" />
                </span>
                <span>{insightTitle}</span>
              </h4>
              {insight && (
                <span className="rounded-full border border-sky-200 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0369a1]">
                  {insight.engine === "ai" ? "AI" : "Reguli"}
                </span>
              )}
            </div>

            {insightLoading ? (
              <div className="space-y-2" role="status" aria-live="polite">
                <div className="h-3.5 w-11/12 animate-pulse rounded bg-sky-200/60" />
                <div className="h-3.5 w-4/5 animate-pulse rounded bg-sky-200/50" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-sky-100" />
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-[12px] font-bold text-[#0f2950] hover:bg-sky-50 cursor-pointer"
                >
                  <RefreshCw size={12} aria-hidden="true" />
                  Încearcă din nou
                </button>
              </div>
            ) : insight ? (
              <div className="space-y-3">
                <TypewriterSummary key={`${unit.unit_id}:${insight.summary}`} text={insight.summary} />
                {insight.recommendations.length > 0 && (
                  <ul className="m-0 list-none space-y-1.5 p-0 border-t border-sky-200/70 pt-2.5">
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
        </div>

        {/* Footer quick links (role-aware) */}
        {(canAccessRecovery || canAccessMaintenance) && onNavigateTab && (
          <div className="shrink-0 flex flex-wrap gap-2 border-t border-slate-200/80 bg-[#f8fafd] px-5 py-3.5">
            {canAccessRecovery && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab("recovery");
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[12px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/60 transition cursor-pointer"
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
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[12px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/60 transition cursor-pointer"
              >
                <Wrench size={14} className="text-[#0284c7]" aria-hidden="true" />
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
