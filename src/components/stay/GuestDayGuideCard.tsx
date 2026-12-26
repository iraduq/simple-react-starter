import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  RefreshCw,
  Sun,
  Sunset,
  Umbrella,
  Waves,
  Wind,
} from "lucide-react";
import { apiFetch } from "../../lib/api";

export type WeatherCondition =
  | "sunny"
  | "cloudy"
  | "fog"
  | "rain"
  | "snow"
  | "storm"
  | "unknown";

export type GuideBlockIcon =
  | "sun"
  | "droplets"
  | "umbrella"
  | "wind"
  | "compass"
  | "spa"
  | "sunset"
  | "moon-rain";

export interface DayGuideSuggestion {
  label: string;
  kind:
    | "beach"
    | "pool"
    | "spa"
    | "restaurant"
    | "bar"
    | "walk"
    | "excursion"
    | "info";
  link: string;
  note?: string | null;
}

export interface DayGuideBlock {
  slot: "morning" | "afternoon" | "evening";
  label: string;
  time: string;
  past: boolean;
  title: string;
  icon: GuideBlockIcon | string;
  reason: string;
  weather: {
    temp: number | null;
    rain: number | null;
    wind: number | null;
    condition: WeatherCondition | string;
  };
  suggestions: DayGuideSuggestion[];
}

export interface DayGuideOutlookItem {
  date: string;
  tmax: number | null;
  tmin: number | null;
  rain: number | null;
  condition: WeatherCondition | string;
  label: string;
  verdict: string;
}

export interface DayGuideAvailableResponse {
  available: true;
  day: string;
  headline: string;
  current_slot: "morning" | "afternoon" | "evening" | null;
  summary: {
    tmax: number | null;
    tmin: number | null;
    rain: number | null;
    uv: number | null;
    condition: WeatherCondition | string;
    label: string;
    sunrise: string | null;
    sunset: string | null;
    sea_temp: number | null;
  };
  blocks: DayGuideBlock[];
  tips: string[];
  outlook: DayGuideOutlookItem[];
  best_day: {
    date: string;
    tmax: number | null;
    rain: number | null;
  } | null;
  source?: string;
  stay?: {
    phase: "before" | "active" | "expired";
    check_in: string | null;
    check_out: string | null;
  };
}

export interface DayGuideUnavailableResponse {
  available: false;
  message?: string;
}

export type DayGuideResponse =
  | DayGuideAvailableResponse
  | DayGuideUnavailableResponse;

const WEEKDAYS_RO = [
  "Duminică",
  "Luni",
  "Marți",
  "Miercuri",
  "Joi",
  "Vineri",
  "Sâmbătă",
] as const;

function parseIsoDateLocal(iso: string): Date | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function formatWeekdayRo(iso: string): string {
  const d = parseIsoDateLocal(iso);
  if (!d) return iso;
  return WEEKDAYS_RO[d.getDay()] ?? iso;
}

