import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BedDouble,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coffee,
  Copy,
  HeartHandshake,
  Info,
  Loader2,
  Mail,
  MessageSquareWarning,
  PhoneCall,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  TicketPercent,
  Trash2,
  XCircle,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { Banner } from "../feedback";
import { useToast } from "../Toast";
import { Badge, Button, Card, Field, Modal, SectionHeader, Skeleton, inputCls } from "./ui";

type Suggestion = { action: string; label: string; percent?: number };

export type RecoveryCase = {
  id: number;
  booking_id?: string | null;
  guest_name: string;
  guest_email?: string;
  unit_number: string | null;
  source: string;
  rating: number | null;
  summary: string;
  category: string;
  severity: "low" | "medium" | "high";
  status: string;
  suggestions: Suggestion[];
  resolution: string | null;
  resolution_note?: string | null;
  coupon_code: string | null;
  resolved_by?: string | null;
  is_demo?: boolean;
  created_at: string | null;
  resolved_at?: string | null;
};

type FilterTab = "open" | "resolved" | "all";

const SEVERITY_TONE = { high: "red", medium: "gold", low: "muted" } as const;
const SEVERITY_LABEL = { high: "Urgent", medium: "Mediu", low: "Redus" } as const;

const CATEGORY_LABEL: Record<string, string> = {
  zgomot: "Zgomot",
  curatenie: "Curățenie",
  climatizare: "Climatizare",
  baie: "Baie",
  personal: "Personal",
  mancare: "Mâncare",
  internet_tv: "Internet / TV",
  pret: "Preț",
  general: "General",
};

const SOURCE_LABEL: Record<string, string> = {
  chat: "Din Chat AI",
  form: "Din formular ședere",
  reception: "Înregistrat la recepție",
  phone: "Apel telefonic",
};

const RESOLUTION_LABEL: Record<string, string> = {
  coupon: "Cupon de reducere oferit",
  room_change: "Mutare într-o altă cameră",
  free_breakfast: "Mic dejun gratuit oferit",
  callback: "Apel personal din partea recepției",
  apology: "Scuze scrise din partea managerului",
  dismiss: "Închis fără acțiune",
};

const DISCOUNT_PRESETS = [10, 15, 20, 25, 30] as const;

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("ro-RO", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return "";
  }
}

function ActionIcon({ action }: { action: string }) {
  switch (action) {
    case "room_change":
      return <BedDouble size={14} className="shrink-0" />;
    case "coupon":
      return <TicketPercent size={14} className="shrink-0" />;
    case "free_breakfast":
      return <Coffee size={14} className="shrink-0" />;
    case "callback":
      return <PhoneCall size={14} className="shrink-0" />;
    case "apology":
      return <Mail size={14} className="shrink-0" />;
    default:
      return <XCircle size={14} className="shrink-0" />;
  }
}

