import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  Award,
  CalendarDays,
  Check,
  ChefHat,
  Copy,
  Download,
  Fingerprint,
  Globe,
  Loader2,
  Printer,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  UserCheck,
  Wrench,
  X,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { dateTimeFmt, money } from "../../lib/admin";
import { useToast } from "../Toast";

export type TraceCategory =
  | "account"
  | "bookings"
  | "addons"
  | "orders"
  | "beach"
  | "lost_found"
  | "feedback"
  | "support"
  | "loyalty"
  | "sessions"
  | "audit"
  | "security"
  | "ai";

export interface TracePurchase {
  id: string;
  category: string;
  category_label: string;
  title: string;
  reference?: string | null;
  date: string | null;
  amount_ron: number;
  is_paid: boolean;
  is_cancelled?: boolean;
  payment_status: string;
  status: string;
}

export interface TraceEvent {
  id: string;
  timestamp: string | null;
  category: TraceCategory | string;
  title: string;
  description: string;
  status: "success" | "warning" | "error" | "info" | string;
  reference?: string | null;
  meta?: Record<string, string | number | boolean | null | undefined>;
}

export interface UserTraceDossier {
  trace_code: string;
  generated_at: string;
  user: {
    id: string;
    trace_code: string;
    email: string;
    first_name: string;
    last_name: string;
    phone?: string | null;
    role_name: string;
    provider: string;
    is_active: boolean;
    created_at: string | null;
    failed_login_attempts: number;
    locked_until?: string | null;
    newsletter_subscribed?: boolean;
  };
  financials?: {
    total_billed_ron: number;
    total_paid_ron: number;
    balance_due_ron: number;
    breakdown: {
      bookings_ron: number;
      addons_ron: number;
      orders_ron: number;
      beach_ron: number;
    };
    purchases: TracePurchase[];
  };
  summary: {
    total_events: number;
    bookings: number;
    addons?: number;
    total_spent_ron: number;
    total_paid_ron?: number;
    balance_due_ron?: number;
    orders: number;
    beach_reservations: number;
    lost_found?: number;
    reviews_and_feedback: number;
    tickets_and_recovery: number;
    security_and_audit: number;
    sessions: number;
    ai_interactions: number;
    loyalty_tier?: string | null;
    loyalty_points: number;
    loyalty_transactions: number;
  };
  events: TraceEvent[];
}

const CATEGORY_META: Readonly<
  Record<string, { label: string; icon: typeof Activity; badgeCls: string }>