function formatDayShortRo(iso: string): string {
  const d = parseIsoDateLocal(iso);
  if (!d) return iso;
  const wd = WEEKDAYS_RO[d.getDay()].slice(0, 3);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${wd}, ${dd}.${mm}`;
}

function ConditionIcon({
  condition,
  size = 24,
  className = "",
}: {
  condition: string;
  size?: number;
  className?: string;
}) {
  switch (condition) {
    case "sunny":
      return <Sun size={size} className={className} />;
    case "rain":
    case "storm":
      return <CloudRain size={size} className={className} />;
    case "fog":
      return <Wind size={size} className={className} />;
    case "snow":
      return <Droplets size={size} className={className} />;
    case "cloudy":
    default:
      return <CloudSun size={size} className={className} />;
  }
}

function BlockIcon({
  icon,
  size = 18,
  className = "",
}: {
  icon: string;
  size?: number;
  className?: string;
}) {
  switch (icon) {
    case "sun":
      return <Sun size={size} className={className} />;
    case "droplets":
      return <Droplets size={size} className={className} />;
    case "umbrella":
      return <Umbrella size={size} className={className} />;
    case "wind":
      return <Wind size={size} className={className} />;
    case "compass":
      return <Compass size={size} className={className} />;
    case "spa":
      return <Waves size={size} className={className} />;
    case "sunset":
      return <Sunset size={size} className={className} />;
    case "moon-rain":
      return <CloudRain size={size} className={className} />;
    default:
      return <CloudSun size={size} className={className} />;
  }
}

function isValidDayGuide(raw: unknown): raw is DayGuideResponse {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  return typeof (raw as { available?: unknown }).available === "boolean";
}

interface GuestDayGuideCardProps {
  bookingCode: string;
}

export default function GuestDayGuideCard({
  bookingCode,
}: GuestDayGuideCardProps) {
  const reduced = Boolean(useReducedMotion());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [guide, setGuide] = useState<DayGuideResponse | null>(null);
  const [knownDays, setKnownDays] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  const applyGuideResult = useCallback((raw: unknown) => {
    if (!isValidDayGuide(raw)) {
      setGuide({
        available: false,
        message: "Ghidul meteo pentru azi nu este disponibil momentan.",
      });
      return;
    }
    setGuide(raw);
    if (raw.available) {
      setKnownDays((prev) => {
        const set = new Set<string>(prev);
        if (raw.day) set.add(raw.day);
        for (const item of raw.outlook ?? []) {
          if (item.date) set.add(item.date);
        }
        return Array.from(set).sort().slice(0, 7);
      });
    }
  }, []);

  useEffect(() => {
    if (!bookingCode) return;
    let active = true;
    const params = new URLSearchParams({ booking_code: bookingCode });
    if (selectedDay) params.set("day", selectedDay);

    apiFetch<unknown>(`/api/guest-portal/day-guide?${params.toString()}`)
      .then((raw) => {
        if (!active) return;
        setFailed(false);
        applyGuideResult(raw);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
        setGuide(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookingCode, selectedDay, reloadTick, applyGuideResult]);

  const selectDay = (day: string) => {
    setLoading(true);
    setFailed(false);
    setSelectedDay(day);
  };

  const retryLoad = () => {
    setLoading(true);
    setFailed(false);
    setReloadTick((t) => t + 1);
  };

  const activeDay = guide && guide.available ? guide.day : selectedDay;

  const dayOptions = useMemo(() => {
    if (knownDays.length > 0) return knownDays;
    if (guide && guide.available) {
      const list = [guide.day, ...(guide.outlook ?? []).map((o) => o.date)].filter(
        Boolean,
      );
      return Array.from(new Set(list)).sort();
    }
    return [];
  }, [knownDays, guide]);

  if (!bookingCode) return null;

  if (loading && !guide) {
    return (
      <section
        aria-label="Ghidul zilei tale"
        role="status"
        className="mb-6 rounded-[26px] border border-[#dce7f4] bg-white p-5 sm:p-6 shadow-[0_20px_50px_-26px_rgba(19,52,102,0.16)]"
      >
        <div className={`space-y-4 ${reduced ? "" : "animate-pulse"}`}>
          <div className="flex items-center justify-between gap-3">
            <div className="h-5 w-44 rounded-lg bg-[#e2ecf7]" />
            <div className="h-7 w-28 rounded-full bg-[#eef6ff]" />
          </div>
          <div className="h-20 w-full rounded-2xl bg-[#eef6ff]" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="h-40 rounded-2xl bg-[#f5f8fc]" />
            <div className="h-40 rounded-2xl bg-[#f5f8fc]" />
            <div className="h-40 rounded-2xl bg-[#f5f8fc]" />
          </div>
        </div>
      </section>
    );
  }

  if (failed || (guide && !guide.available)) {
    const message =
      guide && !guide.available && guide.message
        ? guide.message
        : "Nu am putut încărca prognoza și recomandările pentru azi.";

    return (
      <section
        aria-label="Ghidul zilei tale"
        className="mb-6 rounded-[26px] border border-[#cce3f9] bg-gradient-to-br from-[#f5f8fc] to-white p-5 sm:p-6 shadow-[0_16px_40px_-24px_rgba(19,52,102,0.14)]"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]">
              <CloudSun size={20} />
            </span>
            <div>
              <h2 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
                Ghidul zilei tale
              </h2>
              <p className="m-0 mt-1 text-[13px] text-slate-600 leading-relaxed">
                {message}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={retryLoad}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#cce3f9] bg-white px-4 py-2.5 text-[12.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            <span>Reîncearcă</span>
          </button>
        </div>
      </section>
    );
  }

  if (!guide || !guide.available) return null;

  const { summary, blocks, tips, outlook, best_day: bestDay } = guide;
  const outlookCards = (outlook ?? []).slice(0, 3);

  return (
    <motion.section
      aria-label="Ghidul zilei tale"
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mb-6 overflow-hidden rounded-[26px] border border-[#dce7f4] bg-white shadow-[0_20px_50px_-26px_rgba(19,52,102,0.18)]"
    >
      {/* Antet card + selector de zi */}
      <div className="border-b border-[#e5eef8] bg-gradient-to-r from-[#eef6ff] via-[#f5f8fc] to-white px-5 py-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#0284c7]">
              Recomandări după vreme · Eforie Nord
            </span>
            <h2 className="m-0 mt-0.5 text-[18px] sm:text-[20px] font-extrabold text-[#0f2950]">
              Ghidul zilei tale
            </h2>
          </div>

          {dayOptions.length > 1 && (
            <div
              role="group"
              aria-label="Alege ziua prognozei"
              className="flex flex-wrap items-center gap-1.5"
            >
              {dayOptions.map((d, idx) => {
                const isSelected = d === activeDay;
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={loading}
                    onClick={() => selectDay(d)}
                    aria-pressed={isSelected}
                    className={`rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
                      isSelected
                        ? "border-[#0f2950] bg-[#0f2950] text-white shadow-2xs"
                        : "border-[#cce3f9] bg-white text-[#133466] hover:border-[#0284c7] hover:bg-[#eef6ff]"
                    }`}
                  >
                    {idx === 0 ? `Azi · ${formatDayShortRo(d)}` : formatDayShortRo(d)}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Rezumat meteo al zilei */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#cce3f9]/90 bg-white p-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#081c3b] via-[#133466] to-[#0284c7] text-white shadow-sm">
              <ConditionIcon condition={summary.condition} size={28} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                {summary.tmax != null && (
                  <span className="text-[24px] sm:text-[26px] font-extrabold leading-none text-[#081c3b] tabular-nums">
                    {Math.round(summary.tmax)}°C
                  </span>
                )}
                {summary.tmin != null && (
                  <span className="text-[13px] font-semibold text-slate-400 tabular-nums">
                    min {Math.round(summary.tmin)}°
                  </span>
                )}
                {summary.label && (
                  <span className="rounded-full bg-[#eef6ff] px-2.5 py-0.5 text-[11px] font-bold text-[#0284c7]">
                    {summary.label}
                  </span>
                )}
              </div>
              <p className="m-0 mt-1 text-[13.5px] sm:text-[14px] font-semibold text-[#133466] leading-snug break-words">
                {guide.headline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end shrink-0 text-[12px] font-semibold text-[#133466]">
            {summary.sunset && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3edf8] bg-[#f5f8fc] px-3 py-1.5">
                <Sunset size={14} className="text-[#0284c7]" />
                <span>Apus {summary.sunset}</span>
              </span>
            )}
            {summary.sea_temp != null && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-[#eef6ff] px-3 py-1.5 text-[#0f2950]">
                <Waves size={14} className="text-[#0284c7]" />
                <span>Marea {summary.sea_temp.toFixed(1)}°C</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Corp card: 3 coloane (Dimineața / După-amiaza / Seara) */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {blocks.map((block, idx) => {
            const isCurrent = guide.current_slot === block.slot;
            return (
              <motion.article
                key={block.slot}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                className={`flex flex-col rounded-2xl border p-4 transition ${
                  isCurrent
                    ? "border-[#0284c7] bg-[#eef6ff]/55 ring-1 ring-[#0284c7]/20"
                    : "border-[#e2ecf7] bg-[#f8fbff]"
                } ${block.past ? "opacity-60" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        isCurrent
                          ? "bg-[#0284c7] text-white"
                          : "bg-white border border-[#cce3f9] text-[#0284c7]"
                      }`}
                    >
                      <BlockIcon icon={block.icon} size={16} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[12px] font-extrabold text-[#0f2950] truncate">
                        {block.label}
                      </span>
                      <span className="block text-[11px] font-medium text-slate-500 tabular-nums">
                        {block.time}
                      </span>
                    </div>
                  </div>

                  {isCurrent && (
                    <span className="rounded-full bg-[#0284c7] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shrink-0">
                      Acum
                    </span>
                  )}
                </div>

                <h3 className="m-0 mt-3 text-[15px] font-extrabold text-[#081c3b]">
                  {block.title}
                </h3>
                <p className="m-0 mt-1 text-[12.5px] leading-relaxed text-slate-600">
                  {block.reason}
                </p>

                {/* Micro-meteo bloc */}
                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-semibold text-[#133466] tabular-nums">
                  {block.weather.temp != null && (
                    <span>{Math.round(block.weather.temp)}°C</span>
                  )}
                  {block.weather.rain != null && block.weather.rain > 0 && (
                    <span className="inline-flex items-center gap-1 text-[#0284c7]">
                      <Droplets size={11.5} />
                      {Math.round(block.weather.rain)}%
                    </span>
                  )}
                  {block.weather.wind != null && (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Wind size={11.5} />
                      {Math.round(block.weather.wind)} km/h
                    </span>
                  )}
                </div>

                {/* Sugestii clicabile */}
                {block.suggestions.length > 0 && (
                  <div className="mt-3.5 flex flex-col gap-2 pt-3 border-t border-[#e2ecf7]">
                    {block.suggestions.map((s) => (
                      <Link
                        key={`${block.slot}-${s.label}-${s.link}`}
                        to={s.link || "/facilitati"}
                        className="group flex flex-col rounded-xl border border-[#cce3f9] bg-white px-3 py-2 text-left transition hover:border-[#0284c7] hover:bg-[#eef6ff]/50 no-underline"
                      >
                        <span className="flex items-center justify-between gap-2 text-[12.5px] font-bold text-[#0f2950] group-hover:text-[#0284c7]">
                          <span className="min-w-0 break-words">{s.label}</span>
                          <ArrowUpRight size={13} className="shrink-0 text-[#0284c7]" />
                        </span>
                        {s.note && (
                          <span className="mt-0.5 text-[11px] font-medium text-slate-500">
                            {s.note}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>

        {/* Sfaturi utile */}
        {tips.length > 0 && (
          <div className="rounded-2xl border border-[#e2ecf7] bg-[#f5f8fc] p-4">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#133466] mb-2">
              Sfaturi pentru azi
            </span>
            <ul className="m-0 list-none p-0 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {tips.map((tip) => (
                <li
                  key={tip}
                  className="flex items-start gap-2 text-[12.5px] text-slate-700 leading-snug"
                >
                  <Compass size={14} className="mt-0.5 shrink-0 text-[#0284c7]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Următoarele zile + Cea mai bună zi */}
        {outlookCards.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="m-0 text-[14px] font-extrabold text-[#0f2950]">
                Următoarele zile
              </h3>
              {bestDay?.date && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-[11.5px] font-bold text-[#0f2950]">
                  <Sun size={13} className="text-[#0284c7]" />
                  <span>
                    Cea mai bună zi: {formatWeekdayRo(bestDay.date)}
                  </span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {outlookCards.map((item) => {
                const isBest = bestDay?.date === item.date;
                return (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => selectDay(item.date)}
                    className={`flex flex-col rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                      isBest
                        ? "border-[#0284c7] bg-[#eef6ff]/50"
                        : "border-[#e2ecf7] bg-white hover:border-[#cce3f9] hover:bg-[#f5f8fc]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-extrabold text-[#0f2950]">
                        {formatDayShortRo(item.date)}
                      </span>
                      <ConditionIcon
                        condition={item.condition}
                        size={17}
                        className="text-[#0284c7] shrink-0"
                      />
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                      {item.tmax != null && (
                        <span className="text-[16px] font-extrabold text-[#081c3b]">
                          {Math.round(item.tmax)}°
                        </span>
                      )}
                      {item.tmin != null && (
                        <span className="text-[12px] font-semibold text-slate-400">
                          / {Math.round(item.tmin)}°
                        </span>
                      )}
                      {item.rain != null && item.rain > 0 && (
                        <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-[#0284c7]">
                          <Droplets size={11} />
                          {Math.round(item.rain)}%
                        </span>
                      )}
                    </div>
                    <span className="mt-1 text-[12px] font-semibold text-[#133466] leading-snug">
                      {item.verdict}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end pt-1 text-[11px] font-medium text-slate-400">
          Prognoză {guide.source || "Open-Meteo"}
        </div>
      </div>
    </motion.section>
  );
}
