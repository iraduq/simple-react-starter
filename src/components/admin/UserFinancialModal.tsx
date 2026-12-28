import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Award,
  BedDouble,
  CheckCircle2,
  ChefHat,
  Download,
  Loader2,
  Printer,
  Receipt,
  ShieldAlert,
  Sparkles,
  Sun,
  Wallet,
  X,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { dateTimeFmt, money } from "../../lib/admin";
import { useToast } from "../Toast";
import type { TracePurchase, UserTraceDossier } from "./UserTraceabilityModal";

interface UserFinancialModalProps {
  lookupTarget: string | null;
  onClose: () => void;
}

const PURCHASE_FILTERS: ReadonlyArray<{ key: string; label: string }> = [
  { key: "all", label: "Toate achizițiile" },
  { key: "unpaid", label: "De plată (restanțe)" },
  { key: "bookings", label: "Cazare" },
  { key: "beach", label: "Plajă privată" },
  { key: "addons", label: "Suplimente" },
  { key: "orders", label: "Room Service" },
];

function categoryIcon(cat: string) {
  if (cat === "bookings") return BedDouble;
  if (cat === "beach") return Sun;
  if (cat === "orders") return ChefHat;
  if (cat === "addons") return Sparkles;
  return Receipt;
}

export default function UserFinancialModal({
  lookupTarget,
  onClose,
}: UserFinancialModalProps) {
  if (!lookupTarget || typeof document === "undefined") return null;
  return (
    <UserFinancialModalBody
      key={lookupTarget}
      lookupTarget={lookupTarget}
      onClose={onClose}
    />
  );
}

