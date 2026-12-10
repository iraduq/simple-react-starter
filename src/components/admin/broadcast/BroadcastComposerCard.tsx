import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  Eye,
  Info,
  Link2,
  Pencil,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { BroadcastCustomSelect, getBroadcastTypeMeta } from "./broadcastTypes";

const TYPE_OPTIONS = [
  {
    key: "offer",
    label: "Ofertă",
    icon: Sparkles,
    activeCls:
      "bg-amber-50 border-amber-300 text-amber-900 shadow-2xs ring-2 ring-amber-400/20",
    iconActive: "text-amber-600",
  },
  {
    key: "event",
    label: "Eveniment",
    icon: Calendar,
    activeCls:
      "bg-indigo-50 border-indigo-300 text-indigo-900 shadow-2xs ring-2 ring-indigo-400/20",
    iconActive: "text-indigo-600",
  },
  {
    key: "announcement",
    label: "Anunț",
    icon: Info,
    activeCls:
      "bg-sky-50 border-sky-300 text-[#0f2950] shadow-2xs ring-2 ring-sky-400/20",
    iconActive: "text-[#0284c7]",
  },
  {
    key: "urgent",
    label: "Urgență",
    icon: AlertTriangle,
    activeCls:
      "bg-rose-50 border-rose-300 text-rose-800 shadow-2xs ring-2 ring-rose-400/20",
    iconActive: "text-rose-600",
  },
] as const;

const AUDIENCE_OPTS = [
  { value: "all", label: "Toți vizitatorii și oaspeții" },
  { value: "checked_in", label: "Doar oaspeții cazați în prezent" },
  { value: "vip", label: "Oaspeți VIP / Membri Club" },
];

const DURATION_OPTS = [
  { value: "2", label: "2 ore (eveniment rapid / promoție)" },
  { value: "6", label: "6 ore (după-amiază / seară)" },
  { value: "24", label: "24 ore (o zi întreagă)" },
  { value: "48", label: "48 ore (weekend)" },
  { value: "never", label: "Fără expirare automată" },
];

const CTA_TEXT_OPTS = [
  { value: "", label: "Fără buton (doar mesaj informativ)" },
  { value: "Rezervă o masă", label: "Rezervă o masă" },
  { value: "Rezervă Masă", label: "Rezervă Masă" },
  { value: "Vezi Meniul Barului", label: "Vezi Meniul Barului" },
  { value: "Rezervă la Spa", label: "Rezervă la Spa" },
  { value: "Facilități Resort", label: "Facilități Resort" },
  { value: "Vezi Camerele", label: "Vezi Camerele" },
  { value: "Contactează Recepția", label: "Contactează Recepția" },
  { value: "__custom__", label: "Text personalizat..." },
];

const CTA_LINK_OPTS = [
  { value: "", label: "Fără link" },
  { value: "/places", label: "Restaurante & Bar (/places)" },
  { value: "/facilitati", label: "Facilități Resort & Spa (/facilitati)" },
  { value: "/camere", label: "Camere & Rezervări (/camere)" },
  { value: "/contact", label: "Contact & Recepție (/contact)" },
  { value: "/", label: "Pagina Principală (/)" },
  { value: "__custom__", label: "Link personalizat..." },
];