/** Oaspeți nemulțumiți: ghid operativ, KPI-uri, cazuri deschise cu soluții propuse și înregistrare manuală. */
export default function RecoveryTab() {
  const { toast } = useToast();

  const [cases, setCases] = useState<RecoveryCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterTab>("open");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [demoBusy, setDemoBusy] = useState(false);
  const [showGuide, setShowGuide] = useState(true);

  const [notesByCase, setNotesByCase] = useState<Record<number, string>>({});
  const [percentByCase, setPercentByCase] = useState<Record<number, number>>({});

  // Modal înregistrare caz manual
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formGuestName, setFormGuestName] = useState("");
  const [formGuestEmail, setFormGuestEmail] = useState("");
  const [formUnit, setFormUnit] = useState("");
  const [formSource, setFormSource] = useState<"reception" | "phone" | "form" | "chat">("reception");
  const [formRating, setFormRating] = useState<number>(2);
  const [formSummary, setFormSummary] = useState("");

  const fetchCases = useCallback(async () => {
    try {
      const data = await apiFetch<RecoveryCase[]>("/api/recovery/cases");
      setCases(Array.isArray(data) ? data : []);
      setLoadError(null);
    } catch (err: unknown) {
      setLoadError(humanizeError(err, "admin").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<RecoveryCase[]>("/api/recovery/cases")
      .then((data) => {
        if (!active) return;
        setCases(Array.isArray(data) ? data : []);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(humanizeError(err, "admin").message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const timer = window.setInterval(() => {
      void fetchCases();
    }, 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [fetchCases]);

  const stats = useMemo(() => {
    const open = cases.filter((c) => c.status === "open");
    const urgent = open.filter((c) => c.severity === "high");
    const resolved = cases.filter((c) => c.status !== "open");
    const coupons = cases.filter((c) => Boolean(c.coupon_code));
    const hasDemo = cases.some((c) => Boolean(c.is_demo) || (c.guest_email ?? "").endsWith("@demo.hotelradu.ro"));
    return {
      openCount: open.length,
      urgentCount: urgent.length,
      resolvedCount: resolved.length,
      couponsCount: coupons.length,
      totalCount: cases.length,
      hasDemo,
    };
  }, [cases]);

  const filteredCases = useMemo(() => {
    if (filter === "open") return cases.filter((c) => c.status === "open");
    if (filter === "resolved") return cases.filter((c) => c.status !== "open");
    return cases;
  }, [cases, filter]);

  const resolveCase = async (item: RecoveryCase, suggestion: Suggestion) => {
    setBusyId(item.id);
    const chosenPercent = percentByCase[item.id] ?? suggestion.percent ?? 10;
    const note = (notesByCase[item.id] || "").trim();
    try {
      const done = await apiFetch<RecoveryCase>(`/api/recovery/cases/${item.id}/resolve`, {
        method: "POST",
        body: JSON.stringify({
          action: suggestion.action,
          percent: chosenPercent,
          note: note || undefined,
        }),
      });
      toast(
        done.coupon_code
          ? `Cupon generat pentru ${item.guest_name || "oaspete"}: ${done.coupon_code}`
          : `Caz marcat ca rezolvat (${RESOLUTION_LABEL[suggestion.action] ?? suggestion.label}).`,
        "success",
        { title: "Caz actualizat" },
      );
      setNotesByCase((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      await fetchCases();
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedDemo = async () => {
    setDemoBusy(true);
    try {
      const res = await apiFetch<{ created: number; cases: RecoveryCase[] }>(
        "/api/recovery/cases/seed-demo",
        { method: "POST" },
      );
      setCases(Array.isArray(res.cases) ? res.cases : []);
      setLoadError(null);
      toast(
        res.created > 0
          ? `Au fost adăugate ${res.created} cazuri demonstrative realiste.`
          : "Cazurile demonstrative sunt deja încărcate.",
        "success",
      );
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setDemoBusy(false);
    }
  };

  const handleClearDemo = async () => {
    setDemoBusy(true);
    try {
      const res = await apiFetch<{ deleted: number }>("/api/recovery/cases/demo", {
        method: "DELETE",
      });
      toast(
        res.deleted > 0
          ? `Au fost eliminate ${res.deleted} cazuri demonstrative.`
          : "Nu existau cazuri demonstrative de șters.",
        "info",
      );
      await fetchCases();
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setDemoBusy(false);
    }
  };

  const handleCreateManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formGuestName.trim() || !formGuestEmail.trim() || formSummary.trim().length < 5) {
      toast("Completează numele, emailul și descrierea sesizării (minim 5 caractere).", "warning");
      return;
    }
    setCreating(true);
    try {
      const created = await apiFetch<RecoveryCase>("/api/recovery/cases", {
        method: "POST",
        body: JSON.stringify({
          guest_name: formGuestName.trim(),
          guest_email: formGuestEmail.trim(),
          unit_number: formUnit.trim() || null,
          source: formSource,
          rating: formRating,
          summary: formSummary.trim(),
        }),
      });
      toast(
        `Caz deschis · categorie detectată: ${CATEGORY_LABEL[created.category] ?? created.category} (${SEVERITY_LABEL[created.severity]}).`,
        "success",
        { title: "Sesizare înregistrată" },
      );
      setCreateOpen(false);
      setFormGuestName("");
      setFormGuestEmail("");
      setFormUnit("");
      setFormRating(2);
      setFormSummary("");
      setFilter("open");
      await fetchCases();
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setCreating(false);
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast(`Codul ${code} a fost copiat.`, "success");
    } catch {
      toast("Nu am putut copia codul în clipboard.", "warning");
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Oaspeți · Service Recovery"
        title="Recuperare oaspeți nemulțumiți"
        description="Sesizările din Chat AI, formularul de ședere și recepție apar aici clasificate automat, cu gesturi de recuperare dintr-un click."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus size={14} />
              Înregistrează caz nou
            </Button>
            {stats.hasDemo ? (
              <Button size="sm" variant="ghost" disabled={demoBusy} onClick={() => void handleClearDemo()}>
                {demoBusy ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                Șterge exemple demo
              </Button>
            ) : (
              <Button size="sm" variant="ghost" disabled={demoBusy} onClick={() => void handleSeedDemo()}>
                {demoBusy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                Încarcă exemple demo
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => void fetchCases()}
              aria-label="Reîncarcă lista"
              title="Reîncarcă lista"
            >
              <RefreshCw size={14} />
            </Button>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Cazuri deschise
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7]">
              <MessageSquareWarning size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-2xl sm:text-[28px] font-extrabold text-[#0f2950] leading-none">
            {stats.openCount}
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            Necesită intervenția recepției
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Urgente
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-2xl sm:text-[28px] font-extrabold text-rose-600 leading-none">
            {stats.urgentCount}
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            Notă 1/5 sau cuvinte critice
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Rezolvate
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-2xl sm:text-[28px] font-extrabold text-emerald-700 leading-none">
            {stats.resolvedCount}
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            Oaspeți contactați / închise
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Cupoane oferite
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <TicketPercent size={16} />
            </span>
          </div>
          <p className="mt-2 mb-0 text-2xl sm:text-[28px] font-extrabold text-[#0f2950] leading-none">
            {stats.couponsCount}
          </p>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            Coduri unice DESOLE-XXXXXX
          </p>
        </Card>
      </div>

      {/* Ghid operativ: ce face pagina */}
      <Card className="overflow-hidden border-sky-200/80 bg-gradient-to-br from-[#f8fbff] via-white to-[#f1f7fe]">
        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left bg-transparent border-none cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0f2950] text-sky-300 shrink-0">
              <Info size={16} />
            </span>
            <div>
              <span className="block text-[13.5px] font-extrabold text-[#0f2950]">
                Cum funcționează panoul de recuperare oaspeți
              </span>
              <span className="block text-[12px] text-slate-500">
                Ce face sistemul automat și ce pași urmează recepția
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#0f2950] shrink-0">
            {showGuide ? (
              <>
                Ascunde <ChevronUp size={14} />
              </>
            ) : (
              <>
                Arată ghidul <ChevronDown size={14} />
              </>
            )}
          </span>
        </button>

        {showGuide && (
          <div className="px-5 pb-5 pt-1 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-center gap-2 text-[12.5px] font-extrabold text-[#0f2950] mb-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-100 text-[#0284c7] text-[11px] font-black">
                  1
                </span>
                Detecție automată + manuală
              </div>
              <p className="m-0 text-[12.5px] leading-relaxed text-slate-600">
                Când un oaspete trimite <strong>1–2 stele</strong> sau o plângere pe{" "}
                <code className="text-[11.5px] bg-slate-100 px-1 py-0.5 rounded">/feedback/:cod</code> ori în{" "}
                <strong>Chat AI</strong>, cazul apare automat aici și trimite alertă Telegram. Poți adăuga și
                sesizări primite direct la recepție din butonul <em>„Înregistrează caz nou”</em>.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-center gap-2 text-[12.5px] font-extrabold text-[#0f2950] mb-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-100 text-amber-700 text-[11px] font-black">
                  2
                </span>
                Clasificare și protecție recenzii
              </div>
              <p className="m-0 text-[12.5px] leading-relaxed text-slate-600">
                Sistemul recunoaște automat categoria (<em>Zgomot, Curățenie, Climatizare, Mâncare, Baie</em>),
                calculează urgența și <strong>blochează invitația automată de recenzie publică</strong> pentru
                acel sejur, ca problema să fie rezolvată înainte de check-out.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-center gap-2 text-[12.5px] font-extrabold text-[#0f2950] mb-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 text-[11px] font-black">
                  3
                </span>
                Acțiune dintr-un singur click
              </div>
              <p className="m-0 text-[12.5px] leading-relaxed text-slate-600">
                Alegi soluția propusă (ex. <strong>cupon reducere 10–30%</strong> trimis automat pe email cu cod
                unic <code className="text-[11.5px] bg-slate-100 px-1 py-0.5 rounded">DESOLE-…</code>, mutare
                cameră, mic dejun gratuit sau apel în 15 min) și poți atașa o notă personalizată.
              </p>
            </div>
          </div>
        )}
      </Card>

      {loadError && (
        <Banner
          variant="error"
          title="Nu am putut încărca cazurile de recuperare"
          message={loadError}
          action={{ label: "Reîncearcă", onClick: () => void fetchCases() }}
        />
      )}

      {/* Filter tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[#dce6f2] bg-[#f4f8fd] p-1"
          role="tablist"
          aria-label="Filtru cazuri recuperare"
        >
          {(
            [
              { key: "open", label: "Deschise", count: stats.openCount },
              { key: "resolved", label: "Rezolvate", count: stats.resolvedCount },
              { key: "all", label: "Toate", count: stats.totalCount },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[12.5px] font-bold border-none transition cursor-pointer ${
                  active
                    ? "bg-[#0f2950] text-white shadow-[0_8px_18px_-10px_rgba(15,41,80,0.55)]"
                    : "bg-transparent text-slate-600 hover:bg-white/80 hover:text-[#0f2950]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-extrabold tabular-nums ${
                    active ? "bg-white/15 text-sky-200" : "bg-slate-200/80 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-2 rounded-xl border border-[#e1e8f0] bg-white px-3.5 py-2 text-[12px] font-semibold text-slate-500 shadow-2xs">
          <span className="h-2 w-2 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
          <ShieldCheck size={14} className="text-[#0284c7]" />
          <span>Actualizare automată la 30 secunde</span>
        </span>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-4">
          <Card className="p-6 space-y-3">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-9 w-2/3" />
          </Card>
          <Card className="p-6 space-y-3">
            <Skeleton className="h-5 w-1/4" />
            <Skeleton className="h-12 w-full" />
          </Card>
        </div>
      )}

      {/* Empty state */}
      {!loading && filteredCases.length === 0 && (
        <Card className="p-8 sm:p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#0284c7]">
            <HeartHandshake size={24} />
          </div>
          <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
            {filter === "open"
              ? "Niciun oaspete nemulțumit în acest moment"
              : filter === "resolved"
                ? "Nu există cazuri rezolvate încă"
                : "Nu există cazuri înregistrate încă"}
          </h3>
          <p className="mt-1.5 mb-5 mx-auto max-w-md text-[13px] leading-relaxed text-slate-500">
            {filter === "open"
              ? "Când un oaspete trimite o notă mică (1–2 stele) sau semnalează o problemă în chat, cazul apare automat aici. Poți încărca exemple demonstrative ca să vezi cum funcționează rezolvarea."
              : "După ce rezolvi un caz deschis, acesta va apărea aici împreună cu gestul oferit și eventualul cod de cupon generat."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button size="sm" variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus size={14} />
              Înregistrează caz manual
            </Button>
            {!stats.hasDemo && (
              <Button size="sm" variant="ghost" disabled={demoBusy} onClick={() => void handleSeedDemo()}>
                {demoBusy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                Încarcă 4 cazuri demonstrative
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Cases list */}
      {!loading &&
        filteredCases.map((item) => {
          const isDemo = Boolean(item.is_demo) || (item.guest_email ?? "").endsWith("@demo.hotelradu.ro");
          const defaultCouponPct =
            item.suggestions.find((s) => s.action === "coupon")?.percent ??
            (item.severity === "high" ? 20 : 10);
          const selectedPct = percentByCase[item.id] ?? defaultCouponPct;
          const noteValue = notesByCase[item.id] ?? "";
          const isResolved = item.status !== "open";
          const isUrgent = !isResolved && item.severity === "high";

          const topAccentBar = isResolved
            ? "from-emerald-500 via-teal-500 to-sky-500"
            : isUrgent
              ? "from-rose-500 via-red-500 to-amber-500"
              : item.severity === "medium"
                ? "from-[#0f2950] via-[#0284c7] to-amber-400"
                : "from-[#0f2950] via-[#13386e] to-[#38bdf8]";

          const quoteAccentBorder = isResolved
            ? "border-l-emerald-400"
            : isUrgent
              ? "border-l-rose-500"
              : item.severity === "medium"
                ? "border-l-amber-400"
                : "border-l-sky-400";

          return (
            <div
              key={item.id}
              className={`overflow-hidden rounded-[22px] border bg-white shadow-[0_14px_34px_-24px_rgba(15,41,80,0.28)] transition-all ${
                isUrgent
                  ? "border-rose-200/95 ring-1 ring-rose-100/80"
                  : "border-[#dce6f2] hover:border-sky-200"
              }`}
            >
              {/* Top coastal/severity accent hairline */}
              <div className={`h-1 w-full bg-gradient-to-r ${topAccentBar}`} />

              <div className="p-5 sm:p-6 space-y-4">
                {/* Header: Guest Dossier + Rating + Source */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div
                      className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border text-center ${
                        isUrgent
                          ? "border-rose-200 bg-rose-50 text-rose-700"
                          : isResolved
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-sky-200/80 bg-gradient-to-br from-[#f0f7ff] to-sky-50 text-[#0f2950]"
                      }`}
                    >
                      <span className="text-[9px] font-bold uppercase tracking-wider opacity-70 leading-none">
                        {item.unit_number ? "Cam." : "Caz"}
                      </span>
                      <span className="mt-0.5 text-[15px] font-extrabold leading-none tabular-nums">
                        {item.unit_number || `#${item.id}`}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="m-0 text-[15.5px] font-bold text-[#133466] leading-snug">
                          {item.guest_name || "Oaspete"}
                        </h3>
                        <Badge tone={SEVERITY_TONE[item.severity] ?? "muted"}>
                          {SEVERITY_LABEL[item.severity] ?? item.severity}
                        </Badge>
                        <span className="inline-flex items-center rounded-full border border-sky-200/80 bg-sky-50/80 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#0369a1]">
                          {CATEGORY_LABEL[item.category] ?? item.category}
                        </span>
                        {isResolved && (
                          <Badge tone="green">
                            {item.status === "dismissed" ? "Închis" : "Rezolvat"}
                          </Badge>
                        )}
                        {isDemo && (
                          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Demo
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] text-slate-400">
                        {item.guest_email && (
                          <span className="truncate max-w-[260px] text-slate-500">
                            {item.guest_email}
                          </span>
                        )}
                        {item.guest_email && <span aria-hidden="true">·</span>}
                        <span>
                          {SOURCE_LABEL[item.source] ?? item.source} · {formatDate(item.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Visual 5-star rating pill */}
                  {item.rating !== null && item.rating !== undefined && (
                    <div className="inline-flex items-center gap-2 self-start sm:self-center rounded-xl border border-amber-200/80 bg-amber-50/75 px-3 py-1.5 shrink-0">
                      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={12}
                            className={
                              n <= (item.rating ?? 0)
                                ? "fill-amber-400 text-amber-500"
                                : "text-amber-200"
                            }
                          />
                        ))}
                      </span>
                      <span className="text-[12px] font-extrabold text-amber-900 tabular-nums">
                        {item.rating}/5
                      </span>
                    </div>
                  )}
                </div>

                {/* Complaint quote callout */}
                <div
                  className={`rounded-2xl border border-[#e3ecf6] border-l-4 ${quoteAccentBorder} bg-gradient-to-r from-[#f7fafd] to-[#fbfdff] px-4 py-3.5 text-[14px] leading-relaxed text-slate-700 whitespace-pre-line`}
                >
                  {item.summary}
                </div>

                {item.status === "open" ? (
                  <div className="rounded-2xl border border-[#e3ecf6] bg-[#f8fbff]/90 p-4 space-y-3.5">
                    {/* Optional note & coupon discount selector */}
                    <div className="grid grid-cols-1 xl:grid-cols-[1fr_auto] gap-3 items-center">
                      <input
                        type="text"
                        value={noteValue}
                        onChange={(e) =>
                          setNotesByCase((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Adaugă o notă internă sau un mesaj personalizat pentru emailul de scuze (opțional)…"
                        className="w-full h-10 rounded-xl border border-[#dce6f2] bg-white px-3.5 text-[13px] text-[#0f2950] outline-none transition focus:border-[#0284c7] focus:ring-4 focus:ring-[#0284c7]/10 placeholder:text-slate-400"
                      />

                      {item.suggestions.some((s) => s.action === "coupon") && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500">
                            Cupon
                          </span>
                          <div className="inline-flex items-center gap-0.5 rounded-xl border border-[#dce6f2] bg-white p-1">
                            {DISCOUNT_PRESETS.map((pct) => (
                              <button
                                key={pct}
                                type="button"
                                onClick={() =>
                                  setPercentByCase((prev) => ({ ...prev, [item.id]: pct }))
                                }
                                className={`rounded-lg px-2.5 py-1 text-[11.5px] font-bold border-none transition cursor-pointer tabular-nums ${
                                  selectedPct === pct
                                    ? "bg-[#0f2950] text-white shadow-2xs"
                                    : "bg-transparent text-slate-600 hover:bg-sky-50 hover:text-[#0f2950]"
                                }`}
                              >
                                {pct}%
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Structured recovery action buttons */}
                    <div
                      className="flex flex-wrap items-center gap-2 pt-1"
                      aria-label="Soluții propuse"
                    >
                      {item.suggestions.map((s) => {
                        const isCoupon = s.action === "coupon";
                        return (
                          <button
                            key={s.action}
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void resolveCase(item, s)}
                            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[12.5px] font-bold transition-all cursor-pointer disabled:opacity-50 ${
                              isCoupon
                                ? "border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] text-white shadow-[0_10px_22px_-12px_rgba(2,132,199,0.75)] hover:brightness-110"
                                : "border border-[#d8e5f3] bg-white text-[#133466] hover:border-[#0284c7] hover:bg-sky-50/70 shadow-2xs"
                            }`}
                          >
                            <span
                              className={
                                isCoupon ? "text-sky-200" : "text-[#0284c7]"
                              }
                            >
                              {busyId === item.id ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <ActionIcon action={s.action} />
                              )}
                            </span>
                            <span>
                              {s.label}
                              {isCoupon ? ` (${selectedPct}%)` : ""}
                            </span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() =>
                          void resolveCase(item, { action: "dismiss", label: "Închide fără acțiune" })
                        }
                        className="inline-flex items-center gap-1.5 sm:ml-auto rounded-xl border border-transparent bg-transparent px-3 py-2 text-[12px] font-semibold text-slate-400 hover:border-slate-200 hover:bg-white hover:text-slate-600 transition cursor-pointer disabled:opacity-50"
                      >
                        <XCircle size={14} />
                        <span>Închide fără acțiune</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/80 to-teal-50/40 px-4 py-3.5 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2.5 text-[13px] font-bold text-emerald-900">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                          <CheckCircle2 size={15} />
                        </span>
                        <span>
                          {RESOLUTION_LABEL[item.resolution ?? ""] ?? item.resolution ?? "Rezolvat"}
                        </span>
                        {item.coupon_code && (
                          <button
                            type="button"
                            onClick={() => void copyCode(item.coupon_code || "")}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-emerald-400 bg-white px-2.5 py-1 text-[12px] font-mono font-bold text-[#0f2950] hover:bg-emerald-50 transition cursor-pointer"
                            title="Copiază codul cuponului"
                          >
                            <TicketPercent size={12} className="text-emerald-600" />
                            <span>{item.coupon_code}</span>
                            <Copy size={11} className="text-slate-400" />
                          </button>
                        )}
                      </div>
                      {(item.resolved_by || item.resolved_at) && (
                        <span className="text-[11.5px] font-medium text-emerald-700/80">
                          {item.resolved_by ? `de ${item.resolved_by}` : ""}
                          {item.resolved_at ? ` · ${formatDate(item.resolved_at)}` : ""}
                        </span>
                      )}
                    </div>
                    {item.resolution_note && (
                      <p className="m-0 pl-9 text-[12.5px] text-emerald-900/85 leading-relaxed">
                        Notă: {item.resolution_note}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

      {/* Modal creare caz manual */}
      <Modal
        open={createOpen}
        onClose={() => !creating && setCreateOpen(false)}
        title="Înregistrează o sesizare de oaspete"
        subtitle="Sistemul va detecta automat categoria, gradul de urgență și soluțiile recomandate."
        footer={
          <div className="flex justify-end gap-2.5">
            <Button
              variant="ghost"
              size="sm"
              disabled={creating}
              onClick={() => setCreateOpen(false)}
            >
              Anulează
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={creating}
              onClick={() => {
                const form = document.getElementById("manual-recovery-form") as HTMLFormElement | null;
                form?.requestSubmit();
              }}
            >
              {creating ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              Salvează cazul
            </Button>
          </div>
        }
      >
        <form id="manual-recovery-form" onSubmit={(e) => void handleCreateManual(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="Nume oaspete *">
              <input
                type="text"
                required
                value={formGuestName}
                onChange={(e) => setFormGuestName(e.target.value)}
                placeholder="ex. Radu Vasilescu"
                className={inputCls}
              />
            </Field>
            <Field label="Email oaspete *">
              <input
                type="email"
                required
                value={formGuestEmail}
                onChange={(e) => setFormGuestEmail(e.target.value)}
                placeholder="ex. radu@email.ro"
                className={inputCls}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <Field label="Număr cameră">
              <input
                type="text"
                value={formUnit}
                onChange={(e) => setFormUnit(e.target.value)}
                placeholder="ex. 204"
                className={inputCls}
              />
            </Field>

            <Field label="Sursă sesizare">
              <select
                value={formSource}
                onChange={(e) =>
                  setFormSource(e.target.value as "reception" | "phone" | "form" | "chat")
                }
                className={inputCls}
              >
                <option value="reception">La recepție</option>
                <option value="phone">Apel telefonic</option>
                <option value="form">Formular ședere</option>
                <option value="chat">Chat AI</option>
              </select>
            </Field>

            <Field label="Satisfacție (1–5)">
              <select
                value={formRating}
                onChange={(e) => setFormRating(Number(e.target.value))}
                className={inputCls}
              >
                <option value={1}>1 / 5 — Foarte nemulțumit (Urgent)</option>
                <option value={2}>2 / 5 — Nemulțumit (Mediu)</option>
                <option value={3}>3 / 5 — Neutru / problemă punctuală</option>
              </select>
            </Field>
          </div>

          <Field label="Ce a semnalat oaspetele *">
            <textarea
              required
              minLength={5}
              rows={4}
              value={formSummary}
              onChange={(e) => setFormSummary(e.target.value)}
              placeholder="Descrie problema exactă (ex. zgomot, aer condiționat, curățenie, apă caldă, room service)…"
              className={`${inputCls} resize-y min-h-[100px]`}
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
