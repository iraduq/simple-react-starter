import React from "react";
import { AlertTriangle, ArrowRight, Calendar, Clock, ExternalLink, Eye, Info, Link2, Pencil, Send, Sparkles, Users } from "lucide-react";
import { Badge, GhostButton } from "../ui";
import { BroadcastCustomSelect, getBroadcastTypeMeta } from "./broadcastTypes";

const TYPE_OPTIONS = [
  { key: "offer", label: "Ofertă", icon: Sparkles, activeCls: "bg-gradient-to-r from-amber-500 to-orange-600 border-amber-500 text-white shadow-[0_8px_18px_-4px_rgba(245,158,11,0.45)]", idleCls: "bg-amber-50/70 border-amber-200 text-amber-800 hover:bg-amber-100/80" },
  { key: "event", label: "Eveniment", icon: Calendar, activeCls: "bg-gradient-to-r from-indigo-600 to-violet-600 border-indigo-600 text-white shadow-[0_8px_18px_-4px_rgba(79,70,229,0.45)]", idleCls: "bg-indigo-50/70 border-indigo-200 text-indigo-800 hover:bg-indigo-100/80" },
  { key: "announcement", label: "Anunț", icon: Info, activeCls: "bg-gradient-to-r from-[#003580] to-blue-600 border-[#003580] text-white shadow-[0_8px_18px_-4px_rgba(0,53,128,0.45)]", idleCls: "bg-blue-50/70 border-blue-200 text-[#003580] hover:bg-blue-100/80" },
  { key: "urgent", label: "Urgență", icon: AlertTriangle, activeCls: "bg-gradient-to-r from-[#FF385C] to-rose-600 border-[#FF385C] text-white shadow-[0_8px_18px_-4px_rgba(255,56,92,0.45)]", idleCls: "bg-rose-50/70 border-rose-200 text-[#FF385C] hover:bg-rose-100/80" },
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
  title: string; setTitle: (v: string) => void;
  message: string; setMessage: (v: string) => void;
  type: string; setType: (v: string) => void;
  targetAudience: string; setTargetAudience: (v: string) => void;
  durationHours: string; setDurationHours: (v: string) => void;
  ctaText: string; setCtaText: (v: string) => void;
  ctaLink: string; setCtaLink: (v: string) => void;
  customCtaTextMode: boolean; setCustomCtaTextMode: (v: boolean) => void;
  customCtaLinkMode: boolean; setCustomCtaLinkMode: (v: boolean) => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const {
    composerRef, editingId, onCancelEdit, title, setTitle, message, setMessage,
    type, setType, targetAudience, setTargetAudience, durationHours, setDurationHours,
    ctaText, setCtaText, ctaLink, setCtaLink, customCtaTextMode, setCustomCtaTextMode,
    customCtaLinkMode, setCustomCtaLinkMode, submitting, onSubmit,
  } = props;

  const meta = getBroadcastTypeMeta(type);
  const MetaIcon = meta.icon;

  return (
    <div ref={composerRef} className="rounded-[28px] bg-white border border-slate-200/90 shadow-[0_16px_48px_-12px_rgba(15,23,42,0.08)]">
      <div className="grid grid-cols-1 xl:grid-cols-12">
        <div className="xl:col-span-7 p-7 sm:p-8 bg-white rounded-t-[28px] xl:rounded-l-[28px] xl:rounded-tr-none border-b xl:border-b-0 xl:border-r border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#003580] to-blue-600 text-white shadow-[0_8px_18px_-4px_rgba(0,53,128,0.45)] flex items-center justify-center shrink-0">
                {editingId !== null ? <Pencil size={18} /> : <Send size={18} />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-base font-extrabold text-slate-900">
                    {editingId !== null ? `Editează notificarea #${editingId}` : "Compune notificare nouă"}
                  </span>
                  <Badge tone="green"><span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45] animate-pulse mr-1 inline-block" />Transmisie instantă</Badge>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Notificare live pe site transmisă prin WebSocket</p>
              </div>
            </div>
            {editingId !== null && <GhostButton size="sm" onClick={onCancelEdit}>Anulează editarea</GhostButton>}
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs focus-within:border-blue-500/60 focus-within:ring-4 focus-within:ring-blue-500/10 transition">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700">Titlu alertă *</label>
                <span className="text-[10.5px] font-bold text-slate-400 tabular-nums">{title.length}/60 caractere</span>
              </div>
              <input type="text" required maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Cină cu muzică live pe ponton" className="w-full bg-transparent text-sm font-extrabold text-slate-900 outline-none placeholder:text-slate-400 placeholder:font-medium" />
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs focus-within:border-blue-500/60 focus-within:ring-4 focus-within:ring-blue-500/10 transition">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700">Mesaj detaliat *</label>
                <span className="text-[10.5px] font-bold text-slate-400 tabular-nums">{message.length}/250 caractere</span>
              </div>
              <textarea required rows={3} maxLength={250} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Descrieți oferta sau anunțul pe scurt pentru oaspeți..." className="w-full bg-transparent text-[13px] font-semibold text-slate-800 outline-none placeholder:text-slate-400 placeholder:font-normal resize-none leading-relaxed" />
            </div>

            <div>
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">Tip notificare (alege categoria)</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {TYPE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const isSel = type === opt.key;
                  return (
                    <button key={opt.key} type="button" onClick={() => setType(opt.key)} className={`h-11 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${isSel ? opt.activeCls : opt.idleCls}`}>
                      <Icon size={15} /><span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <BroadcastCustomSelect label="Public țintă" icon={<Users size={16} />} iconBgCls="bg-indigo-50 text-indigo-600 border border-indigo-200/80" value={targetAudience} options={AUDIENCE_OPTS} onChange={setTargetAudience} />
              <BroadcastCustomSelect label="Valabilitate notificare" icon={<Clock size={16} />} iconBgCls="bg-amber-50 text-amber-600 border border-amber-200/80" value={durationHours} options={DURATION_OPTS} onChange={setDurationHours} />
            </div>

            <div className="rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50/40 via-white to-indigo-50/30 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#003580]">Buton interactiv (CTA opțional)</span>
                <span className="rounded-full bg-blue-100/80 px-2.5 py-0.5 text-[10px] font-bold text-[#003580]">Apare pe bannerul oaspetelui</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <BroadcastCustomSelect label="Text buton acțiune" icon={<ExternalLink size={15} />} iconBgCls="bg-emerald-50 text-emerald-600 border border-emerald-200/80" value={customCtaTextMode ? "__custom__" : ctaText} options={CTA_TEXT_OPTS} onChange={(v) => { if (v === "__custom__") setCustomCtaTextMode(true); else { setCustomCtaTextMode(false); setCtaText(v); } }} />
                  {customCtaTextMode && <input type="text" value={ctaText} onChange={(e) => setCtaText(e.target.value)} placeholder="Scrie textul butonului..." className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-900 outline-none focus:border-blue-500" />}
                </div>
                <div className="space-y-2">
                  <BroadcastCustomSelect label="Link destinație CTA" icon={<Link2 size={15} />} iconBgCls="bg-rose-50 text-[#FF385C] border border-rose-200/80" value={customCtaLinkMode ? "__custom__" : ctaLink} options={CTA_LINK_OPTS} onChange={(v) => { if (v === "__custom__") setCustomCtaLinkMode(true); else { setCustomCtaLinkMode(false); setCtaLink(v); } }} />
                  {customCtaLinkMode && <input type="text" value={ctaLink} onChange={(e) => setCtaLink(e.target.value)} placeholder="Ex: /places sau https://..." className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-900 outline-none focus:border-blue-500" />}
                </div>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="w-full h-12 rounded-2xl bg-[#003580] hover:bg-[#00265c] text-white font-extrabold text-xs uppercase tracking-[0.14em] shadow-[0_10px_28px_-6px_rgba(0,53,128,0.45)] flex items-center justify-center gap-2.5 transition cursor-pointer disabled:opacity-50 group">
              <Send size={15} />
              <span>{submitting ? "Se transmite..." : editingId !== null ? "Salvează modificările" : "Transmite acum către oaspeți"}</span>
              <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>

        <div className="xl:col-span-5 p-7 sm:p-8 flex flex-col justify-between bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:18px_18px] rounded-b-[28px] xl:rounded-r-[28px] xl:rounded-bl-none">
          <div className="bg-white/90 backdrop-blur-[2px] rounded-2xl p-1">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                  <Eye size={16} />
                </div>
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">Previzualizare alertă oaspete</h3>
              </div>
              <Badge tone="green"><span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45] animate-pulse mr-1 inline-block" />Live preview</Badge>
            </div>
            <p className="text-xs text-slate-500 mb-6">Așa apare notificarea plutitoare pe site pentru oaspeți și vizitatori:</p>

            <div className="relative rounded-2xl border-2 bg-white p-5 shadow-[0_20px_48px_-12px_rgba(15,23,42,0.14)] overflow-hidden" style={{ borderColor: meta.borderHex }}>
              <div className={`absolute top-0 left-0 right-0 h-1.5 ${meta.accentBarCls}`} />
              <div className="flex items-start gap-3.5 pt-1">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${meta.solidTileCls}`}>
                  <MetaIcon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${meta.pillCls}`}>{meta.label}</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#c69a3f]">Hotel Radu</span>
                  </div>
                  <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-extrabold text-slate-900 leading-snug">{title.trim() || "Titlul notificării va apărea aici"}</h4>
                  <p className="mt-1.5 text-[13px] text-slate-600 leading-relaxed">{message.trim() || "Mesajul detaliat cu invitația la restaurant, oferta la bar sau anunțul recepției va fi afișat elegant."}</p>
                  <div className="mt-4">
                    <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider ${meta.ctaBtnCls}`}>
                      <span>{ctaText || "Rezervă acum"}</span><ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
