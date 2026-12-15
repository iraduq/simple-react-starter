import {
  AlertTriangle,
  CheckCircle2,
  Info,
  XCircle,
  type LucideIcon,
} from "lucide-react";

export type FeedbackVariant = "success" | "error" | "warning" | "info";

export interface FeedbackAction {
  label: string;
  onClick?: () => void;
}

export interface VariantPalette {
  icon: LucideIcon;
  card: string;
  accentBar: string;
  iconBox: string;
  title: string;
  text: string;
  badge: string;
  primaryBtn: string;
  secondaryBtn: string;
  closeBtn: string;
}

export const LIGHT_FEEDBACK_PALETTE: Record<FeedbackVariant, VariantPalette> = {
  success: {
    icon: CheckCircle2,
    card: "bg-emerald-50/70 border-emerald-200/90 text-[#0f2950]",
    accentBar: "bg-emerald-500",
    iconBox: "bg-emerald-100/90 text-emerald-700 border-emerald-200",
    title: "text-emerald-950",
    text: "text-emerald-900/85",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    primaryBtn:
      "bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500",
    secondaryBtn:
      "border-emerald-300 text-emerald-900 bg-white/80 hover:bg-emerald-100/60 focus-visible:ring-emerald-500",
    closeBtn: "text-emerald-700/70 hover:text-emerald-950 hover:bg-emerald-100",
  },
  error: {
    icon: XCircle,
    card: "bg-rose-50/75 border-rose-200/90 text-[#0f2950]",
    accentBar: "bg-rose-500",
    iconBox: "bg-rose-100/90 text-rose-700 border-rose-200",
    title: "text-rose-950",
    text: "text-rose-900/85",
    badge: "bg-rose-100 text-rose-800 border-rose-200",
    primaryBtn:
      "bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500",
    secondaryBtn:
      "border-rose-300 text-rose-900 bg-white/80 hover:bg-rose-100/60 focus-visible:ring-rose-500",
    closeBtn: "text-rose-700/70 hover:text-rose-950 hover:bg-rose-100",
  },
  warning: {
    icon: AlertTriangle,
    card: "bg-amber-50/80 border-amber-200/95 text-[#0f2950]",
    accentBar: "bg-amber-500",
    iconBox: "bg-amber-100/90 text-amber-700 border-amber-200",
    title: "text-amber-950",
    text: "text-amber-900/85",
    badge: "bg-amber-100 text-amber-900 border-amber-300/80",
    primaryBtn:
      "bg-amber-600 text-white hover:bg-amber-700 focus-visible:ring-amber-500",
    secondaryBtn:
      "border-amber-300 text-amber-950 bg-white/80 hover:bg-amber-100/70 focus-visible:ring-amber-500",
    closeBtn: "text-amber-700/70 hover:text-amber-950 hover:bg-amber-100",
  },
  info: {
    icon: Info,
    card: "bg-[#f5f8fc] border-sky-200/90 text-[#0f2950]",
    accentBar: "bg-[#0284c7]",
    iconBox: "bg-sky-100/90 text-[#0284c7] border-sky-200",
    title: "text-[#0f2950]",
    text: "text-slate-600",
    badge: "bg-sky-100 text-[#0f2950] border-sky-200",
    primaryBtn:
      "bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] text-white hover:brightness-110 focus-visible:ring-[#0284c7]",
    secondaryBtn:
      "border-sky-200 text-[#0f2950] bg-white hover:bg-sky-50 focus-visible:ring-[#0284c7]",
    closeBtn: "text-slate-500 hover:text-[#0f2950] hover:bg-sky-100/70",
  },
};

export const DARK_FEEDBACK_PALETTE: Record<FeedbackVariant, VariantPalette> = {
  success: {
    icon: CheckCircle2,
    card: "bg-emerald-950/55 border-emerald-500/35 text-white",
    accentBar: "bg-emerald-400",
    iconBox: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    title: "text-emerald-100",
    text: "text-emerald-100/80",
    badge: "bg-emerald-500/20 text-emerald-200 border-emerald-400/35",
    primaryBtn:
      "bg-emerald-500 text-slate-950 hover:bg-emerald-400 focus-visible:ring-emerald-400",
    secondaryBtn:
      "border-emerald-400/35 text-emerald-100 bg-white/5 hover:bg-emerald-500/15 focus-visible:ring-emerald-400",
    closeBtn: "text-emerald-200/70 hover:text-white hover:bg-white/10",
  },
  error: {
    icon: XCircle,
    card: "bg-rose-950/55 border-rose-500/40 text-white",
    accentBar: "bg-rose-400",
    iconBox: "bg-rose-500/15 text-rose-300 border-rose-400/30",
    title: "text-rose-100",
    text: "text-rose-100/80",
    badge: "bg-rose-500/20 text-rose-200 border-rose-400/35",
    primaryBtn:
      "bg-rose-500 text-white hover:bg-rose-400 focus-visible:ring-rose-400",
    secondaryBtn:
      "border-rose-400/35 text-rose-100 bg-white/5 hover:bg-rose-500/15 focus-visible:ring-rose-400",
    closeBtn: "text-rose-200/70 hover:text-white hover:bg-white/10",
  },
  warning: {
    icon: AlertTriangle,
    card: "bg-amber-950/50 border-amber-400/35 text-white",
    accentBar: "bg-amber-400",
    iconBox: "bg-amber-400/15 text-amber-300 border-amber-400/30",
    title: "text-amber-100",
    text: "text-amber-100/80",
    badge: "bg-amber-400/20 text-amber-200 border-amber-400/35",
    primaryBtn:
      "bg-amber-400 text-slate-950 hover:bg-amber-300 focus-visible:ring-amber-300",
    secondaryBtn:
      "border-amber-400/35 text-amber-100 bg-white/5 hover:bg-amber-400/15 focus-visible:ring-amber-300",
    closeBtn: "text-amber-200/70 hover:text-white hover:bg-white/10",
  },
  info: {
    icon: Info,
    card: "bg-[#0d2140] border-sky-400/35 text-white",
    accentBar: "bg-sky-400",
    iconBox: "bg-sky-400/15 text-sky-300 border-sky-400/30",
    title: "text-white",
    text: "text-sky-100/80",
    badge: "bg-sky-400/20 text-sky-200 border-sky-400/35",
    primaryBtn:
      "bg-sky-400 text-[#081c3b] hover:bg-sky-300 focus-visible:ring-sky-300",
    secondaryBtn:
      "border-sky-400/35 text-sky-100 bg-white/5 hover:bg-sky-400/15 focus-visible:ring-sky-300",
    closeBtn: "text-sky-200/70 hover:text-white hover:bg-white/10",
  },
};

export function getFeedbackPalette(
  variant: FeedbackVariant,
  dark = false,
): VariantPalette {
  return dark ? DARK_FEEDBACK_PALETTE[variant] : LIGHT_FEEDBACK_PALETTE[variant];
}
