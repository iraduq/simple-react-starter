import { MONTHS, YEARS } from "./shared";

const sel =
  "rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-800 shadow-xs transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none cursor-pointer";

export default function AnalyticsPeriodPicker({
  year,
  month,
  onChange,
}: {
  year: number;
  month: number;
  onChange: (y: number, m: number) => void;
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
    </div>
  );
}