function UserFinancialModalBody({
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
  const [filter, setFilter] = useState<string>("all");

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

  const purchases: TracePurchase[] = useMemo(
    () => dossier?.financials?.purchases ?? [],
    [dossier],
  );

  const filtered = useMemo(() => {
    return purchases.filter((p) => {
      if (filter === "all") return true;
      if (filter === "unpaid") return !p.is_paid && !p.is_cancelled;
      return p.category === filter;
    });
  }, [purchases, filter]);

  const filterCounts = useMemo(() => {
    const map: Record<string, number> = {
      all: purchases.length,
      unpaid: purchases.filter((p) => !p.is_paid && !p.is_cancelled).length,
      bookings: 0,
      beach: 0,
      addons: 0,
      orders: 0,
    };
    for (const p of purchases) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [purchases]);

  const fullName = dossier
    ? [dossier.user.first_name, dossier.user.last_name].filter(Boolean).join(" ") ||
      dossier.user.email
    : lookupTarget;

  const totalBilled = dossier?.financials?.total_billed_ron ?? dossier?.summary.total_spent_ron ?? 0;
  const totalPaid = dossier?.financials?.total_paid_ron ?? dossier?.summary.total_paid_ron ?? 0;
  const balanceDue = dossier?.financials?.balance_due_ron ?? dossier?.summary.balance_due_ron ?? 0;
  const breakdown = dossier?.financials?.breakdown ?? {
    bookings_ron: 0,
    addons_ron: 0,
    orders_ron: 0,
    beach_ron: 0,
  };

  const handleExportJson = () => {
    if (!dossier) return;
    const payload = {
      trace_code: dossier.trace_code,
      user: dossier.user,
      financials: dossier.financials,
      generated_at: dossier.generated_at,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `situatie-financiara-${dossier.trace_code}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast(`Situația financiară ${dossier.trace_code} a fost descărcată.`, "success");
  };

  return createPortal(
    <div
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="Situație financiară utilizator"
      className="fixed inset-0 z-[9925] flex items-center justify-center p-2 sm:p-5"
    >
      <div
        className="fixed inset-0 bg-[#041026]/65 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex max-h-[90vh] w-full max-w-[960px] flex-col overflow-hidden rounded-[26px] border border-[#cce3f9] bg-white shadow-[0_38px_100px_-24px_rgba(4,16,38,0.62)]"
      >
        {/* Header */}
        <header className="shrink-0 bg-gradient-to-r from-[#06152d] via-[#081c3b] to-[#0f2950] px-5 py-4 sm:px-7 sm:py-5 text-white">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0284c7]/25 border border-sky-300/35 text-sky-300">
                <Wallet size={20} />
              </span>
              <div className="min-w-0">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-sky-300">
                  Situație financiară și achiziții
                </span>
                <h2 className="m-0 mt-1 text-[19px] sm:text-[22px] font-extrabold text-white truncate">
                  {fullName}
                </h2>
                {dossier && (
                  <p className="m-0 mt-0.5 text-[12.5px] text-sky-100/75 truncate">
                    {dossier.user.email} · {dossier.trace_code}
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
                aria-label="Închide situația financiară"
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
                Se calculează situația financiară a oaspetelui…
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
              {/* 4 Financial KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-[#cde0f3] bg-[#eef6ff] p-4">
                  <span className="block text-[10.5px] font-bold uppercase tracking-wider text-[#0369a1]">
                    Total facturat
                  </span>
                  <span className="mt-1.5 block text-[22px] font-extrabold text-[#081c3b] tabular-nums">
                    {money(totalBilled)}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    {purchases.length} {purchases.length === 1 ? "achiziție" : "achiziții"}
                  </span>
                </div>

                <div className="rounded-2xl border border-[#dce8f5] bg-white p-4">
                  <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    Total achitat
                  </span>
                  <span className="mt-1.5 block text-[22px] font-extrabold text-[#0284c7] tabular-nums">
                    {money(totalPaid)}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    Încasat online / recepție
                  </span>
                </div>

                <div
                  className={`rounded-2xl border p-4 ${
                    balanceDue > 0
                      ? "border-[#f3c5bf] bg-[#fff4f2]"
                      : "border-emerald-200 bg-emerald-50/60"
                  }`}
                >
                  <span
                    className={`block text-[10.5px] font-bold uppercase tracking-wider ${
                      balanceDue > 0 ? "text-[#a93c34]" : "text-emerald-700"
                    }`}
                  >
                    Rest de plată
                  </span>
                  <span
                    className={`mt-1.5 block text-[22px] font-extrabold tabular-nums ${
                      balanceDue > 0 ? "text-[#a93c34]" : "text-emerald-700"
                    }`}
                  >
                    {money(balanceDue)}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    {balanceDue > 0 ? "Sold deschis de încasat" : "Achitat integral"}
                  </span>
                </div>

                <div className="rounded-2xl border border-[#dce8f5] bg-white p-4">
                  <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    <Award size={12} className="text-[#0284c7]" />
                    <span>{dossier.summary.loyalty_tier ? `VIP ${dossier.summary.loyalty_tier}` : "Program VIP"}</span>
                  </span>
                  <span className="mt-1.5 block text-[22px] font-extrabold text-[#081c3b] tabular-nums">
                    {dossier.summary.loyalty_points} pct
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    {dossier.summary.loyalty_transactions} tranzacții puncte
                  </span>
                </div>
              </div>

              {/* Category Breakdown Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: "Cazare", value: breakdown.bookings_ron, Icon: BedDouble },
                  { label: "Plajă privată", value: breakdown.beach_ron, Icon: Sun },
                  { label: "Suplimente folio", value: breakdown.addons_ron, Icon: Sparkles },
                  { label: "Room Service", value: breakdown.orders_ron, Icon: ChefHat },
                ].map(({ label, value, Icon }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 rounded-2xl border border-[#e3edf7] bg-white px-3.5 py-3"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce8f5] bg-[#f4f9ff] text-[#0284c7]">
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-semibold text-slate-500 truncate">
                        {label}
                      </span>
                      <span className="block text-[14px] font-extrabold text-[#081c3b] tabular-nums">
                        {money(value)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Filter Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                {PURCHASE_FILTERS.map((f) => {
                  const cnt = filterCounts[f.key] ?? 0;
                  if (f.key !== "all" && cnt === 0) return null;
                  const active = filter === f.key;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setFilter(f.key)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-bold transition cursor-pointer ${
                        active
                          ? "border-[#081c3b] bg-[#081c3b] text-white"
                          : f.key === "unpaid" && cnt > 0
                            ? "border-[#f3c5bf] bg-[#fff4f2] text-[#a93c34] hover:border-[#a93c34]"
                            : "border-[#dce7f4] bg-white text-[#133466] hover:border-[#0284c7]"
                      }`}
                    >
                      <span>{f.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                          active
                            ? "bg-white/20 text-white"
                            : f.key === "unpaid" && cnt > 0
                              ? "bg-white text-[#a93c34]"
                              : "bg-[#eef6ff] text-[#0284c7]"
                        }`}
                      >
                        {cnt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Purchases Table */}
              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#cde0f3] bg-white p-10 text-center">
                  <CheckCircle2 size={28} className="mx-auto text-[#0284c7]" />
                  <p className="m-0 mt-2 text-[14px] font-bold text-[#081c3b]">
                    Nicio achiziție în această categorie
                  </p>
                  <p className="m-0 mt-1 text-[12.5px] text-slate-500">
                    Utilizatorul nu are încă rezervări, servicii de plajă sau comenzi înregistrate pentru filtrul selectat.
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-[#dce8f5] bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-[13px] border-collapse">
                      <thead>
                        <tr className="border-b border-[#edf3fa] bg-[#f7faff] text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-3 pl-4 pr-3">Categorie</th>
                          <th className="py-3 px-3">Serviciu / Produs</th>
                          <th className="py-3 px-3">Dată</th>
                          <th className="py-3 px-3 text-right">Sumă</th>
                          <th className="py-3 pl-3 pr-4 text-right">Status plată</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eef3f9]">
                        {filtered.map((p) => {
                          const Icon = categoryIcon(p.category);
                          return (
                            <tr key={p.id} className="hover:bg-[#f8fbff] transition-colors">
                              <td className="py-3 pl-4 pr-3 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4e4f5] bg-[#f4f9ff] px-2.5 py-1 text-[11px] font-bold text-[#0369a1]">
                                  <Icon size={12} />
                                  {p.category_label}
                                </span>
                              </td>
                              <td className="py-3 px-3">
                                <div className="font-bold text-[#081c3b]">{p.title}</div>
                                {p.reference && (
                                  <span className="font-mono text-[11px] text-slate-400">
                                    Ref: #{p.reference}
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3 text-[12px] text-slate-500 whitespace-nowrap tabular-nums">
                                {p.date ? dateTimeFmt(p.date) : "—"}
                              </td>
                              <td className="py-3 px-3 text-right font-extrabold text-[#081c3b] whitespace-nowrap tabular-nums">
                                {money(p.amount_ron)}
                              </td>
                              <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    p.is_cancelled
                                      ? "bg-slate-100 text-slate-500"
                                      : p.is_paid
                                        ? "bg-[#eef6ff] text-[#0369a1]"
                                        : "bg-[#fff4f2] text-[#a93c34]"
                                  }`}
                                >
                                  {p.is_cancelled ? "Anulat" : p.is_paid ? "Achitat" : "De plată"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
