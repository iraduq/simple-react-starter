import React, { useEffect, useRef, useState } from "react";
import { Check, Mail, RefreshCw } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import { Badge, Button, Card, GhostButton, SectionHeader } from "./ui";
import BroadcastComposerCard from "./broadcast/BroadcastComposerCard";
import BroadcastLogsTable from "./broadcast/BroadcastLogsTable";
import { PRESET_CTA_LINKS, PRESET_CTA_TEXTS, PRESET_TEMPLATES, type BroadcastItem } from "./broadcast/broadcastTypes";

interface BroadcastTabProps {
  onNavigateToEmailStudio?: () => void;
}

export default function BroadcastTab({ onNavigateToEmailStudio }: BroadcastTabProps = {}) {
  const { toast } = useToast();
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [loading, setLoading] = useState(false);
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

  const loadBroadcasts = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<BroadcastItem[]>("/admin/broadcasts");
      setBroadcasts(Array.isArray(data) ? data : []);
    } catch (err: any) {
      toast(err?.message || "Nu s-au putut încărca notificările.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadBroadcasts();
  }, []);

  const handleApplyPreset = (p: (typeof PRESET_TEMPLATES)[0]) => {
    setTitle(p.title);
    setMessage(p.message);
    setType(p.type);
    setTargetAudience(p.target_audience);
    setCtaText(p.cta_text);
    setCtaLink(p.cta_link);
    setCustomCtaTextMode(Boolean(p.cta_text && !PRESET_CTA_TEXTS.includes(p.cta_text)));
    setCustomCtaLinkMode(Boolean(p.cta_link && !PRESET_CTA_LINKS.includes(p.cta_link)));
    setPriority(p.priority);
    toast(`Șablonul «${p.name}» a fost încărcat în formular.`, "success");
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
    setCustomCtaTextMode(Boolean(nextCtaText && !PRESET_CTA_TEXTS.includes(nextCtaText)));
    setCustomCtaLinkMode(Boolean(nextCtaLink && !PRESET_CTA_LINKS.includes(nextCtaLink)));
    setDurationHours(b.expires_at ? "24" : "never");
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCancelEdit = () => {
    setEditingId(null); setTitle(""); setMessage(""); setType("offer");
    setTargetAudience("all"); setPriority("normal"); setCtaText(""); setCtaLink("");
    setCustomCtaTextMode(false); setCustomCtaLinkMode(false); setDurationHours("24");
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
        if (!isNaN(h) && h > 0) expires_at = new Date(Date.now() + h * 3600 * 1000).toISOString();
      }
      const payload = {
        title: title.trim(), message: message.trim(), type, target_audience: targetAudience,
        priority, cta_text: ctaText.trim() || null, cta_link: ctaLink.trim() || null, expires_at,
      };
      if (editingId !== null) {
        const updated = await apiFetch<BroadcastItem>(`/admin/broadcasts/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
        toast("Notificarea a fost actualizată live!", "success");
        setBroadcasts((prev) => prev.map((b) => (b.id === editingId ? updated : b)));
        handleCancelEdit();
      } else {
        const res = await apiFetch<BroadcastItem>("/admin/broadcasts", { method: "POST", body: JSON.stringify({ ...payload, is_active: true }) });
        toast("Notificarea a fost transmisă live tuturor oaspeților!", "success");
        setBroadcasts((prev) => [res, ...prev.filter((b) => b.id !== res.id)]);
        setTitle(""); setMessage(""); setCtaText(""); setCtaLink("");
      }
    } catch (err: any) {
      toast(err?.message || "Eroare la salvarea notificării.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      const updated = await apiFetch<BroadcastItem>(`/admin/broadcasts/${id}/toggle`, { method: "PATCH" });
      setBroadcasts((prev) => prev.map((b) => (b.id === id ? { ...b, is_active: updated.is_active } : b)));
      toast(updated.is_active ? "Notificarea a fost reactivată live." : "Notificarea a fost dezactivată.", "success");
    } catch (err: any) { toast(err?.message || "Eroare la comutarea statusului.", "error"); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Sigur doriți să ștergeți definitiv această notificare?")) return;
    try {
      await apiFetch(`/admin/broadcasts/${id}`, { method: "DELETE" });
      setBroadcasts((prev) => prev.filter((b) => b.id !== id));
      toast("Notificarea a fost ștearsă.", "success");
    } catch (err: any) { toast(err?.message || "Eroare la ștergerea notificării.", "error"); }
  };

  const activeCount = broadcasts.filter((b) => b.is_active).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Comunicare live și marketing"
        title="Centru de notificări push și mesaje live"
        description="Trimite oferte speciale, invitații la evenimente sau anunțuri importante. Notificările apar instant pe ecranele oaspeților prin conexiune WebSocket în timp real."
        actions={<div className="flex items-center gap-3 shrink-0 flex-wrap">{onNavigateToEmailStudio && <Button size="sm" variant="primary" onClick={onNavigateToEmailStudio}><Mail size={13} className="text-white" /><span>Modele Email →</span></Button>}<Badge tone="green"><span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45] animate-pulse inline-block mr-1.5" /><span>{activeCount} alerte active</span></Badge><GhostButton size="sm" onClick={loadBroadcasts} disabled={loading} title="Reîmprospătează"><RefreshCw size={13} className={loading ? "animate-spin" : ""} /></GhostButton></div>}
      />

      <div>
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
            Șabloane rapide de marketing (apasă pentru pre-completare automată)
          </span>
          <Badge tone="green">4 șabloane gata de trimis</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRESET_TEMPLATES.map((p, idx) => {
            const Icon = p.icon;
            const isCurrent = title === p.title && message === p.message;
            const cardThemes = [
              { bar: "from-amber-500 to-orange-500", iconCls: "bg-orange-50 border-orange-200/80 text-orange-600", badgeCls: "bg-orange-50 border-orange-200/80 text-orange-700" },
              { bar: "from-rose-500 to-pink-500", iconCls: "bg-rose-50 border-rose-200/80 text-rose-600", badgeCls: "bg-rose-50 border-rose-200/80 text-rose-700" },
              { bar: "from-emerald-500 to-teal-500", iconCls: "bg-emerald-50 border-emerald-200/80 text-emerald-600", badgeCls: "bg-emerald-50 border-emerald-200/80 text-emerald-700" },
              { bar: "from-sky-500 to-indigo-500", iconCls: "bg-sky-50 border-sky-200/80 text-sky-600", badgeCls: "bg-sky-50 border-sky-200/80 text-sky-700" },
            ];
            const theme = cardThemes[idx % cardThemes.length];
            return (
              <Card key={p.name} className={`relative overflow-hidden border-slate-200/80 shadow-xs flex flex-col justify-between transition-all cursor-pointer ${isCurrent ? "border-indigo-400 ring-4 ring-indigo-500/10" : "hover:border-slate-300 hover:shadow-[0_12px_28px_rgba(13,44,92,0.07)]"}`}>
                <div className={`h-1 w-full bg-gradient-to-r ${theme.bar}`} />
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div onClick={() => handleApplyPreset(p)}>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${theme.iconCls}`}>
                        <Icon size={18} />
                      </div>
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${theme.badgeCls}`}>
                        {p.badge}
                      </span>
                    </div>
                    <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-snug">{p.name}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">{p.message}</p>
                  </div>
                  <button type="button" onClick={() => handleApplyPreset(p)} className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer">
                    <span>{isCurrent ? "Șablon aplicat" : "Aplică șablon →"}</span>
                    {isCurrent && (
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                        <Check size={11} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <BroadcastComposerCard
        composerRef={composerRef} editingId={editingId} onCancelEdit={handleCancelEdit}
        title={title} setTitle={setTitle} message={message} setMessage={setMessage}
        type={type} setType={setType} targetAudience={targetAudience} setTargetAudience={setTargetAudience}
        durationHours={durationHours} setDurationHours={setDurationHours}
        ctaText={ctaText} setCtaText={setCtaText} ctaLink={ctaLink} setCtaLink={setCtaLink}
        customCtaTextMode={customCtaTextMode} setCustomCtaTextMode={setCustomCtaTextMode}
        customCtaLinkMode={customCtaLinkMode} setCustomCtaLinkMode={setCustomCtaLinkMode}
        submitting={submitting} onSubmit={handleCreateBroadcast}
      />

      <BroadcastLogsTable broadcasts={broadcasts} onToggle={handleToggle} onStartEdit={handleStartEdit} onDelete={handleDelete} />
    </div>
  );
}
