import { RefreshCw } from "lucide-react";
import { MONTHS, YEARS } from "./shared";

const sel =
  "rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-800 shadow-xs transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none cursor-pointer";

export default function AnalyticsPeriodPicker({
  year,
  month,
  loading,
  onChange,
  onRefresh,
}: {
  year: number;
  month: number;
  loading: boolean;
  onChange: (y: number, m: number) => void;
  onRefresh: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Lună"
        className={sel}
        value={month}
        onChange={(e) => onChange(year, Number(e.target.value))}
      >
        {MONTHS.map((n, i) => (
          <option key={n} value={i + 1}>
            {n}
          </option>
        ))}
      </select>
      <select
        aria-label="An"
        className={sel}
        value={year}
        onChange={(e) => onChange(Number(e.target.value), month)}
      >
        {YEARS.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-[#0d2c5c] px-4 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-[#133b78] disabled:opacity-60 cursor-pointer"
      >
        <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        Actualizează
      </button>
    </div>
  );
}
