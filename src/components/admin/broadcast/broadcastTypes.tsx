import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, Calendar, Check, ChevronDown, Flame, Info, Sparkles, Waves, Wine } from "lucide-react";

export interface BroadcastItem {
  id: number;
  title: string;
  message: string;
  type: "offer" | "event" | "announcement" | "urgent" | string;
  target_audience: string;
  cta_text?: string | null;
  cta_link?: string | null;
  priority: string;
  is_active: boolean;
  expires_at?: string | null;
  created_at?: string | null;
}

export const PRESET_CTA_TEXTS = [
  "Rezervă o masă",
  "Rezervă Masă",
  "Vezi Meniul Barului",
  "Rezervă la Spa",
  "Facilități Resort",
  "Vezi Camerele",
  "Contactează Recepția",
];

export const PRESET_CTA_LINKS = ["/places", "/facilitati", "/camere", "/contact", "/"];

export const PRESET_TEMPLATES = [
  {
    name: "Cină Festivă pe Ponton",
    badge: "Ofertă Specială",
    badgeTone: "green" as const,
    icon: Wine,
    title: "Cină cu muzică live pe ponton",
    message: "În această seară, începând cu ora 19:30, vă invităm la cina festivă cu platouri mediteraneene și selecție de vinuri dobrogene.",
    type: "offer",
    target_audience: "all",
    cta_text: "Rezervă Masă",
    cta_link: "/places",
    priority: "high",
  },
  {
    name: "Happy Hour Beach Bar",
    badge: "Eveniment Resort",
    badgeTone: "navy" as const,
    icon: Flame,
    title: "Happy Hour la Beach Bar (2+1 Gratuit)",
    message: "Comandă două cocktailuri Signature la barul de pe plajă între orele 16:00 și 18:00 și îl primești pe al treilea din partea casei!",
    type: "event",
    target_audience: "all",
    cta_text: "Vezi Meniul Barului",
    cta_link: "/places",
    priority: "normal",
  },
  {
    name: "Spa și masaj",
    badge: "Wellness & Spa",
    badgeTone: "green" as const,
    icon: Waves,
    title: "Sesiune Relaxantă la Imperial Spa",
    message: "Au mai rămas 3 sloturi libere pentru masaj suedez și aromaterapie în această după-amiază. Oaspeții beneficiază de 20% discount.",
    type: "offer",
    target_audience: "checked_in",
    cta_text: "Rezervă la Spa",
    cta_link: "/facilitati",
    priority: "normal",
  },
  {
    name: "Anunț Program Piscină",
    badge: "Program Facilități",
    badgeTone: "muted" as const,
    icon: Info,
    title: "Program piscină și jacuzzi",
    message: "Vă informăm că piscina exterioară infinity este deschisă până la ora 22:00, cu prosoape proaspete disponibile la cabana de plajă.",
    type: "announcement",
    target_audience: "all",
    cta_text: "Facilități Resort",
    cta_link: "/facilitati",
    priority: "normal",
  },
];

export function getBroadcastTypeMeta(t: string) {
  switch (t) {
    case "urgent":
      return { label: "Urgență", textCls: "text-[#FF385C]", pillCls: "bg-[#FF385C]/10 text-[#FF385C] border-[#FF385C]/20", icon: AlertTriangle };
    case "event":
      return { label: "Eveniment", textCls: "text-[#003580]", pillCls: "bg-[#003580]/10 text-[#003580] border-[#003580]/20", icon: Calendar };
    case "announcement":
      return { label: "Anunț", textCls: "text-[#0A1931]", pillCls: "bg-slate-100 text-[#0A1931] border-slate-200", icon: Info };
    case "offer":
    default:
      return { label: "Ofertă", textCls: "text-[#1f6b45]", pillCls: "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/20", icon: Sparkles };
  }
}

export function BroadcastCustomSelect({
  label,
  icon,
  value,
  options,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full rounded-2xl border p-3 text-left transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
          open ? "border-blue-500/60 bg-white ring-4 ring-blue-500/10 shadow-sm" : "border-slate-200/90 bg-white hover:border-slate-300 shadow-2xs"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${open ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-700"}`}>
            {icon}
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">{label}</span>
            <span className="block text-xs font-extrabold text-slate-900 truncate mt-0.5">{current?.label}</span>
          </div>
        </div>
        <div className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all ${open ? "rotate-180 bg-blue-50 text-blue-600 border-blue-200" : "bg-slate-50 border-slate-200/80 text-slate-500"}`}>
          <ChevronDown size={13} />
        </div>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-2xl bg-white border border-slate-200/90 shadow-[0_24px_48px_-12px_rgba(15,23,42,0.14)] p-2 space-y-1">
          {options.map((opt) => {
            const isSel = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition cursor-pointer border ${
                  isSel ? "bg-blue-50/75 border-blue-200/80 text-blue-950 shadow-2xs" : "bg-white border-transparent hover:bg-slate-50 text-slate-800"
                }`}
              >
                <span className="text-xs font-extrabold truncate">{opt.label}</span>
                {isSel && (
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Check size={11} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
