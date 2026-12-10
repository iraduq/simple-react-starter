import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Check,
  ChevronDown,
  Flame,
  Info,
  Sparkles,
  Waves,
  Wine,
} from "lucide-react";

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
export const PRESET_CTA_LINKS = [
  "/places",
  "/facilitati",
  "/camere",
  "/contact",
  "/",
];

export const PRESET_TEMPLATES = [
  {
    num: "01",
    name: "Cină Festivă pe Ponton",
    badge: "Ofertă Specială",
    badgeCls: "bg-amber-50 text-amber-800 border-amber-200/80",
    dotCls: "bg-amber-500",
    iconTileCls:
      "bg-gradient-to-br from-[#b45309] to-[#d97706] text-white shadow-[0_10px_22px_-6px_rgba(180,83,9,0.5)]",
    glowCls: "bg-amber-300/25",
    bottomBarCls: "from-[#b45309] via-[#f59e0b] to-[#78350f]",
    ringActiveCls: "border-amber-400 ring-4 ring-amber-400/15",
    linkCls: "text-amber-700 hover:text-amber-900",
    icon: Wine,
    title: "Cină cu muzică live pe ponton",
    message:
      "În această seară, începând cu ora 19:30, vă invităm la cina festivă cu platouri mediteraneene și selecție de vinuri dobrogene.",
    type: "offer",
    target_audience: "all",
    cta_text: "Rezervă Masă",
    cta_link: "/places",
    priority: "high",
  },
  {
    num: "02",
    name: "Happy Hour Beach Bar",
    badge: "Eveniment Resort",
    badgeCls: "bg-rose-50 text-rose-700 border-rose-200/80",
    dotCls: "bg-rose-500",
    iconTileCls:
      "bg-gradient-to-br from-[#be123c] to-[#f97316] text-white shadow-[0_10px_22px_-6px_rgba(225,29,72,0.48)]",
    glowCls: "bg-rose-300/25",
    bottomBarCls: "from-[#be123c] via-[#fb7185] to-[#ea580c]",
    ringActiveCls: "border-rose-400 ring-4 ring-rose-400/15",
    linkCls: "text-rose-700 hover:text-rose-900",
    icon: Flame,
    title: "Happy Hour la Beach Bar (2+1 Gratuit)",
    message:
      "Comandă două cocktailuri Signature la barul de pe plajă între orele 16:00 și 18:00 și îl primești pe al treilea din partea casei!",
    type: "event",
    target_audience: "all",
    cta_text: "Vezi Meniul Barului",
    cta_link: "/places",
    priority: "normal",
  },
  {
    num: "03",
    name: "Spa și masaj",
    badge: "Wellness & Spa",
    badgeCls: "bg-teal-50 text-teal-800 border-teal-200/80",
    dotCls: "bg-teal-500",
    iconTileCls:
      "bg-gradient-to-br from-[#0f766e] to-[#14b8a6] text-white shadow-[0_10px_22px_-6px_rgba(15,118,110,0.48)]",
    glowCls: "bg-teal-300/25",
    bottomBarCls: "from-[#0f766e] via-[#2dd4bf] to-[#115e59]",
    ringActiveCls: "border-teal-400 ring-4 ring-teal-400/15",
    linkCls: "text-teal-700 hover:text-teal-900",
    icon: Waves,
    title: "Sesiune Relaxantă la Imperial Spa",
    message:
      "Au mai rămas 3 sloturi libere pentru masaj suedez și aromaterapie în această după-amiază. Oaspeții beneficiază de 20% discount.",
    type: "offer",
    target_audience: "checked_in",
    cta_text: "Rezervă la Spa",
    cta_link: "/facilitati",
    priority: "normal",
  },
  {
    num: "04",
    name: "Anunț Program Piscină",
    badge: "Program Facilități",
    badgeCls: "bg-sky-50 text-[#0369a1] border-sky-200/80",
    dotCls: "bg-[#0284c7]",
    iconTileCls:
      "bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-[0_10px_22px_-6px_rgba(2,132,199,0.5)]",
    glowCls: "bg-sky-300/25",
    bottomBarCls: "from-[#0f2950] via-[#0284c7] to-[#38bdf8]",
    ringActiveCls: "border-[#0284c7] ring-4 ring-sky-400/20",
    linkCls: "text-[#0284c7] hover:text-[#0f2950]",
    icon: Info,
    title: "Program piscină și jacuzzi",
    message:
      "Vă informăm că piscina exterioară infinity este deschisă până la ora 22:00, cu prosoape proaspete disponibile la cabana de plajă.",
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
      return {
        label: "Notificare urgentă",
        shortLabel: "Urgență",
        textCls: "text-rose-700",
        pillCls: "bg-rose-50 text-rose-700 border-rose-200/90",
        solidTileCls:
          "bg-gradient-to-br from-[#be123c] to-[#e11d48] text-white shadow-[0_10px_22px_-6px_rgba(225,29,72,0.48)]",
        accentBarCls: "bg-gradient-to-r from-[#be123c] via-[#f43f5e] to-[#fb7185]",
        ctaBtnCls:
          "bg-gradient-to-r from-[#9f1239] to-[#e11d48] hover:from-[#881337] hover:to-[#f43f5e] text-white shadow-[0_8px_18px_-6px_rgba(225,29,72,0.5)]",
        borderHex: "#fda4af",
        icon: AlertTriangle,
      };
    case "event":
      return {
        label: "Eveniment resort",
        shortLabel: "Eveniment",
        textCls: "text-indigo-700",
        pillCls: "bg-indigo-50 text-indigo-700 border-indigo-200/90",
        solidTileCls:
          "bg-gradient-to-br from-[#1e3a8a] to-[#2563eb] text-white shadow-[0_10px_22px_-6px_rgba(37,99,235,0.48)]",
        accentBarCls: "bg-gradient-to-r from-[#1e3a8a] via-[#3b82f6] to-[#38bdf8]",
        ctaBtnCls:
          "bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] hover:from-[#172554] hover:to-[#3b82f6] text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.48)]",
        borderHex: "#a5b4fc",
        icon: Calendar,
      };
    case "announcement":
      return {
        label: "Anunț important",
        shortLabel: "Anunț",
        textCls: "text-[#0369a1]",
        pillCls: "bg-sky-50 text-[#0369a1] border-sky-200/90",
        solidTileCls:
          "bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-[0_10px_22px_-6px_rgba(2,132,199,0.5)]",
        accentBarCls: "bg-gradient-to-r from-[#0f2950] via-[#0284c7] to-[#38bdf8]",
        ctaBtnCls:
          "bg-gradient-to-r from-[#0f2950] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] text-white shadow-[0_8px_18px_-6px_rgba(2,132,199,0.5)]",
        borderHex: "#7dd3fc",
        icon: Info,
      };
    case "offer":
    default:
      return {
        label: "Ofertă specială",
        shortLabel: "Ofertă",
        textCls: "text-amber-700",
        pillCls: "bg-amber-50 text-amber-800 border-amber-200/90",
        solidTileCls:
          "bg-gradient-to-br from-[#b45309] to-[#d97706] text-white shadow-[0_10px_22px_-6px_rgba(180,83,9,0.48)]",
        accentBarCls: "bg-gradient-to-r from-[#b45309] via-[#f59e0b] to-[#fbbf24]",
        ctaBtnCls:
          "bg-gradient-to-r from-[#92400e] to-[#d97706] hover:from-[#78350f] hover:to-[#f59e0b] text-white shadow-[0_8px_18px_-6px_rgba(180,83,9,0.48)]",
        borderHex: "#fcd34d",
        icon: Sparkles,
      };
  }
}

