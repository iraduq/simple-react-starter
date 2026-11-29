import React from "react";
import { Code2, Eye, LayoutTemplate, Mail, Megaphone, Monitor, Palette, RotateCcw, Save, Send, Smartphone, Sparkles, Type } from "lucide-react";
import { Badge, GhostButton } from "../ui";
import { MERGE_TAGS, TEMPLATE_METAS, type EmailTemplateItem, type VisualConfig } from "./emailStudioTypes";
import { renderPreviewHtml, replaceVars } from "./emailStudioGenerator";

export default function EmailStudioWorkspace(props: {
  activeTemplate: EmailTemplateItem;
  subject: string; setSubject: (s: string) => void;
  htmlContent: string; setHtmlContent: (h: string) => void;
  visualConfig: VisualConfig;
  updateVisualField: <K extends keyof VisualConfig>(key: K, value: VisualConfig[K]) => void;
  mode: "visual" | "html"; setMode: (m: "visual" | "html") => void;
  device: "desktop" | "mobile"; setDevice: (d: "desktop" | "mobile") => void;
  saving: boolean;
  onSave: () => void;
  onReset: () => void;
  onOpenTest: () => void;
  onOpenCampaign: () => void;
  onInsertMergeTag: (tag: string) => void;
}) {
  const {
    activeTemplate, subject, setSubject, htmlContent, setHtmlContent,
    visualConfig, updateVisualField, mode, setMode, device, setDevice,
    saving, onSave, onReset, onOpenTest, onOpenCampaign, onInsertMergeTag,
  } = props;

  const activeMeta = TEMPLATE_METAS[activeTemplate.slug];
  const renderedPreview = renderPreviewHtml(htmlContent, device === "mobile");
  const isNewsletter = ["newsletter_campaign", "seasonal_campaign", "newsletter_welcome"].includes(activeTemplate.slug);
  const inpCls = "w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-xs font-extrabold text-slate-900 outline-none focus:border-blue-500/60 focus:ring-4 focus:ring-blue-500/10 transition";

  return (
    <div className="rounded-[28px] bg-white border border-slate-200/90 shadow-[0_16px_48px_-12px_rgba(15,23,42,0.07)]">
      {/* Top White Bar (fără bara bleumarin închisă) */}
      <div className="p-6 sm:p-7 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200/70 text-[#0d2c5c] flex items-center justify-center shrink-0">
            <Mail size={20} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-lg font-extrabold text-slate-900">
                {activeTemplate.name}
              </h3>
              <Badge tone="green">{activeTemplate.slug}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
              <Sparkles size={12} className="text-[#c69a3f] shrink-0" />
              <span><strong>Când se trimite:</strong> {activeMeta?.triggerWhen || activeTemplate.description}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button type="button" onClick={() => setMode("visual")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${mode === "visual" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-900"}`}>
              <LayoutTemplate size={13} /> Designer Vizual
            </button>
            <button type="button" onClick={() => setMode("html")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${mode === "html" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-900"}`}>
              <Code2 size={13} /> Cod HTML
            </button>
          </div>

          {isNewsletter && (
            <button type="button" onClick={onOpenCampaign} className="inline-flex items-center gap-1.5 rounded-xl bg-[#e6f2ea] hover:bg-[#d5eadc] px-3.5 py-2 text-xs font-extrabold text-[#1f6b45] transition cursor-pointer">
              <Megaphone size={13} /> Trimite la Abonați
            </button>
          )}
          <GhostButton size="sm" onClick={onOpenTest}><Send size={13} className="text-[#003580]" /> Trimite Test</GhostButton>
          <GhostButton size="sm" onClick={onReset}><RotateCcw size={13} /> Reset</GhostButton>
          <button type="button" onClick={onSave} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#003580] hover:bg-[#00265c] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition cursor-pointer disabled:opacity-60">
            <Save size={14} /> {saving ? "Se salvează..." : "Salvează"}
          </button>
        </div>
      </div>

      {/* Split Workspace: 6/12 Form + 6/12 Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12">
        <div className="xl:col-span-6 p-6 sm:p-7 space-y-4 border-b xl:border-b-0 xl:border-r border-slate-100">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Type size={13} className="text-[#c69a3f]" /> Subiect Email *
              </span>
              <Badge tone="navy">Apare în Inbox</Badge>
            </div>
            <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className={inpCls} placeholder="ex: Rezervarea #{{booking_code}} e confirmată" />
            <div>
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">Variabile rapide (click pentru inserare în subiect):</span>
              <div className="flex flex-wrap gap-1.5">
                {MERGE_TAGS.map((mt) => (
                  <button key={mt.tag} type="button" onClick={() => onInsertMergeTag(mt.tag)} title={mt.label} className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 px-2 py-0.5 text-[11px] font-bold text-slate-700 hover:text-[#003580] transition cursor-pointer">
                    {mt.tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {mode === "visual" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5"><Palette size={13} className="text-[#c69a3f]" /> Antet și Titlu Email</span>
                  <Badge tone="gold">Header Email</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Etichetă</label>
                    <input value={visualConfig.badgeText} onChange={(e) => updateVisualField("badgeText", e.target.value)} className={inpCls} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Culoare Antet</label>
                    <div className="flex items-center gap-2">
                      <input type="color" value={visualConfig.headerBg} onChange={(e) => updateVisualField("headerBg", e.target.value)} className="h-9 w-11 rounded-lg border border-slate-200 cursor-pointer" />
                      <input value={visualConfig.headerBg} onChange={(e) => updateVisualField("headerBg", e.target.value)} className={inpCls} />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Titlu Principal (Headline)</label>
                  <input value={visualConfig.headline} onChange={(e) => updateVisualField("headline", e.target.value)} className={inpCls} />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-2 shadow-2xs">
                <label className="block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">Textul emailului</label>
                <textarea rows={4} value={visualConfig.bodyText} onChange={(e) => updateVisualField("bodyText", e.target.value)} className={`${inpCls} resize-y font-semibold leading-relaxed`} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-700">Casetă Cod / Sumă</span>
                    <input type="checkbox" checked={visualConfig.hasCodeBox} onChange={(e) => updateVisualField("hasCodeBox", e.target.checked)} className="rounded text-[#003580] cursor-pointer" />
                  </div>
                  {visualConfig.hasCodeBox && (
                    <div className="space-y-2 pt-1">
                      <input value={visualConfig.codeBoxLabel} onChange={(e) => updateVisualField("codeBoxLabel", e.target.value)} placeholder="Titlu casetă" className={inpCls} />
                      <input value={visualConfig.codeBoxValue} onChange={(e) => updateVisualField("codeBoxValue", e.target.value)} placeholder="Valoare" className={inpCls} />
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-700">Buton Acțiune (CTA)</span>
                    <input type="checkbox" checked={visualConfig.hasCtaButton} onChange={(e) => updateVisualField("hasCtaButton", e.target.checked)} className="rounded text-[#003580] cursor-pointer" />
                  </div>
                  {visualConfig.hasCtaButton && (
                    <div className="space-y-2 pt-1">
                      <input value={visualConfig.ctaButtonText} onChange={(e) => updateVisualField("ctaButtonText", e.target.value)} placeholder="Text buton" className={inpCls} />
                      <input value={visualConfig.ctaButtonUrl} onChange={(e) => updateVisualField("ctaButtonUrl", e.target.value)} placeholder="URL destinație" className={inpCls} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between"><span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">Cod HTML Direct</span><Badge tone="muted">HTML5</Badge></div>
              <textarea rows={18} value={htmlContent} onChange={(e) => setHtmlContent(e.target.value)} className="w-full font-mono text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-800 p-3.5 outline-none focus:bg-white focus:border-blue-500 leading-relaxed" />
            </div>
          )}
        </div>

        <div className="xl:col-span-6 p-6 sm:p-7 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:18px_18px] rounded-b-[28px] xl:rounded-r-[28px] xl:rounded-bl-none">
          <div className="bg-white/95 rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center"><Eye size={15} /></div>
                <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-sm font-extrabold text-slate-900">Previzualizare Live Oaspete</span>
              </div>
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button type="button" onClick={() => setDevice("desktop")} className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${device === "desktop" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"}`}><Monitor size={12} /> Desktop</button>
                <button type="button" onClick={() => setDevice("mobile")} className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${device === "mobile" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"}`}><Smartphone size={12} /> Mobil</button>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs space-y-1">
              <div className="flex items-center gap-2 text-slate-500"><span className="font-bold text-slate-800 w-14 shrink-0">De la:</span><span className="truncate">Hotel Radu &lt;contact@hotelradu.ro&gt;</span></div>
              <div className="flex items-center gap-2 text-slate-500"><span className="font-bold text-slate-800 w-14 shrink-0">Subiect:</span><span className="font-extrabold text-slate-900 truncate">{replaceVars(subject)}</span></div>
            </div>

            <div className="flex justify-center bg-slate-100/70 rounded-xl p-3 overflow-hidden">
              <div style={{ width: device === "mobile" ? "375px" : "100%", maxWidth: device === "mobile" ? "375px" : "560px" }}>
                <iframe title="Previzualizare Email" srcDoc={renderedPreview} className="w-full min-h-[540px] rounded-xl border border-slate-200 bg-white shadow-2xs" sandbox="allow-same-origin" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
