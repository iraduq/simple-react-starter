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
          tone: "red" as const,
          icon: AlertTriangle,
          label: "Urgență",
        };
      case "event":
        return {
          tone: "navy" as const,
          icon: Calendar,
          label: "Eveniment",
        };
      case "announcement":
        return {
          tone: "muted" as const,
          icon: Info,
          label: "Anunț",
        };
      case "offer":
      default:
        return {
          tone: "gold" as const,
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
                <Mail size={13} className="text-[#c69a3f]" />
                <span>Modele Email &rarr;</span>
              </Button>
            )}
            <Badge tone="gold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8a6420] animate-pulse inline-block mr-1.5" />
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
        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-3">
          Șabloane rapide de marketing (apasă pentru pre-completare):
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
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3.5 group relative overflow-hidden ${
                  isCurrent
                    ? "border-[#c69a3f] bg-[#fdf8ec] ring-2 ring-[#c69a3f]/25 shadow-xs"
                    : "border-[#e1e8f0] bg-white hover:border-[#c69a3f]/70 hover:bg-[#f8fafd] hover:shadow-xs"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isCurrent
                      ? "bg-[#0d2c5c] text-[#e6b85c] shadow-xs"
                      : "bg-[#f8fafd] text-[#0d2c5c] border border-[#e1e8f0] group-hover:bg-[#fdf8ec] group-hover:border-[#c69a3f]/40 group-hover:text-[#8a6420]"
                  }`}
                >
                  <Icon size={17} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-[#0d2c5c] leading-snug group-hover:text-[#c69a3f] transition-colors truncate">
                    {p.name}
                  </p>
                  <p className="text-[11px] font-normal text-[#6b7c99] truncate mt-0.5">
                    {p.type === "offer" ? "Ofertă Restaurant/Spa" : "Eveniment Resort"}
                  </p>
                </div>
                {isCurrent && (
                  <span className="shrink-0 w-5 h-5 rounded-full bg-[#f4e5c8] text-[#8a6420] flex items-center justify-center">
                    <Check size={11} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── GRID: COMPOSER FORM + LIVE PREVIEW ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 items-start">
        {/* COMPOSER CARD */}
        <Card
          className={`p-6 sm:p-7 bg-white rounded-2xl border border-[#e1e8f0] shadow-xs relative overflow-hidden transition-all ${
            editingId !== null ? "ring-2 ring-[#c69a3f]/25 border-[#c69a3f]" : ""
          }`}
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0d2c5c] via-[#c69a3f] to-[#0d2c5c]" />

          <div ref={composerRef} className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#eef2f7]">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#0d2c5c] text-[#e6b85c] flex items-center justify-center font-bold shrink-0 shadow-xs">
                {editingId !== null ? <Pencil size={18} /> : <Send size={18} />}
              </span>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c69a3f]">
                  {editingId !== null ? "Editare transmisiune" : "Notificare live pe site"}
                </div>
                <h3 className="font-['Outfit',sans-serif] text-[18px] font-semibold text-[#0d2c5c] leading-tight">
                  {editingId !== null ? `Editează notificarea #${editingId}` : "Compune notificare nouă"}
                </h3>
              </div>
            </div>
            {editingId !== null ? (
              <GhostButton size="sm" onClick={handleCancelEdit}>
                Anulează editarea
              </GhostButton>
            ) : (
              <Badge tone="gold">Transmisie instantă</Badge>
            )}
          </div>

          <form onSubmit={handleCreateBroadcast} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
                Titlu alertă *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Cină cu muzică live pe ponton"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
                Mesaj detaliat *
              </label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Descrieți oferta sau anunțul pe scurt pentru oaspeți..."
                className={inputCls}
              />
            </div>

            {/* Tip Notificare */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
                Tip notificare
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { key: "offer", label: "Ofertă", icon: Sparkles, activeCls: "bg-[#fdf8ec] border-[#c69a3f] text-[#8a6420]" },
                  { key: "event", label: "Eveniment", icon: Calendar, activeCls: "bg-[#eef2f7] border-[#0d2c5c] text-[#0d2c5c]" },
                  { key: "announcement", label: "Anunț", icon: Info, activeCls: "bg-[#f4f6f9] border-[#6b7c99] text-[#2a3b52]" },
                  { key: "urgent", label: "Urgență", icon: AlertTriangle, activeCls: "bg-[#8c2f39] border-[#8c2f39] text-white" },
                ].map((opt) => {
                  const OptIcon = opt.icon;
                  const isSelected = type === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setType(opt.key)}
                      className={`px-3 py-2 rounded-full border text-[10px] font-semibold uppercase tracking-[0.14em] flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        isSelected
                          ? `${opt.activeCls} shadow-xs`
                          : "bg-white border-[#e1e8f0] text-[#4f6280] hover:border-[#c69a3f] hover:text-[#0d2c5c]"
                      }`}
                    >
                      <OptIcon size={12} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Public Țintă & Valabilitate pe 2 coloane */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
                  Public țintă
                </label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className={inputCls}
                >
                  <option value="all">Toți vizitatorii și oaspeții</option>
                  <option value="checked_in">Doar oaspeții cazați în prezent</option>
                  <option value="vip">Oaspeți VIP / Membri Club</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1.5 ml-0.5">
                  Valabilitate notificare
                </label>
                <select
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  className={inputCls}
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
            <div className="rounded-2xl border border-[#e1e8f0] bg-[#f8fafd] p-4.5 space-y-3">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                Buton interactiv (CTA opțional)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#4f6280] mb-1 ml-0.5">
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
                      className={inputCls}
                    >
                      <option value="">Fără buton (doar mesaj)</option>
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
                        placeholder="Scrie textul butonului..."
                        className={inputCls}
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#4f6280] mb-1 ml-0.5">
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
                      className={inputCls}
                    >
                      <option value="">Fără link</option>
                      <option value="/places">Restaurante &amp; Bar (/places)</option>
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
                        className={inputCls}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-6 rounded-full bg-[#0d2c5c] hover:bg-[#123a72] text-white text-[11px] font-semibold uppercase tracking-[0.14em] shadow-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 mt-3"
            >
              <Send size={14} className="text-[#c69a3f]" />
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
              <Eye size={18} className="text-[#c69a3f]" />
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
                      ? "#0d2c5c"
                      : type === "announcement"
                        ? "#e1e8f0"
                        : "#c69a3f",
              }}
            >
              {/* Top accent strip */}
              <div
                className={`absolute top-0 left-0 right-0 h-[3px] ${
                  type === "urgent"
                    ? "bg-[#8c2f39]"
                    : type === "event"
                      ? "bg-[#0d2c5c]"
                      : type === "announcement"
                        ? "bg-[#4f6280]"
                        : "bg-[#c69a3f]"
                }`}
              />

              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    type === "urgent"
                      ? "bg-[#8c2f39] text-white"
                      : type === "event"
                        ? "bg-[#eef2f7] text-[#0d2c5c]"
                        : type === "announcement"
                          ? "bg-[#f4f6f9] text-[#2a3b52]"
                          : "bg-[#f4e5c8] text-[#8a6420]"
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
                    <Badge
                      tone={
                        type === "urgent"
                          ? "red"
                          : type === "event"
                            ? "navy"
                            : type === "announcement"
                              ? "muted"
                              : "gold"
                      }
                    >
                      {type === "urgent"
                        ? "Notificare urgentă"
                        : type === "event"
                          ? "Eveniment resort"
                          : type === "announcement"
                            ? "Anunț important"
                            : "Ofertă specială"}
                    </Badge>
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
                      <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0d2c5c] text-white text-[10px] font-semibold uppercase tracking-[0.14em] shadow-xs">
                        <span>{ctaText}</span>
                        <span className="text-[#c69a3f]">→</span>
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
                        ? "bg-[#0d2c5c]"
                        : type === "announcement"
                          ? "bg-[#4f6280]"
                          : "bg-[#c69a3f]"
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
                        <Badge tone={badge.tone}>
                          <Icon size={11} className="mr-1 inline-block" />
                          <span>{badge.label}</span>
                        </Badge>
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
                          <span className="text-[11px] font-medium text-[#c69a3f] mt-0.5 flex items-center gap-1">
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
                            className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0d2c5c] hover:text-[#c69a3f] cursor-pointer"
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
