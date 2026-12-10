import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Mail,
  Radio,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import BroadcastComposerCard from "./broadcast/BroadcastComposerCard";
import BroadcastLogsTable from "./broadcast/BroadcastLogsTable";
import {
  PRESET_CTA_LINKS,
  PRESET_CTA_TEXTS,
  PRESET_TEMPLATES,
  type BroadcastItem,
} from "./broadcast/broadcastTypes";

interface BroadcastTabProps {
  onNavigateToEmailStudio?: () => void;
}

export default function BroadcastTab({
  onNavigateToEmailStudio,
}: BroadcastTabProps = {}) {
  const { toast } = useToast();
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const composerRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<string>("offer");
  const [targetAudience, setTargetAudience] = useState("all");
  const [priority, setPriority] = useState("normal");
  const [ctaText, setCtaText] = useState("");
  const [ctaLink, setCtaLink] = useState("");
  const [customCtaTextMode, setCustomCtaTextMode] = useState(false);
  const [customCtaLinkMode, setCustomCtaLinkMode] = useState(false);
  const [durationHours, setDurationHours] = useState("24");

  const loadBroadcasts = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const data = await apiFetch<BroadcastItem[]>("/admin/broadcasts");
        setBroadcasts(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!silent)
          toast((err as Error)?.message || "Nu s-au putut încărca notificările.", "error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    void loadBroadcasts();
  }, [loadBroadcasts]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => void loadBroadcasts(true),
  });

  const handleApplyPreset = (p: (typeof PRESET_TEMPLATES)[0]) => {
    setTitle(p.title);
    setMessage(p.message);
    setType(p.type);
    setTargetAudience(p.target_audience);
    setCtaText(p.cta_text);
    setCtaLink(p.cta_link);
    setCustomCtaTextMode(
      Boolean(p.cta_text && !PRESET_CTA_TEXTS.includes(p.cta_text)),
    );
    setCustomCtaLinkMode(
      Boolean(p.cta_link && !PRESET_CTA_LINKS.includes(p.cta_link)),
    );
    setPriority(p.priority);
    toast(`Șablonul «${p.name}» a fost încărcat în formular.`, "success");
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleStartEdit = (b: BroadcastItem) => {
    setEditingId(b.id);
    setTitle(b.title || "");
    setMessage(b.message || "");
    setType(b.type || "offer");
    setTargetAudience(b.target_audience || "all");
    setPriority(b.priority || "normal");
    const nextCtaText = b.cta_text || "";
    const nextCtaLink = b.cta_link || "";
    setCtaText(nextCtaText);
    setCtaLink(nextCtaLink);
    setCustomCtaTextMode(
      Boolean(nextCtaText && !PRESET_CTA_TEXTS.includes(nextCtaText)),
    );
    setCustomCtaLinkMode(
      Boolean(nextCtaLink && !PRESET_CTA_LINKS.includes(nextCtaLink)),
    );
    setDurationHours(b.expires_at ? "24" : "never");
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setMessage("");
    setType("offer");
    setTargetAudience("all");
    setPriority("normal");
    setCtaText("");
    setCtaLink("");
    setCustomCtaTextMode(false);
    setCustomCtaLinkMode(false);
    setDurationHours("24");
  };

  const handleCreateBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast("Titlul și mesajul sunt obligatorii.", "error");
      return;
    }
    setSubmitting(true);
    try {
      let expires_at: string | null = null;
      if (durationHours !== "never") {
        const h = parseInt(durationHours, 10);
        if (!isNaN(h) && h > 0)
          expires_at = new Date(Date.now() + h * 3600 * 1000).toISOString();
      }
      const payload = {
        title: title.trim(),
        message: message.trim(),
        type,
        target_audience: targetAudience,
        priority,
        cta_text: ctaText.trim() || null,
        cta_link: ctaLink.trim() || null,
        expires_at,
      };
      if (editingId !== null) {
        const updated = await apiFetch<BroadcastItem>(
          `/admin/broadcasts/${editingId}`,
          { method: "PUT", body: JSON.stringify(payload) },
        );
        toast("Notificarea a fost actualizată live!", "success");
        setBroadcasts((prev) =>
          prev.map((b) => (b.id === editingId ? updated : b)),
        );
        handleCancelEdit();
      } else {
        const res = await apiFetch<BroadcastItem>("/admin/broadcasts", {
          method: "POST",
          body: JSON.stringify({ ...payload, is_active: true }),
        });
        toast("Notificarea a fost transmisă live tuturor oaspeților!", "success");
        setBroadcasts((prev) => [res, ...prev.filter((b) => b.id !== res.id)]);
        setTitle("");
        setMessage("");
        setCtaText("");
        setCtaLink("");
      }
    } catch (err) {
      toast((err as Error)?.message || "Eroare la salvarea notificării.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      const updated = await apiFetch<BroadcastItem>(
        `/admin/broadcasts/${id}/toggle`,
        { method: "PATCH" },
      );
      setBroadcasts((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, is_active: updated.is_active } : b,
        ),
      );
      toast(
        updated.is_active
          ? "Notificarea a fost reactivată live."
          : "Notificarea a fost dezactivată.",
        "success",
      );
    } catch (err) {
      toast((err as Error)?.message || "Eroare la comutarea statusului.", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Sigur doriți să ștergeți definitiv această notificare?"))
      return;
    try {
      await apiFetch(`/admin/broadcasts/${id}`, { method: "DELETE" });
      setBroadcasts((prev) => prev.filter((b) => b.id !== id));
      toast("Notificarea a fost ștearsă.", "success");
    } catch (err) {
      toast((err as Error)?.message || "Eroare la ștergerea notificării.", "error");
    }
  };

  const activeCount = broadcasts.filter((b) => b.is_active).length;

  return (
    <div className="space-y-7">
      {/* ── TWILIGHT COASTAL BROADCAST STUDIO BANNER ── */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#081c3b] via-[#0f2d5c] to-[#0c4a6e] p-6 sm:p-8 text-white shadow-[0_24px_60px_-24px_rgba(8,28,59,0.55)] border border-[#2a5aa0]/35">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 right-[4%] w-72 h-72 rounded-full bg-sky-400/22 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-10 w-64 h-64 rounded-full bg-cyan-300/15 blur-3xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 220"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]"
        >
          <path
            d="M-40,145 C220,65 460,215 740,120 C880,75 960,125 1040,95"
            stroke="#7dd3fc"
            strokeWidth="1.4"
          />
          <path
            d="M-40,185 C240,105 480,255 760,160 C900,115 980,165 1060,135"
            stroke="#ffffff"
            strokeWidth="0.9"
            opacity="0.6"
          />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-[620px]">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-3.5 py-1 mb-3.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10.5px] font-bold tracking-[0.2em] uppercase text-sky-200">
                Comunicare Live · WebSocket Real-Time
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.65rem,3vw,2.35rem)] font-extrabold text-white leading-[1.1] tracking-[-0.03em] m-0">
              Centru de{" "}
              <span className="bg-gradient-to-r from-sky-200 via-white to-sky-300 bg-clip-text text-transparent">
                Notificări & Alerte Live
              </span>
            </h2>
            <p className="mt-2.5 text-[14px] text-white/75 font-light leading-relaxed m-0">
              Trimite oferte speciale, invitații la evenimente sau anunțuri
              importante. Mesajele apar instant pe ecranele oaspeților conectați
              la platforma Hotel Radu.
            </p>
          </div>

          {/* Right Live KPI Pills + Email Studio Shortcut */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2.5 rounded-2xl border border-emerald-300/30 bg-emerald-400/12 backdrop-blur-md px-4 py-2.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <div className="leading-tight">
                <span className="block text-[9.5px] font-bold uppercase tracking-[0.16em] text-emerald-200/80">
                  Live acum
                </span>
                <span className="block text-[14px] font-extrabold text-white tabular-nums">
                  {activeCount} {activeCount === 1 ? "alertă" : "alerte"}
                </span>
              </div>
            </div>

            <div className="inline-flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md px-4 py-2.5">
              <Radio size={15} className="text-sky-300" />
              <div className="leading-tight">
                <span className="block text-[9.5px] font-bold uppercase tracking-[0.16em] text-sky-200/80">
                  Total emise
                </span>
                <span className="block text-[14px] font-extrabold text-white tabular-nums">
                  {broadcasts.length}
                </span>
              </div>
            </div>

            {onNavigateToEmailStudio && (
              <button
                type="button"
                onClick={onNavigateToEmailStudio}
                className="group inline-flex items-center gap-2 rounded-2xl bg-white hover:bg-sky-50 px-4 py-3 text-[12.5px] font-bold text-[#0f2950] shadow-[0_12px_28px_-10px_rgba(2,8,20,0.55)] transition-all cursor-pointer border-none"
              >
                <Mail size={14.5} className="text-[#0284c7]" />
                <span>Email Studio</span>
                <ArrowRight
                  size={13.5}
                  className="text-[#0284c7] transition-transform group-hover:translate-x-0.5"
                />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── 4 CHROMATIC BOUTIQUE QUICK-TEMPLATE CARDS ── */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="inline-flex items-center gap-2.5">
            <span className="h-[2px] w-5 rounded-full bg-[#0284c7]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0369a1]">
              Șabloane rapide de marketing
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200/80 px-3 py-1 text-[11px] font-bold text-[#0369a1]">
            <Sparkles size={12} className="text-[#0284c7]" />
            <span>4 șabloane gata de transmis</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRESET_TEMPLATES.map((p) => {
            const Icon = p.icon;
            const isCurrent = title === p.title && message === p.message;
            return (
              <div
                key={p.name}
                onClick={() => handleApplyPreset(p)}
                className={`group relative overflow-hidden rounded-[24px] bg-white border shadow-[0_18px_42px_-24px_rgba(19,52,102,0.16)] flex flex-col justify-between transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:shadow-[0_26px_54px_-22px_rgba(19,52,102,0.22)] ${
                  isCurrent
                    ? p.ringActiveCls
                    : "border-slate-200/85 hover:border-sky-300"
                }`}
              >
                {/* Soft ambient color glow + ghost numeral */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full ${p.glowCls} blur-2xl`}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute right-4 top-3 !font-['Plus_Jakarta_Sans',sans-serif] text-[48px] font-black leading-none text-[#0f2950] opacity-[0.04]"
                >
                  {p.num}
                </span>

                <div className="relative z-10 p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${p.iconTileCls}`}
                      >
                        <Icon size={18} />
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${p.badgeCls}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${p.dotCls}`} />
                        {p.badge}
                      </span>
                    </div>

                    <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-[#0f2950] leading-snug m-0">
                      {p.name}
                    </h4>
                    <p className="text-[12.5px] text-slate-500 line-clamp-2 mt-1.5 leading-relaxed m-0">
                      {p.message}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11.5px] font-bold">
                    <span className={p.linkCls}>
                      {isCurrent ? "Șablon aplicat" : "Aplică șablon →"}
                    </span>
                    {isCurrent && (
                      <span className="w-5 h-5 rounded-full bg-[#0284c7] text-white flex items-center justify-center shadow-xs">
                        <Check size={11} strokeWidth={3} />
                      </span>
                    )}
                  </div>
                </div>

                {/* Signature chromatic bottom bar */}
                <div
                  aria-hidden="true"
                  className={`h-[3px] w-full bg-gradient-to-r ${p.bottomBarCls}`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* ── SPLIT COMPOSER + LIVE COASTAL PREVIEW ── */}
      <BroadcastComposerCard
        composerRef={composerRef}
        editingId={editingId}
        onCancelEdit={handleCancelEdit}
        title={title}
        setTitle={setTitle}
        message={message}
        setMessage={setMessage}
        type={type}
        setType={setType}
        targetAudience={targetAudience}
        setTargetAudience={setTargetAudience}
        durationHours={durationHours}
        setDurationHours={setDurationHours}
        ctaText={ctaText}
        setCtaText={setCtaText}
        ctaLink={ctaLink}
        setCtaLink={setCtaLink}
        customCtaTextMode={customCtaTextMode}
        setCustomCtaTextMode={setCustomCtaTextMode}
        customCtaLinkMode={customCtaLinkMode}
        setCustomCtaLinkMode={setCustomCtaLinkMode}
        submitting={submitting}
        onSubmit={handleCreateBroadcast}
      />

      {/* ── BROADCAST LOGS TABLE ── */}
      <BroadcastLogsTable
        broadcasts={broadcasts}
        onToggle={handleToggle}
        onStartEdit={handleStartEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}