export function BroadcastCustomSelect({
  label,
  icon,
  iconBgCls = "bg-sky-50 text-[#0284c7] border border-sky-200/75",
  value,
  options,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  iconBgCls?: string;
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
          open
            ? "border-[#0284c7] bg-white ring-4 ring-[#0284c7]/10 shadow-sm"
            : "border-slate-200/90 bg-white hover:border-sky-300 shadow-2xs"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${iconBgCls}`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
              {label}
            </span>
            <span className="text-xs font-bold text-[#0f2950] line-clamp-2 sm:block sm:truncate mt-0.5">
              {current?.label}
            </span>
          </div>
        </div>
        <div
          className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
            open
              ? "rotate-180 bg-sky-50 text-[#0284c7] border-sky-200"
              : "bg-slate-50 border-slate-200/80 text-slate-500"
          }`}
        >
          <ChevronDown size={13} />
        </div>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-2xl bg-white border border-slate-200/90 shadow-[0_24px_48px_-12px_rgba(8,28,59,0.18)] p-2 space-y-1">
          {options.map((opt) => {
            const isSel = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition cursor-pointer border ${
                  isSel
                    ? "bg-sky-50/90 border-sky-200 text-[#0f2950] shadow-2xs"
                    : "bg-white border-transparent hover:bg-slate-50 text-slate-700"
                }`}
              >
                <span className="text-xs font-bold sm:truncate">{opt.label}</span>
                {isSel && (
                  <span className="w-5 h-5 rounded-full bg-[#0284c7] text-white flex items-center justify-center shrink-0">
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
