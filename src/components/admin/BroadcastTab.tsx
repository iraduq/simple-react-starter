import React, { useEffect, useRef, useState } from "react";
import {
  Radio,
  Sparkles,
  Calendar,
  Info,
  AlertTriangle,
  Send,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  Check,
  Eye,
  RefreshCw,
  Clock,
  Users,
  ExternalLink,
  Flame,
  Wine,
  Waves,
  Mail,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import {
  SectionHeader,
  Card,
  Badge,
  Button,
  PrimaryButton,
  GhostButton,
  inputCls,
} from "./ui";

interface BroadcastItem {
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

const PRESET_TEMPLATES = [
  {
    name: "Cină Festivă pe Ponton",
    badge: "Ofertă Specială",
    badgeTone: "navy" as const,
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
    name: "Happy Hour Beach Bar",
    badge: "Eveniment Resort",
    badgeTone: "navy" as const,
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
    name: "Spa și masaj",
    badge: "Wellness & Spa",
    badgeTone: "green" as const,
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
    name: "Anunț Program Piscină",
    badge: "Program Facilități",
    badgeTone: "muted" as const,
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

interface BroadcastTabProps {
  onNavigateToEmailStudio?: () => void;
}

export default function BroadcastTab({ onNavigateToEmailStudio }: BroadcastTabProps = {}) {
  const { toast } = useToast();
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const PRESET_CTA_TEXTS = [
    "Rezervă o masă",
    "Rezervă Masă",
    "Vezi Meniul Barului",
    "Rezervă la Spa",
    "Facilități Resort",
    "Vezi Camerele",
    "Contactează Recepția",
  ];
  const PRESET_CTA_LINKS = [
    "/places",
    "/facilitati",
    "/camere",
    "/contact",
    "/",
  ];

  // Form State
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
    loadBroadcasts();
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
        if (!isNaN(h) && h > 0) {
          const exp = new Date(Date.now() + h * 3600 * 1000);
          expires_at = exp.toISOString();
        }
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
        const updated = await apiFetch<BroadcastItem>(`/admin/broadcasts/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast("Notificarea a fost actualizată live!", "success");
        setBroadcasts((prev) =>
          prev.map((b) => (b.id === editingId ? updated : b))
        );
        handleCancelEdit();
      } else {
        const res = await apiFetch<BroadcastItem>("/admin/broadcasts", {
          method: "POST",
          body: JSON.stringify({ ...payload, is_active: true }),
        });

        toast("Notificarea a fost transmisă live tuturor oaspeților!", "success");
        setBroadcasts((prev) => [res, ...prev.filter((b) => b.id !== res.id)]);

        // Reset form
        setTitle("");
        setMessage("");
        setCtaText("");
        setCtaLink("");
      }
    } catch (err: any) {
      toast(err?.message || "Eroare la salvarea notificării.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      const updated = await apiFetch<BroadcastItem>(
        `/admin/broadcasts/${id}/toggle`,
        { method: "PATCH" }
      );
      setBroadcasts((prev) =>
        prev.map((b) => (b.id === id ? { ...b, is_active: updated.is_active } : b))
      );
      toast(
        updated.is_active
          ? "Notificarea a fost reactivată live."
          : "Notificarea a fost dezactivată.",
        "success"
      );
    } catch (err: any) {
      toast(err?.message || "Eroare la comutarea statusului.", "error");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Sigur doriți să ștergeți definitiv această notificare?")) return;
    try {
      await apiFetch(`/admin/broadcasts/${id}`, { method: "DELETE" });
      setBroadcasts((prev) => prev.filter((b) => b.id !== id));
      toast("Notificarea a fost ștearsă.", "success");
    } catch (err: any) {
      toast(err?.message || "Eroare la ștergerea notificării.", "error");
    }
  };

  const getTypeBadge = (t: string) => {
    switch (t) {
      case "urgent":
        return {
          badgeCls: "bg-[#fdf2f2] text-[#8c2f39] border-[#fecaca]",
          icon: AlertTriangle,
          label: "Urgență",
        };
      case "event":
        return {
          badgeCls: "bg-[#e0e7ff] text-[#4338ca] border-[#c7d2fe]",
          icon: Calendar,
          label: "Eveniment",
        };
      case "announcement":
        return {
          badgeCls: "bg-[#f0f9ff] text-[#0284c7] border-[#bae6fd]",
          icon: Info,
          label: "Anunț",
        };
      case "offer":
      default:
        return {
          badgeCls: "bg-[#fef3c7] text-[#b45309] border-[#fde68a]",
          icon: Sparkles,
          label: "Ofertă",
        };
    }
  };

  const activeCount = broadcasts.filter((b) => b.is_active).length;

  return (
    <div className="space-y-6">
      {/* ── HEADER ── */}
      <SectionHeader
        eyebrow="Comunicare live și marketing"
        title="Centru de notificări push și mesaje live"
        description="Trimite oferte speciale, invitații la evenimente sau anunțuri importante. Notificările apar instant pe ecranele oaspeților prin conexiune WebSocket în timp real."
        actions={
          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            {onNavigateToEmailStudio && (
              <Button
                size="sm"
                variant="primary"
                onClick={onNavigateToEmailStudio}
              >
                <Mail size={13} className="text-white" />
                <span>Modele Email &rarr;</span>
              </Button>
            )}
            <Badge tone="navy">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0d2c5c] animate-pulse inline-block mr-1.5" />
              <span>{activeCount} alerte active</span>
            </Badge>
            <GhostButton
              size="sm"
              onClick={loadBroadcasts}
              disabled={loading}
              title="Reîmprospătează"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            </GhostButton>
          </div>
        }
      />

      {/* ── PRESETURI RAPIDE ── */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
            Șabloane rapide de marketing (apasă pentru pre-completare automată):
          </div>
          <span className="text-[11px] text-[#4f6280] font-semibold hidden sm:inline-block">
            4 șabloane gata de trimis
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {PRESET_TEMPLATES.map((p) => {
            const Icon = p.icon;
            const isCurrent = title === p.title && message === p.message;
            return (
              <button
                key={p.name}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden ${
                  isCurrent
                    ? "border-[#0d2c5c] bg-[#f0f4f9] ring-2 ring-[#0d2c5c]/15 shadow-sm"
                    : "border-[#e1e8f0] bg-white hover:border-[#0d2c5c] hover:bg-[#f8fafd] hover:shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isCurrent
                          ? "bg-[#0d2c5c] text-white shadow-xs"
                          : "bg-[#f8fafd] text-[#0d2c5c] border border-[#e1e8f0] group-hover:bg-[#eef2f7] group-hover:text-[#0d2c5c]"
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                    <Badge tone={p.badgeTone}>{p.badge}</Badge>
                  </div>

                  <h4 className="text-[13.5px] font-bold text-[#0d2c5c] leading-snug group-hover:text-[#0d2c5c] transition-colors line-clamp-1">
                    {p.name}
                  </h4>
                  <p className="text-[11.5px] text-[#4f6280] line-clamp-2 mt-1.5 leading-relaxed">
                    {p.message}
                  </p>
                </div>

                <div className="mt-3.5 pt-2.5 border-t border-[#eef2f7] flex items-center justify-between text-[10.5px]">
                  <span className="font-semibold uppercase tracking-[0.14em] text-[#0d2c5c] transition-colors">
                    {isCurrent ? "✓ Șablon aplicat" : "Aplică șablon →"}
                  </span>
                  {isCurrent && (
                    <span className="w-4 h-4 rounded-full bg-[#0d2c5c] text-white flex items-center justify-center shrink-0">
                      <Check size={10} />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── GRID: COMPOSER FORM + LIVE PREVIEW ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 items-start">
        {/* COMPOSER CARD */}
        <Card
          className={`p-6 sm:p-7 bg-white rounded-2xl border border-[#d8e2ee] shadow-[0_8px_24px_rgba(13,44,92,0.04)] relative overflow-hidden transition-all ${
            editingId !== null ? "ring-2 ring-[#0d2c5c]/25 border-[#0d2c5c]" : ""
          }`}
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#0d2c5c]" />

          <div ref={composerRef} className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#eef2f7]">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#0d2c5c] text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
                {editingId !== null ? <Pencil size={18} /> : <Send size={18} />}
              </span>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                  {editingId !== null ? "Editare transmisiune" : "Notificare live pe site"}
                </div>
                <h3 className="font-['Outfit',sans-serif] text-[19px] font-bold text-[#0d2c5c] leading-tight mt-0.5">
                  {editingId !== null ? `Editează notificarea #${editingId}` : "Compune notificare nouă"}
                </h3>
              </div>
            </div>
            {editingId !== null ? (
              <GhostButton size="sm" onClick={handleCancelEdit}>
                Anulează editarea
              </GhostButton>
            ) : (
              <Badge tone="navy">Transmisie instantă</Badge>
            )}
          </div>

          <form onSubmit={handleCreateBroadcast} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5 ml-0.5">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                  Titlu alertă *
                </label>
                <span className="text-[10.5px] font-medium text-[#6b7c99]">
                  {title.length}/60 caractere
                </span>
              </div>
              <input
                type="text"
                required
                maxLength={60}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Cină cu muzică live pe ponton"
                className="w-full rounded-xl border border-[#d8e2ee] bg-[#f8fafd] px-4 py-3 text-[13.5px] font-semibold text-[#0d2c5c] outline-none transition-all focus:bg-white focus:border-[#0d2c5c] focus:ring-2 focus:ring-[#0d2c5c]/10 placeholder:text-[#6b7c99] placeholder:font-normal"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5 ml-0.5">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                  Mesaj detaliat *
                </label>
                <span className="text-[10.5px] font-medium text-[#6b7c99]">
                  {message.length}/250 caractere
                </span>
              </div>
              <textarea
                required
                rows={3}
                maxLength={250}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Descrieți oferta sau anunțul pe scurt pentru oaspeți..."
                className="w-full rounded-xl border border-[#d8e2ee] bg-[#f8fafd] px-4 py-3 text-[13px] font-medium text-[#0d2c5c] leading-relaxed outline-none transition-all focus:bg-white focus:border-[#0d2c5c] focus:ring-2 focus:ring-[#0d2c5c]/10 placeholder:text-[#6b7c99] placeholder:font-normal resize-none"
              />
            </div>

            {/* Tip Notificare */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
                Tip notificare
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  {
                    key: "offer",
                    label: "Ofertă",
                    icon: Sparkles,
                    activeCls: "bg-[#d97706] border-[#d97706] text-white shadow-xs ring-2 ring-[#d97706]/20",
                    idleCls: "bg-white border-[#fde68a] text-[#b45309] hover:bg-[#fef3c7]/60",
                  },
                  {
                    key: "event",
                    label: "Eveniment",
                    icon: Calendar,
                    activeCls: "bg-[#4f46e5] border-[#4f46e5] text-white shadow-xs ring-2 ring-[#4f46e5]/20",
                    idleCls: "bg-white border-[#c7d2fe] text-[#4338ca] hover:bg-[#e0e7ff]/60",
                  },
                  {
                    key: "announcement",
                    label: "Anunț",
                    icon: Info,
                    activeCls: "bg-[#0284c7] border-[#0284c7] text-white shadow-xs ring-2 ring-[#0284c7]/20",
                    idleCls: "bg-white border-[#bae6fd] text-[#0284c7] hover:bg-[#f0f9ff]",
                  },
                  {
                    key: "urgent",
                    label: "Urgență",
                    icon: AlertTriangle,
                    activeCls: "bg-[#8c2f39] border-[#8c2f39] text-white shadow-xs ring-2 ring-[#8c2f39]/20",
                    idleCls: "bg-white border-[#fecaca] text-[#8c2f39] hover:bg-[#fdf2f2]",
                  },
                ].map((opt) => {
                  const OptIcon = opt.icon;
                  const isSelected = type === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setType(opt.key)}
                      className={`h-11 rounded-full border text-[10.5px] font-semibold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        isSelected ? opt.activeCls : opt.idleCls
                      }`}
                    >
                      <OptIcon size={13} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Public Țintă & Valabilitate pe 2 coloane */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center gap-1.5 mb-1.5 ml-0.5">
                  <Users size={12} className="text-[#4f6280]" />
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                    Public țintă
                  </label>
                </div>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="w-full rounded-xl border border-[#d8e2ee] bg-[#f8fafd] px-3.5 py-2.5 text-[13px] font-medium text-[#0d2c5c] outline-none transition-all focus:bg-white focus:border-[#0d2c5c] focus:ring-2 focus:ring-[#0d2c5c]/10"
                >
                  <option value="all">Toți vizitatorii și oaspeții</option>
                  <option value="checked_in">Doar oaspeții cazați în prezent</option>
                  <option value="vip">Oaspeți VIP / Membri Club</option>
                </select>
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-1.5 ml-0.5">
                  <Clock size={12} className="text-[#4f6280]" />
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                    Valabilitate notificare
                  </label>
                </div>
                <select
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  className="w-full rounded-xl border border-[#d8e2ee] bg-[#f8fafd] px-3.5 py-2.5 text-[13px] font-medium text-[#0d2c5c] outline-none transition-all focus:bg-white focus:border-[#0d2c5c] focus:ring-2 focus:ring-[#0d2c5c]/10"
                >
                  <option value="2">2 ore (eveniment rapid / promoție)</option>
                  <option value="6">6 ore (după-amiază / seară)</option>
                  <option value="24">24 ore (o zi întreagă)</option>
                  <option value="48">48 ore (weekend)</option>
                  <option value="never">Fără expirare automată</option>
                </select>
              </div>
            </div>

            {/* Panou Secundar Buton CTA */}
            <div className="rounded-2xl border border-[#d8e2ee] bg-[#f8fafd] p-4.5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <ExternalLink size={13} className="text-[#4f6280]" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0d2c5c]">
                    Buton interactiv (CTA opțional)
                  </span>
                </div>
                <span className="text-[10.5px] font-medium text-[#6b7c99]">
                  Apare pe bannerul plutitor al oaspetelui
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#4f6280] mb-1.5 ml-0.5">
                    Text buton acțiune
                  </label>
                  <div className="space-y-2">
                    <select
                      value={customCtaTextMode ? "__custom__" : ctaText}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v === "__custom__") {
                          setCustomCtaTextMode(true);
                        } else {
                          setCustomCtaTextMode(false);
                          setCtaText(v);
                        }
                      }}
                      className="w-full rounded-xl border border-[#d8e2ee] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#0d2c5c] outline-none transition-all focus:border-[#0d2c5c]"
                    >
                      <option value="">Fără buton (doar mesaj informativ)</option>
                      <option value="Rezervă o masă">Rezervă o masă</option>
                      <option value="Rezervă Masă">Rezervă Masă</option>
                      <option value="Vezi Meniul Barului">Vezi Meniul Barului</option>
                      <option value="Rezervă la Spa">Rezervă la Spa</option>
                      <option value="Facilități Resort">Facilități Resort</option>
                      <option value="Vezi Camerele">Vezi Camerele</option>
                      <option value="Contactează Recepția">Contactează Recepția</option>
                      <option value="__custom__">Text personalizat...</option>
                    </select>
                    {customCtaTextMode && (
                      <input
                        type="text"
                        value={ctaText}
                        onChange={(e) => setCtaText(e.target.value)}
                        placeholder="Scrie textul butonului (ex: Înscrie-te)..."
                        className="w-full rounded-xl border border-[#d8e2ee] bg-white px-3.5 py-2 text-[13px] font-medium text-[#0d2c5c] outline-none focus:border-[#0d2c5c] placeholder:text-[#6b7c99]"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#4f6280] mb-1.5 ml-0.5">
                    Link destinație CTA
                  </label>
                  <div className="space-y-2">
                    <select
                      value={customCtaLinkMode ? "__custom__" : ctaLink}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v === "__custom__") {
                          setCustomCtaLinkMode(true);
                        } else {
                          setCustomCtaLinkMode(false);
                          setCtaLink(v);
                        }
                      }}
                      className="w-full rounded-xl border border-[#d8e2ee] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#0d2c5c] outline-none transition-all focus:border-[#0d2c5c]"
                    >
                      <option value="">Fără link</option>
                      <option value="/places">Restaurante, Bar &amp; Room Service (/places)</option>
                      <option value="/facilitati">Facilități Resort &amp; Spa (/facilitati)</option>
                      <option value="/camere">Camere &amp; Rezervări (/camere)</option>
                      <option value="/contact">Contact &amp; Recepție (/contact)</option>
                      <option value="/">Pagina Principală (/)</option>
                      <option value="__custom__">Link personalizat...</option>
                    </select>
                    {customCtaLinkMode && (
                      <input
                        type="text"
                        value={ctaLink}
                        onChange={(e) => setCtaLink(e.target.value)}
                        placeholder="Ex: /places/123 sau https://..."
                        className="w-full rounded-xl border border-[#d8e2ee] bg-white px-3.5 py-2 text-[13px] font-medium text-[#0d2c5c] outline-none focus:border-[#0d2c5c] placeholder:text-[#6b7c99]"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-full bg-[#0d2c5c] hover:bg-[#123a72] text-white text-[11px] font-semibold uppercase tracking-[0.14em] shadow-md flex items-center justify-center gap-2.5 transition active:scale-[0.99] cursor-pointer disabled:opacity-50 mt-4 group"
            >
              <Send size={15} className="text-white group-hover:translate-x-0.5 transition-transform" />
              <span>
                {submitting
                  ? "Se salvează..."
                  : editingId !== null
                    ? "Salvează modificările"
                    : "Transmite acum către oaspeți"}
              </span>
            </button>
          </form>
        </Card>

        {/* LIVE INTERACTIVE PREVIEW */}
        <Card className="p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye size={18} className="text-[#0d2c5c]" />
              <h3 className="font-['Outfit',sans-serif] text-[18px] font-semibold text-[#0d2c5c]">
                Previzualizare alertă oaspete
              </h3>
            </div>
            <Badge tone="green">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45] animate-pulse mr-1.5 inline-block" />
              Live preview
            </Badge>
          </div>
          <p className="text-[13px] font-normal text-[#6b7c99] leading-relaxed">
            Așa apare notificarea plutitoare pe site pentru oaspeți și vizitatori:
          </p>

          {/* Coastal Canvas Preview */}
          <div className="rounded-2xl border border-[#e1e8f0] bg-[#f0f4f9] p-5 sm:p-7 min-h-[280px] flex items-center justify-center relative overflow-hidden">
            <div
              className="w-full max-w-[390px] relative rounded-2xl bg-white p-5 border shadow-[0_16px_40px_rgba(13,44,92,0.10)] overflow-hidden transition-all"
              style={{
                borderColor:
                  type === "urgent"
                    ? "#8c2f39"
                    : type === "event"
                      ? "#4f46e5"
                      : type === "announcement"
                        ? "#0284c7"
                        : "#d97706",
              }}
            >
              {/* Top accent strip */}
              <div
                className={`absolute top-0 left-0 right-0 h-[3.5px] ${
                  type === "urgent"
                    ? "bg-[#8c2f39]"
                    : type === "event"
                      ? "bg-[#4f46e5]"
                      : type === "announcement"
                        ? "bg-[#0284c7]"
                        : "bg-[#d97706]"
                }`}
              />

              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    type === "urgent"
                      ? "bg-[#fdf2f2] text-[#8c2f39] border border-[#fecaca]"
                      : type === "event"
                        ? "bg-[#e0e7ff] text-[#4338ca] border border-[#c7d2fe]"
                        : type === "announcement"
                          ? "bg-[#f0f9ff] text-[#0284c7] border border-[#bae6fd]"
                          : "bg-[#fef3c7] text-[#b45309] border border-[#fde68a]"
                  }`}
                >
                  {type === "urgent" ? (
                    <AlertTriangle size={18} />
                  ) : type === "event" ? (
                    <Calendar size={18} />
                  ) : type === "announcement" ? (
                    <Info size={18} />
                  ) : (
                    <Sparkles size={18} />
                  )}
                </div>

                <div className="flex-1 min-w-0 pr-2">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        type === "urgent"
                          ? "bg-[#fdf2f2] text-[#8c2f39] border-[#fecaca]"
                          : type === "event"
                            ? "bg-[#e0e7ff] text-[#4338ca] border-[#c7d2fe]"
                            : type === "announcement"
                              ? "bg-[#f0f9ff] text-[#0284c7] border-[#bae6fd]"
                              : "bg-[#fef3c7] text-[#b45309] border-[#fde68a]"
                      }`}
                    >
                      {type === "urgent"
                        ? "Notificare urgentă"
                        : type === "event"
                          ? "Eveniment resort"
                          : type === "announcement"
                            ? "Anunț important"
                            : "Ofertă specială"}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#94a3b8]">
                      Hotel Radu
                    </span>
                  </div>

                  <h4 className="font-['Outfit',sans-serif] text-[16px] font-bold text-[#0d2c5c] leading-snug">
                    {title.trim() || "Titlul notificării va apărea aici"}
                  </h4>
                  <p className="mt-1 text-[13px] font-normal text-[#4f6280] leading-relaxed line-clamp-3">
                    {message.trim() ||
                      "Mesajul detaliat cu invitația la restaurant, oferta la bar sau anunțul recepției va fi afișat elegant."}
                  </p>

                  {ctaText && (
                    <div className="mt-3.5">
                      <span
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-[10px] font-semibold uppercase tracking-[0.14em] shadow-xs ${
                          type === "urgent"
                            ? "bg-[#8c2f39]"
                            : type === "event"
                              ? "bg-[#4f46e5]"
                              : type === "announcement"
                                ? "bg-[#0284c7]"
                                : "bg-[#d97706]"
                        }`}
                      >
                        <span>{ctaText}</span>
                        <span>→</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#eef2f7] overflow-hidden">
                <div
                  className={`h-full w-2/3 ${
                    type === "urgent"
                      ? "bg-[#8c2f39]"
                      : type === "event"
                        ? "bg-[#4f46e5]"
                        : type === "announcement"
                          ? "bg-[#0284c7]"
                          : "bg-[#d97706]"
                  }`}
                />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* ── TABELUL CU NOTIFICĂRI EMISE ── */}
      <Card className="p-6 sm:p-7">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Radio size={18} className="text-[#0d2c5c]" />
            <h3 className="font-['Outfit',sans-serif] text-[18px] font-semibold text-[#0d2c5c]">
              Jurnal de notificări și alerte ({broadcasts.length})
            </h3>
          </div>
        </div>

        {broadcasts.length === 0 ? (
          <div className="py-12 text-center text-[#4f6280]">
            <Radio size={36} className="mx-auto text-[#94a3b8] mb-3" />
            <p className="font-semibold text-[14px] text-[#0d2c5c]">
              Nu există notificări transmise încă.
            </p>
            <p className="text-[13px] mt-1 text-[#6b7c99]">
              Folosește formularul de mai sus pentru a trimite primul anunț live către oaspeți.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e1e8f0] text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7c99]">
                  <th className="py-3 px-3.5">Status</th>
                  <th className="py-3 px-3.5">Tip</th>
                  <th className="py-3 px-3.5">Titlu și mesaj</th>
                  <th className="py-3 px-3.5">Audiență / CTA</th>
                  <th className="py-3 px-3.5">Data emiterii</th>
                  <th className="py-3 px-3.5 text-right">Acțiuni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f7] text-[13px]">
                {broadcasts.map((b) => {
                  const badge = getTypeBadge(b.type);
                  const Icon = badge.icon;
                  return (
                    <tr key={b.id} className="hover:bg-[#f8fafd] transition-colors">
                      <td className="py-3.5 px-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggle(b.id)}
                          className="cursor-pointer"
                          title="Apasă pentru comutare status"
                        >
                          <Badge tone={b.is_active ? "green" : "muted"}>
                            {b.is_active ? "● Activ" : "Inactiv"}
                          </Badge>
                        </button>
                      </td>
                      <td className="py-3.5 px-3.5">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider ${badge.badgeCls}`}>
                          <Icon size={11} />
                          <span>{badge.label}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-3.5 max-w-xs">
                        <p className="font-medium text-[13px] text-[#0d2c5c]">
                          {b.title}
                        </p>
                        <p className="text-[13px] font-normal text-[#4f6280] truncate mt-0.5">
                          {b.message}
                        </p>
                      </td>
                      <td className="py-3.5 px-3.5">
                        <p className="text-[13px] font-medium text-[#0d2c5c]">
                          {b.target_audience === "checked_in"
                            ? "Doar oaspeți cazați"
                            : b.target_audience === "vip"
                              ? "Membri VIP"
                              : "Toți vizitatorii"}
                        </p>
                        {b.cta_text && (
                          <span className="text-[11px] font-medium text-[#0d2c5c] mt-0.5 flex items-center gap-1">
                            <span>{b.cta_text}</span>
                            <span>({b.cta_link})</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3.5 text-[13px] text-[#6b7c99] whitespace-nowrap">
                        {b.created_at
                          ? new Date(b.created_at).toLocaleString("ro-RO", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </td>
                      <td className="py-3.5 px-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(b)}
                            className="p-1.5 rounded-full text-[#0d2c5c] hover:bg-[#eef2f7] transition cursor-pointer"
                            title="Editează notificarea"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(b.id)}
                            className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0d2c5c] hover:text-[#123a72] cursor-pointer"
                          >
                            {b.is_active ? "Oprește" : "Pornește"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(b.id)}
                            className="p-1.5 rounded-full text-[#8c2f39] hover:bg-[#8c2f39]/10 transition cursor-pointer"
                            title="Șterge definitiv"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