> = {
  bookings: {
    label: "Rezervări",
    icon: CalendarDays,
    badgeCls: "border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]",
  },
  orders: {
    label: "Room Service",
    icon: ChefHat,
    badgeCls: "border-[#cce3f9] bg-[#f5f8fc] text-[#0f2950]",
  },
  beach: {
    label: "Plajă privată",
    icon: Sun,
    badgeCls: "border-sky-200 bg-sky-50 text-[#0284c7]",
  },
  addons: {
    label: "Suplimente",
    icon: Sparkles,
    badgeCls: "border-[#cce3f9] bg-[#eef6ff] text-[#0369a1]",
  },
  lost_found: {
    label: "Obiecte pierdute",
    icon: Activity,
    badgeCls: "border-slate-200 bg-slate-100 text-[#081c3b]",
  },
  feedback: {
    label: "Recenzii",
    icon: Star,
    badgeCls: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  support: {
    label: "Mentenanță & Recuperare",
    icon: Wrench,
    badgeCls: "border-[#f3c5bf] bg-[#fff4f2] text-[#a93c34]",
  },
  audit: {
    label: "Jurnal Audit",
    icon: ShieldCheck,
    badgeCls: "border-slate-200 bg-slate-100 text-[#0f2950]",
  },
  security: {
    label: "Securitate",
    icon: ShieldAlert,
    badgeCls: "border-[#f3c5bf] bg-[#fff4f2] text-[#a93c34]",
  },
  sessions: {
    label: "Sesiuni",
    icon: Globe,
    badgeCls: "border-slate-200 bg-slate-50 text-slate-600",
  },
  loyalty: {
    label: "VIP & Puncte",
    icon: Award,
    badgeCls: "border-[#cce3f9] bg-[#eef6ff] text-[#133466]",
  },
  ai: {
    label: "AI & Copilot",
    icon: Sparkles,
    badgeCls: "border-sky-300/80 bg-[#eef6ff] text-[#0284c7]",
  },
  account: {
    label: "Cont",
    icon: UserCheck,
    badgeCls: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
};

const FILTER_TABS: ReadonlyArray<{ key: string; label: string }> = [
  { key: "all", label: "Toate" },
  { key: "bookings", label: "Rezervări" },
  { key: "beach", label: "Plajă" },
  { key: "addons", label: "Suplimente" },
  { key: "orders", label: "Comenzi" },
  { key: "lost_found", label: "Obiecte pierdute" },
  { key: "feedback", label: "Recenzii" },
  { key: "support", label: "Mentenanță & Recuperare" },
  { key: "audit", label: "Audit" },
  { key: "security", label: "Securitate" },
  { key: "sessions", label: "Sesiuni" },
  { key: "ai", label: "AI" },
  { key: "loyalty", label: "VIP" },
];

interface UserTraceabilityModalProps {
  /** Poate fi un userId, un cod USR-XXXXXXXX sau un email; null = închis */
  lookupTarget: string | null;
  onClose: () => void;
}

export default function UserTraceabilityModal({
  lookupTarget,
  onClose,
}: UserTraceabilityModalProps) {
  if (!lookupTarget || typeof document === "undefined") return null;
  return (
    <UserTraceabilityModalBody
      key={lookupTarget}
      lookupTarget={lookupTarget}
      onClose={onClose}
    />
  );
}

function UserTraceabilityModalBody({
  lookupTarget,
  onClose,
}: {
  lookupTarget: string;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [dossier, setDossier] = useState<UserTraceDossier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    let active = true;

    apiFetch<UserTraceDossier>(
      `/users/admin/trace/lookup?code=${encodeURIComponent(lookupTarget)}`,
    )
      .then((res) => {
        if (active) setDossier(res);
      })
      .catch((err: unknown) => {
        if (active) setError(humanizeError(err, "admin").message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [lookupTarget]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const filteredEvents = useMemo(() => {
    if (!dossier) return [];
    const q = search.trim().toLowerCase();
    return dossier.events.filter((ev) => {
      if (category !== "all" && ev.category !== category) return false;
      if (!q) return true;
      return [ev.title, ev.description, ev.reference, ev.category, ev.meta?.ip]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [dossier, category, search]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: dossier?.events.length ?? 0 };
    for (const ev of dossier?.events ?? []) {
      counts[ev.category] = (counts[ev.category] || 0) + 1;
    }
    return counts;
  }, [dossier]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      toast(`Codul ${code} a fost copiat.`, "success");
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleExportJson = () => {
    if (!dossier) return;
    const blob = new Blob([JSON.stringify(dossier, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trasabilitate-${dossier.trace_code}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast(`Dosarul ${dossier.trace_code} a fost descărcat (.json).`, "success");
  };

  const fullName = dossier
    ? [dossier.user.first_name, dossier.user.last_name].filter(Boolean).join(" ") ||
      dossier.user.email
    : lookupTarget;

  return createPortal(
    <div
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="Dosar trasabilitate utilizator"
      className="fixed inset-0 z-[9920] flex items-center justify-center p-2 sm:p-5"
    >
      <div
        className="fixed inset-0 bg-[#041026]/65 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex h-[92vh] w-full max-w-[1060px] flex-col overflow-hidden rounded-[26px] border border-[#cce3f9] bg-white shadow-[0_38px_100px_-24px_rgba(4,16,38,0.62)]"
      >
        {/* Header coastal navy */}
        <header className="shrink-0 bg-gradient-to-r from-[#06152d] via-[#081c3b] to-[#0f2950] px-5 py-4 sm:px-7 sm:py-5 text-white">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0284c7]/25 border border-sky-300/35 text-sky-300">
                <Fingerprint size={21} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-sky-300">
                    Trasabilitate 360° Utilizator
                  </span>
                  {dossier && (
                    <button
                      type="button"
                      onClick={() => void handleCopyCode(dossier.trace_code)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/40 bg-white/10 px-2.5 py-0.5 font-mono text-[11.5px] font-extrabold text-white hover:bg-white/20 transition cursor-pointer"
                    >
                      <span>{dossier.trace_code}</span>
                      {copiedCode ? <Check size={11.5} className="text-emerald-300" /> : <Copy size={11.5} className="text-sky-200" />}
                    </button>
                  )}
                </div>
                <h2 className="m-0 mt-1 text-[19px] sm:text-[22px] font-extrabold text-white truncate">
                  {fullName}
                </h2>
                {dossier && (
                  <p className="m-0 mt-0.5 text-[12.5px] text-sky-100/75 truncate">
                    {dossier.user.email}
                    {dossier.user.phone ? ` · ${dossier.user.phone}` : ""}
                    {` · Rol: ${dossier.user.role_name}`}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {dossier && (
                <>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-[12px] font-bold text-white hover:bg-white/20 transition cursor-pointer"
                  >
                    <Download size={13.5} className="text-sky-200" />
                    <span className="hidden sm:inline">Export JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-[12px] font-bold text-white hover:bg-white/20 transition cursor-pointer"
                  >
                    <Printer size={13.5} className="text-sky-200" />
                    <span className="hidden sm:inline">Printează</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Închide dosarul de trasabilitate"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-gradient-to-b from-[#f5f8fc] to-white px-4 py-5 sm:px-7 sm:py-6 space-y-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
              <Loader2 size={28} className="animate-spin text-[#0284c7]" />
              <span className="text-[13.5px] font-semibold">
                Se colectează toate acțiunile utilizatorului din baza de date…
              </span>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="mx-auto max-w-lg rounded-2xl border border-[#f3c5bf] bg-[#fff4f2] p-6 text-center"
            >
              <ShieldAlert size={26} className="mx-auto text-[#a93c34]" />
              <p className="m-0 mt-2 text-[14px] font-bold text-[#a93c34]">{error}</p>
            </div>
          ) : dossier ? (
            <>
              {/* KPI Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {[
                  { label: "Total evenimente", val: String(dossier.summary.total_events), accent: true },
                  { label: "Rezervări", val: String(dossier.summary.bookings) },
                  { label: "Plajă & RS", val: `${dossier.summary.beach_reservations} / ${dossier.summary.orders}` },
                  { label: "Total facturat", val: money(dossier.financials?.total_billed_ron ?? dossier.summary.total_spent_ron) },
                  {
                    label: "Rest de plată",
                    val: money(dossier.financials?.balance_due_ron ?? dossier.summary.balance_due_ron ?? 0),
                    warn: (dossier.financials?.balance_due_ron ?? dossier.summary.balance_due_ron ?? 0) > 0,
                  },
                  {
                    label: dossier.summary.loyalty_tier ? `VIP ${dossier.summary.loyalty_tier}` : "Puncte VIP",
                    val: `${dossier.summary.loyalty_points} pct`,
                  },
                ].map((k) => (
                  <div
                    key={k.label}
                    className={`rounded-2xl border p-3 ${
                      k.warn
                        ? "border-[#f3c5bf] bg-[#fff4f2]"
                        : k.accent
                          ? "border-[#cce3f9] bg-[#eef6ff]"
                          : "border-[#e2ecf7] bg-white"
                    }`}
                  >
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
                      {k.label}
                    </span>
                    <span
                      className={`mt-1 block text-[17px] font-extrabold tabular-nums truncate ${
                        k.warn ? "text-[#a93c34]" : "text-[#081c3b]"
                      }`}
                    >
                      {k.val}
                    </span>
                  </div>
                ))}
              </div>

              {/* Situație financiară și achiziții (Cazare + Plajă + Suplimente + Room Service) */}
              {dossier.financials && dossier.financials.purchases.length > 0 && (
                <div className="rounded-2xl border border-[#d7e6f5] bg-white overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eaf1f9] bg-[#f7faff] px-4 py-3">
                    <div>
                      <h3 className="m-0 text-[13.5px] font-extrabold text-[#081c3b]">
                        Achiziții și situație financiară ({dossier.financials.purchases.length})
                      </h3>
                      <p className="m-0 mt-0.5 text-[11.5px] text-slate-500">
                        Cazare: {money(dossier.financials.breakdown.bookings_ron)} · Plajă: {money(dossier.financials.breakdown.beach_ron)} · Suplimente: {money(dossier.financials.breakdown.addons_ron)} · Room Service: {money(dossier.financials.breakdown.orders_ron)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-[12px] font-bold tabular-nums">
                      <span className="rounded-full border border-[#cde0f3] bg-[#eef6ff] px-3 py-1 text-[#0369a1]">
                        Achitat: {money(dossier.financials.total_paid_ron)}
                      </span>
                      <span
                        className={`rounded-full border px-3 py-1 ${
                          dossier.financials.balance_due_ron > 0
                            ? "border-[#f3c5bf] bg-[#fff4f2] text-[#a93c34]"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {dossier.financials.balance_due_ron > 0
                          ? `De plată: ${money(dossier.financials.balance_due_ron)}`
                          : "Sold 0 RON · Achitat"}
                      </span>
                    </div>
                  </div>
                  <div className="divide-y divide-[#eef3f9] max-h-56 overflow-y-auto">
                    {dossier.financials.purchases.map((p) => (
                      <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[12.5px]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="rounded-lg border border-[#d4e4f5] bg-[#f4f9ff] px-2 py-0.5 text-[10.5px] font-bold text-[#0369a1] shrink-0">
                            {p.category_label}
                          </span>
                          <span className="font-semibold text-[#081c3b] truncate">{p.title}</span>
                          {p.reference && (
                            <span className="font-mono text-[11px] text-slate-400 shrink-0">#{p.reference}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                          <span className="font-extrabold text-[#081c3b]">{money(p.amount_ron)}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                              p.is_cancelled
                                ? "bg-slate-100 text-slate-500"
                                : p.is_paid
                                  ? "bg-[#eef6ff] text-[#0369a1]"
                                  : "bg-[#fff4f2] text-[#a93c34]"
                            }`}
                          >
                            {p.is_cancelled ? "Anulat" : p.is_paid ? "Achitat" : "De plată"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Filter Bar */}
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FILTER_TABS.map((f) => {
                    const count = categoryCounts[f.key] ?? 0;
                    if (f.key !== "all" && count === 0) return null;
                    const active = category === f.key;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setCategory(f.key)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-bold transition cursor-pointer ${
                          active
                            ? "border-[#081c3b] bg-[#081c3b] text-white"
                            : "border-[#dce7f4] bg-white text-[#133466] hover:border-[#0284c7]"
                        }`}
                      >
                        <span>{f.label}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                            active ? "bg-white/20 text-white" : "bg-[#eef6ff] text-[#0284c7]"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <label className="flex items-center gap-2 rounded-xl border border-[#cce3f9] bg-white px-3 py-1.5 w-full lg:w-64 focus-within:border-[#0284c7]">
                  <Search size={14} className="text-[#0284c7] shrink-0" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filtrează în istoric, IP, cod…"
                    className="w-full min-w-0 bg-transparent border-0 text-[12.5px] font-medium text-[#081c3b] outline-none placeholder:text-slate-400"
                  />
                </label>
              </div>

              {/* Unified Chronological Timeline */}
              {filteredEvents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#cce3f9] bg-white py-12 text-center text-[13.5px] text-slate-500">
                  Niciun eveniment nu corespunde filtrului selectat.
                </div>
              ) : (
                <ol className="relative m-0 list-none space-y-3 pl-5 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[#dce7f4]">
                  {filteredEvents.map((ev) => {
                    const meta = CATEGORY_META[ev.category] ?? CATEGORY_META.audit;
                    const Icon = meta.icon;
                    const dotColor =
                      ev.status === "error"
                        ? "bg-[#d9534f]"
                        : ev.status === "warning"
                          ? "bg-amber-500"
                          : ev.status === "success"
                            ? "bg-emerald-500"
                            : "bg-[#0284c7]";

                    return (
                      <li
                        key={ev.id}
                        className="relative rounded-2xl border border-[#e2ecf7] bg-white p-4 shadow-[0_6px_20px_-16px_rgba(8,28,59,0.16)]"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[19px] top-5 h-3 w-3 rounded-full border-2 border-white shadow-xs ${dotColor}`}
                        />

                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${meta.badgeCls}`}
                            >
                              <Icon size={11} />
                              <span>{meta.label}</span>
                            </span>
                            <h3 className="m-0 text-[14px] font-extrabold text-[#081c3b] break-words">
                              {ev.title}
                            </h3>
                          </div>

                          <span className="text-[11.5px] font-semibold text-slate-400 tabular-nums shrink-0">
                            {dateTimeFmt(ev.timestamp)}
                          </span>
                        </div>

                        {ev.description && (
                          <p className="m-0 mt-1.5 text-[13px] leading-relaxed text-slate-600 break-words">
                            {ev.description}
                          </p>
                        )}

                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-500">
                          {ev.reference && (
                            <span className="rounded-md border border-[#dce7f4] bg-[#f5f8fc] px-2 py-0.5 font-mono text-[#0f2950]">
                              Ref: {ev.reference}
                            </span>
                          )}
                          {ev.meta?.ip && (
                            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono">
                              IP: {String(ev.meta.ip)}
                            </span>
                          )}
                          {ev.meta?.request_id && (
                            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono">
                              Req: {String(ev.meta.request_id).slice(0, 12)}
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
