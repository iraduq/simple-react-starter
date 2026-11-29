import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { EASE } from "../../types/housekeeping";

const TONES = {
  navy: { icon: "bg-[#f8fafd] border-[#e1e8f0] text-[#2a3b52]", value: "text-[#0d2c5c]", bar: "bg-[#2a3b52]" },
  gold: { icon: "bg-amber-50 border-amber-200 text-[#c69a3f]", value: "text-[#c69a3f]", bar: "bg-[#c69a3f]" },
  green: { icon: "bg-[#e6f2ea] border-[#1f6b45]/20 text-[#1f6b45]", value: "text-[#1f6b45]", bar: "bg-[#1f6b45]" },
  red: { icon: "bg-rose-50 border-rose-200 text-rose-700", value: "text-rose-700", bar: "bg-rose-500" },
  blue: { icon: "bg-blue-50 border-blue-200 text-[#003580]", value: "text-[#003580]", bar: "bg-[#003580]" },
} as const;

export default function Kpi({
  icon: Icon,
  label,
  value,
  hint,
  delay = 0,
  tone = "navy",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  delay?: number;
  tone?: keyof typeof TONES;
}) {
  const t = TONES[tone];
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: EASE }}
      className="relative overflow-hidden rounded-2xl border border-[#e1e8f0] bg-white p-5 shadow-[0_1px_2px_rgba(13,44,92,0.04),0_12px_32px_rgba(13,44,92,0.05)] transition-all duration-300 hover:-translate-y-0.5"
    >
      <span className={`absolute inset-x-0 top-0 h-1 ${t.bar}`} />
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${t.icon}`}>
          <Icon size={18} />
        </span>
        <div className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] truncate">{label}</span>
          <p className={`font-['Outfit',sans-serif] text-[26px] font-bold leading-none mt-1 tabular-nums ${t.value}`}>
            {value}
          </p>
        </div>
      </div>
      {hint && <span className="mt-2.5 block text-[11.5px] font-medium text-[#6b7c99]">{hint}</span>}
    </motion.div>
  );
}