export default function BroadcastComposerCard(props: {
  composerRef: React.RefObject<HTMLDivElement | null>;
  editingId: number | null;
  onCancelEdit: () => void;
  title: string;
  setTitle: (v: string) => void;
  message: string;
  setMessage: (v: string) => void;
  type: string;
  setType: (v: string) => void;
  targetAudience: string;
  setTargetAudience: (v: string) => void;
  durationHours: string;
  setDurationHours: (v: string) => void;
  ctaText: string;
  setCtaText: (v: string) => void;
  ctaLink: string;
  setCtaLink: (v: string) => void;
  customCtaTextMode: boolean;
  setCustomCtaTextMode: (v: boolean) => void;
  customCtaLinkMode: boolean;
  setCustomCtaLinkMode: (v: boolean) => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const {
    composerRef,
    editingId,
    onCancelEdit,
    title,
    setTitle,
    message,
    setMessage,
    type,
    setType,
    targetAudience,
    setTargetAudience,
    durationHours,
    setDurationHours,
    ctaText,
    setCtaText,
    ctaLink,
    setCtaLink,
    customCtaTextMode,
    setCustomCtaTextMode,
    customCtaLinkMode,
    setCustomCtaLinkMode,
    submitting,
    onSubmit,
  } = props;

  const meta = getBroadcastTypeMeta(type);
  const MetaIcon = meta.icon;
  const audienceLabel =
    AUDIENCE_OPTS.find((a) => a.value === targetAudience)?.label ||
    "Toți vizitatorii";
  const durationLabel =
    DURATION_OPTS.find((d) => d.value === durationHours)?.label || "24 ore";

  return (
    <div
      ref={composerRef}
      className="overflow-hidden rounded-[28px] bg-white border border-slate-200/85 shadow-[0_24px_64px_-26px_rgba(19,52,102,0.18)]"
    >
      <div className="grid grid-cols-1 xl:grid-cols-12">
        {/* ── LEFT 7 COLS: COASTAL BROADCAST COMPOSER ── */}
        <div className="xl:col-span-7 p-4 sm:p-8 bg-white border-b xl:border-b-0 xl:border-r border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 sm:pb-5 sm:mb-6 border-b border-slate-100">
            {/* Pe telefon: iconița lângă titlu și etichetă, descrierea dedesubt pe toată lățimea. */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-3 sm:gap-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white flex items-center justify-center shrink-0 shadow-[0_10px_22px_-8px_rgba(2,132,199,0.5)]">
                {editingId !== null ? <Pencil size={18} /> : <Send size={18} />}
              </div>
              <div className="contents sm:block">
                <div className="flex-1 min-w-0 flex flex-col items-start gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-[#0f2950] m-0">
                    {editingId !== null
                      ? `Editează notificarea #${editingId}`
                      : "Compune notificare nouă"}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Transmisie instantă
                  </span>
                </div>
                <p className="w-full text-[12.5px] text-slate-500 !mt-2.5 sm:!mt-0.5 m-0">
                  Apare imediat pe ecranele oaspeților prin WebSocket live
                </p>
              </div>
            </div>

            {editingId !== null && (
              <button
                type="button"
                onClick={onCancelEdit}
                className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-[12px] font-bold text-slate-600 transition cursor-pointer"
              >
                Anulează editarea
              </button>
            )}
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {/* Title */}
            <div className="rounded-2xl border border-slate-200/90 bg-sky-50/35 p-3.5 sm:p-4 focus-within:bg-white focus-within:border-[#0284c7] focus-within:ring-4 focus-within:ring-[#0284c7]/10 transition">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#0369a1]">
                  Titlu alertă *
                </label>
                <span className="text-[10.5px] font-bold text-slate-400 tabular-nums">
                  {title.length}/60
                </span>
              </div>
              <input
                type="text"
                required
                maxLength={60}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Cină cu muzică live pe ponton"
                className="w-full bg-transparent text-[14.5px] font-bold text-[#0f2950] outline-none placeholder:text-slate-400 placeholder:font-normal"
              />
            </div>

            {/* Message */}
            <div className="rounded-2xl border border-slate-200/90 bg-sky-50/35 p-3.5 sm:p-4 focus-within:bg-white focus-within:border-[#0284c7] focus-within:ring-4 focus-within:ring-[#0284c7]/10 transition">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#0369a1]">
                  Mesaj detaliat *
                </label>
                <span className="text-[10.5px] font-bold text-slate-400 tabular-nums">
                  {message.length}/250
                </span>
              </div>
              <textarea
                required
                rows={3}
                maxLength={250}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Descrieți oferta sau anunțul pe scurt pentru oaspeți..."
                className="w-full bg-transparent text-[13.5px] font-medium text-[#0f2950] outline-none placeholder:text-slate-400 placeholder:font-normal resize-none leading-relaxed"
              />
            </div>

            {/* Chromatic Type Selector */}
            <div>
              <span className="block text-[10.5px] font-bold uppercase tracking-[0.15em] text-slate-400 mb-2">
                Tip notificare
              </span>
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                {TYPE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const isSel = type === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setType(opt.key)}
                      className={`h-15 sm:h-11 min-w-0 rounded-xl border text-[11px] sm:text-[12.5px] font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition cursor-pointer ${
                        isSel
                          ? opt.activeCls
                          : "bg-white border-slate-200/90 text-slate-600 hover:bg-sky-50/50 hover:border-sky-200"
                      }`}
                    >
                      <Icon
                        size={14.5}
                        className={isSel ? opt.iconActive : "text-slate-400"}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Audience & Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <BroadcastCustomSelect
                label="Public țintă"
                icon={<Users size={15.5} />}
                iconBgCls="bg-sky-50 text-[#0284c7] border border-sky-200/75"
                value={targetAudience}
                options={AUDIENCE_OPTS}
                onChange={setTargetAudience}
              />
              <BroadcastCustomSelect
                label="Valabilitate"
                icon={<Clock size={15.5} />}
                iconBgCls="bg-sky-50 text-[#0284c7] border border-sky-200/75"
                value={durationHours}
                options={DURATION_OPTS}
                onChange={setDurationHours}
              />
            </div>

            {/* Optional CTA Dock */}
            <div className="rounded-2xl border border-sky-100 bg-sky-50/45 p-3 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#0369a1]">
                  Buton interactiv (CTA opțional)
                </span>
                <span className="text-[11px] text-slate-400">
                  Apare pe bannerul plutitor al oaspetelui
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <BroadcastCustomSelect
                    label="Text buton"
                    icon={<ExternalLink size={15} />}
                    iconBgCls="bg-white text-[#0284c7] border border-sky-200/75"
                    value={customCtaTextMode ? "__custom__" : ctaText}
                    options={CTA_TEXT_OPTS}
                    onChange={(v) => {
                      if (v === "__custom__") setCustomCtaTextMode(true);
                      else {
                        setCustomCtaTextMode(false);
                        setCtaText(v);
                      }
                    }}
                  />
                  {customCtaTextMode && (
                    <input
                      type="text"
                      value={ctaText}
                      onChange={(e) => setCtaText(e.target.value)}
                      placeholder="Scrie textul butonului..."
                      className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0f2950] outline-none focus:border-[#0284c7]"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <BroadcastCustomSelect
                    label="Link destinație"
                    icon={<Link2 size={15} />}
                    iconBgCls="bg-white text-[#0284c7] border border-sky-200/75"
                    value={customCtaLinkMode ? "__custom__" : ctaLink}
                    options={CTA_LINK_OPTS}
                    onChange={(v) => {
                      if (v === "__custom__") setCustomCtaLinkMode(true);
                      else {
                        setCustomCtaLinkMode(false);
                        setCtaLink(v);
                      }
                    }}
                  />
                  {customCtaLinkMode && (
                    <input
                      type="text"
                      value={ctaLink}
                      onChange={(e) => setCtaLink(e.target.value)}
                      placeholder="Ex: /places sau https://..."
                      className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0f2950] outline-none focus:border-[#0284c7]"
                    />
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group w-full h-12 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] text-white font-bold text-[13px] shadow-[0_14px_30px_-10px_rgba(2,132,199,0.55)] flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50 border-none"
            >
              <Send size={15} className="text-sky-200" />
              <span>
                {submitting
                  ? "Se transmite..."
                  : editingId !== null
                    ? "Salvează modificările"
                    : "Transmite acum către oaspeți"}
              </span>
              <ArrowRight
                size={15}
                className="text-sky-200 group-hover:translate-x-1 transition-transform"
              />
            </button>
          </form>
        </div>

        {/* ── RIGHT 5 COLS: REALISTIC TWILIGHT COASTAL LIVE PREVIEW STAGE ── */}
        <div className="xl:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#081c3b] via-[#0f2d5c] to-[#0c4a6e] p-4 sm:p-8 flex flex-col justify-between text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 w-56 h-56 rounded-full bg-sky-400/20 blur-3xl"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 500 400"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
          >
            <path
              d="M-30,280 C120,210 260,330 530,240"
              stroke="#7dd3fc"
              strokeWidth="1.3"
            />
          </svg>

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/12 border border-white/20 text-sky-200">
                  <Eye size={15} />
                </span>
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[17px] font-extrabold text-white m-0">
                  Previzualizare live
                </h3>
              </div>
              <span className="hidden min-[375px]:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-emerald-400/18 border border-emerald-300/35 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live preview
              </span>
            </div>
            <p className="text-[12.5px] text-sky-100/75 mb-4 sm:mb-6 m-0">
              Așa apare bannerul plutitor pe ecranul oaspeților Hotel Radu:
            </p>

            {/* Frosted mini browser header */}
            <div className="rounded-t-2xl border border-b-0 border-white/15 bg-white/[0.06] backdrop-blur-md px-3.5 py-2 flex items-center justify-between text-[10.5px] text-sky-200/75">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-white/30" />
                <span className="h-2 w-2 rounded-full bg-white/30" />
                <span className="h-2 w-2 rounded-full bg-white/30" />
              </div>
              <span className="font-mono tracking-wide">hotelradu.ro</span>
              <span className="text-[9.5px] uppercase tracking-wider text-sky-300">
                Ecran oaspete
              </span>
            </div>

            {/* Preview Viewport Frame */}
            <div className="rounded-b-2xl border border-white/15 bg-[#06142c]/45 p-2.5 sm:p-5 backdrop-blur-sm">
              {/* Actual Guest Floating Notification Banner Replica */}
              <div
                className="relative rounded-[22px] border bg-white p-3.5 sm:p-5 shadow-[0_24px_56px_-14px_rgba(2,8,20,0.65)] overflow-hidden text-[#0f2950]"
                style={{ borderColor: meta.borderHex }}
              >
                <div
                  className={`absolute top-0 left-0 right-0 h-[3.5px] ${meta.accentBarCls}`}
                />
                <div className="flex items-start gap-2.5 sm:gap-3.5 pt-0.5">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 ${meta.solidTileCls}`}
                  >
                    <MetaIcon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.12em] border ${meta.pillCls}`}
                        >
                          {meta.label}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Hotel Radu
                        </span>
                      </div>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-400 shrink-0">
                        <X size={12} />
                      </span>
                    </div>

                    {/* <p>, nu <h4>: regula .admin-shell .text-white h4 l-ar face alb pe cardul alb. */}
                    <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15.5px] font-extrabold text-[#0f2950] leading-snug break-words m-0">
                      {title.trim() || "Titlul notificării va apărea aici"}
                    </p>
                    <p className="mt-1.5 text-[12.5px] text-slate-500 leading-relaxed break-words m-0">
                      {message.trim() ||
                        "Mesajul detaliat cu invitația la restaurant, oferta la bar sau anunțul recepției va fi afișat elegant."}
                    </p>

                    <div className="mt-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-bold tracking-wide ${meta.ctaBtnCls}`}
                      >
                        <span>{ctaText || "Vezi detalii"}</span>
                        <ArrowRight size={12.5} />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Countdown preview bar */}
                <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-slate-100">
                  <div className={`h-full w-2/3 ${meta.accentBarCls}`} />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom live delivery summary */}
          <div className="relative z-10 mt-4 sm:mt-6 pt-4 border-t border-white/15 grid grid-cols-2 gap-3 text-[11.5px]">
            <div className="rounded-xl bg-white/8 border border-white/12 px-3.5 py-2.5">
              <span className="block text-[9.5px] font-bold uppercase tracking-[0.15em] text-sky-200/75">
                Audiență
              </span>
              <span className="block mt-0.5 font-semibold text-white sm:truncate">
                {audienceLabel}
              </span>
            </div>
            <div className="rounded-xl bg-white/8 border border-white/12 px-3.5 py-2.5">
              <span className="block text-[9.5px] font-bold uppercase tracking-[0.15em] text-sky-200/75">
                Valabilitate
              </span>
              <span className="block mt-0.5 font-semibold text-white sm:truncate">
                {durationLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
