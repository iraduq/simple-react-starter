import { useCallback, useEffect, useState } from "react";
import {
  TicketPercent,
  Plus,
  Copy,
  Check,
  Trash2,
  Power,
  Sparkles,
  Mail,
  Calculator,
  ArrowRight,
  Tag,
  CheckCircle2,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { money } from "../../lib/admin";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import {
  SectionHeader,
  PrimaryButton,
  GhostButton,
  Modal,
  Field,
  TextInput,
  Select,
  Pagination,
  usePaged,
} from "./ui";

export interface PromoCouponItem {
  id: string;
  code: string;
  description: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_booking_amount: number;
  max_uses: number | null;
  used_count: number;
  valid_until: string | null;
  is_active: boolean;
  created_at?: string | null;
}

export default function CouponsTab() {
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<PromoCouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const paged = usePaged(coupons, 6);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Modal creare cupon nou
  const [showCreate, setShowCreate] = useState(false);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountValue, setDiscountValue] = useState("15");
  const [minAmount, setMinAmount] = useState("500");
  const [maxUses, setMaxUses] = useState("100");
  const [saving, setSaving] = useState(false);

  // Simulator rapid
  const [simCode, setSimCode] = useState("VARA2026");
  const [simSubtotal, setSimSubtotal] = useState("1400");
  const [simBusy, setSimBusy] = useState(false);
  const [simResult, setSimResult] = useState<{
    code: string;
    subtotal: number;
    discount_amount: number;
    final_total: number;
    description: string;
  } | null>(null);

  const loadCoupons = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const data = await apiFetch<PromoCouponItem[]>("/coupons");
        setCoupons(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        if (!silent) toast(humanizeError(err, "admin").message, "error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    let active = true;
    apiFetch<PromoCouponItem[]>("/coupons")
      .then((data) => {
        if (!active) return;
        setCoupons(Array.isArray(data) ? data : []);
      })
      .catch((err: unknown) => {
        if (!active) return;
        toast(humanizeError(err, "admin").message, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => loadCoupons(true),
  });

  const handleCopy = (c: string) => {
    void navigator.clipboard.writeText(c);
    setCopiedCode(c);
    toast(`Codul ${c} a fost copiat. Îl poți lipi direct în Email Studio.`, "success");
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCreate = async () => {
    if (!code.trim()) {
      toast("Introdu un cod promoțional (ex: VARA2026).", "error");
      return;
    }
    setSaving(true);
    try {
      const created = await apiFetch<PromoCouponItem>("/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          description: description.trim() || `Campanie promoțională ${code.trim().toUpperCase()}`,
          discount_type: discountType,
          discount_value: parseFloat(discountValue) || 10,
          min_booking_amount: parseFloat(minAmount) || 0,
          max_uses: parseInt(maxUses, 10) > 0 ? parseInt(maxUses, 10) : null,
          is_active: true,
        }),
      });
      setCoupons((prev) => [created, ...prev]);
      setShowCreate(false);
      setCode("");
      setDescription("");
      toast(`Cuponul ${created.code} a fost creat și este activ la rezervare.`, "success");
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: PromoCouponItem) => {
    try {
      const updated = await apiFetch<PromoCouponItem>(`/coupons/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !item.is_active }),
      });
      setCoupons((prev) => prev.map((c) => (c.id === item.id ? updated : c)));
      toast(
        `Cuponul ${updated.code} a fost ${updated.is_active ? "activat" : "dezactivat"}.`,
        "info",
      );
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    }
  };

  const handleDelete = async (item: PromoCouponItem) => {
    try {
      await apiFetch(`/coupons/${item.id}`, { method: "DELETE" });
      setCoupons((prev) => prev.filter((c) => c.id !== item.id));
      toast(`Cuponul ${item.code} a fost șters.`, "success");
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    }
  };

  const runSimulate = async (targetCode: string, targetSubtotal: string) => {
    const cleanCode = targetCode.trim().toUpperCase();
    const subtotalNum = parseFloat(targetSubtotal) || 0;
    if (!cleanCode) {
      toast("Introdu un cod de cupon pentru simulare.", "error");
      return;
    }
    setSimBusy(true);
    try {
      const res = await apiFetch<{
        valid: boolean;
        discount_amount: number;
        final_total: number;
        description: string;
      }>("/coupons/validate", {
        method: "POST",
        body: JSON.stringify({
          code: cleanCode,
          subtotal: subtotalNum,
        }),
      });
      setSimResult({
        code: cleanCode,
        subtotal: subtotalNum,
        discount_amount: res.discount_amount,
        final_total: res.final_total,
        description: res.description,
      });
      toast(`Reducere calculată: -${money(res.discount_amount)}`, "success");
    } catch (err: unknown) {
      setSimResult(null);
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setSimBusy(false);
    }
  };

  const activeCoupons = coupons.filter((c) => c.is_active);
  const activeCount = activeCoupons.length;
  const totalUses = coupons.reduce((acc, c) => acc + (c.used_count || 0), 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Marketing și campanii promoționale"
        title="Cupoane promoționale și reduceri directe"
        description="Creează coduri promoționale pe care le trimiți prin Email Studio și pe care oaspeții le aplică direct la pasul de rezervare a camerei."
        actions={
          <PrimaryButton onClick={() => setShowCreate(true)}>
            <Plus size={14} />
            <span>Creează cupon promoțional</span>
          </PrimaryButton>
        }
      />

      {/* ── STATISTICI COASTAL ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#dce6f2] bg-white p-5 shadow-[0_10px_24px_-20px_rgba(15,41,80,0.2)]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Cupoane create
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] text-[#133466]">
              <TicketPercent size={17} />
            </span>
          </div>
          <div className="mt-2.5 text-[28px] font-extrabold leading-none text-[#133466] tabular-nums">
            {coupons.length}
          </div>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            Coduri configurate în sistem
          </p>
        </div>

        <div className="rounded-2xl border border-[#dce6f2] bg-white p-5 shadow-[0_10px_24px_-20px_rgba(15,41,80,0.2)]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Active la rezervare
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={17} />
            </span>
          </div>
          <div className="mt-2.5 text-[28px] font-extrabold leading-none text-emerald-700 tabular-nums">
            {activeCount}
          </div>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            {coupons.length > 0
              ? `${Math.round((activeCount / coupons.length) * 100)}% disponibile acum pentru oaspeți`
              : "Niciun cod activ momentan"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#cce3f9] bg-gradient-to-br from-[#f4f9ff] via-white to-[#eef6ff]/60 p-5 shadow-[0_10px_24px_-20px_rgba(2,132,199,0.25)]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0369a1]">
              Utilizări oaspeți
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f2950] text-white shadow-xs">
              <Sparkles size={16} className="text-sky-200" />
            </span>
          </div>
          <div className="mt-2.5 text-[28px] font-extrabold leading-none text-[#0284c7] tabular-nums">
            {totalUses}
          </div>
          <p className="mt-1.5 mb-0 text-[12px] text-slate-500">
            Reduceri aplicate pe rezervări directe
          </p>
        </div>
      </div>

      {/* ── SIMULATOR LIVE ── */}
      <div className="overflow-hidden rounded-2xl border border-[#dce6f2] bg-white shadow-[0_12px_28px_-22px_rgba(15,41,80,0.2)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 p-5 sm:p-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-[11px] font-bold text-[#0369a1]">
              <Sparkles size={12} className="text-[#0284c7]" />
              Integrat cu Email Studio și pagina de rezervare
            </span>
            <h3 className="m-0 text-[17px] font-bold text-[#133466] leading-snug">
              Testează în timp real cum se aplică reducerea
            </h3>
            <p className="m-0 text-[13px] text-slate-500 leading-relaxed">
              Orice cupon activ poate fi introdus de oaspete înainte de confirmarea rezervării. Reducerea se scade automat din total, iar contorul de utilizări se actualizează live.
            </p>
            {activeCoupons.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-semibold text-slate-400 mr-1">
                  Test rapid:
                </span>
                {activeCoupons.slice(0, 4).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSimCode(c.code);
                      void runSimulate(c.code, simSubtotal);
                    }}
                    className={`rounded-lg border px-2 py-0.5 font-mono text-[11px] font-bold transition cursor-pointer ${
                      simCode === c.code
                        ? "border-[#0284c7] bg-[#eef6ff] text-[#0369a1]"
                        : "border-[#dce6f2] bg-[#f8fbff] text-[#133466] hover:border-[#0284c7]/60 hover:bg-[#eef6ff]"
                    }`}
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="w-full lg:w-auto lg:min-w-[420px] rounded-2xl border border-[#dce6f2] bg-[#f4f8fd] p-4 space-y-3">
            <div className="flex flex-wrap items-end gap-2.5">
              <div className="flex-1 min-w-[130px]">
                <label className="block text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500 mb-1.5">
                  Cod cupon
                </label>
                <input
                  value={simCode}
                  onChange={(e) => setSimCode(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border border-[#dce6f2] bg-white px-3 py-2 font-mono text-[13px] font-bold text-[#133466] outline-none transition focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/10"
                  placeholder="VARA2026"
                />
              </div>
              <div className="w-36">
                <label className="block text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500 mb-1.5">
                  Valoare sejur (RON)
                </label>
                <input
                  type="number"
                  value={simSubtotal}
                  onChange={(e) => setSimSubtotal(e.target.value)}
                  className="w-full rounded-xl border border-[#dce6f2] bg-white px-3 py-2 text-[13px] font-bold text-[#133466] outline-none transition focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/10 tabular-nums"
                />
              </div>
              <button
                type="button"
                disabled={simBusy}
                onClick={() => void runSimulate(simCode, simSubtotal)}
                className="inline-flex h-[38px] items-center gap-1.5 rounded-xl border-none bg-[#0f2950] px-4 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-[#0284c7] disabled:opacity-50 cursor-pointer"
              >
                <Calculator size={14} />
                <span>{simBusy ? "Se verifică..." : "Simulează"}</span>
              </button>
            </div>

            {simResult && (
              <div className="rounded-xl border border-[#cce3f9] bg-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="rounded-md bg-[#eef6ff] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0369a1]">
                    {simResult.code}
                  </span>
                  <span className="line-through text-slate-400 tabular-nums">
                    {money(simResult.subtotal)}
                  </span>
                  <ArrowRight size={13} className="text-[#0284c7]" />
                  <strong className="text-[#133466] text-[13.5px] tabular-nums">
                    {money(simResult.final_total)}
                  </strong>
                </div>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-bold text-emerald-700 tabular-nums">
                  Economie -{money(simResult.discount_amount)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── GRID VOUCHERE CUPOANE ── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-white border border-[#dce6f2] animate-pulse" />
          ))}
        </div>
      ) : coupons.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cce3f9] bg-[#f8fbff] p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef6ff] text-[#0284c7]">
            <Tag size={22} />
          </div>
          <h4 className="m-0 text-[15.5px] font-bold text-[#133466]">
            Nu există încă niciun cupon promoțional
          </h4>
          <p className="mt-1 mb-5 text-[13px] text-slate-500">
            Creează primul cod de reducere pentru campaniile tale din Email Studio și rezervări directe.
          </p>
          <PrimaryButton onClick={() => setShowCreate(true)}>
            <Plus size={14} />
            <span>Creează primul cupon</span>
          </PrimaryButton>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {paged.slice.map((c) => {
              const usagePct = c.max_uses
                ? Math.min(100, Math.round((c.used_count / c.max_uses) * 100))
                : 0;
              const isPercent = c.discount_type === "percent";

              return (
                <div
                  key={c.id}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#dce6f2] bg-white shadow-[0_10px_28px_-22px_rgba(15,41,80,0.24)] transition-all duration-200 hover:border-[#93c5fd] hover:shadow-[0_14px_30px_-20px_rgba(2,132,199,0.28)] ${
                    c.is_active ? "" : "opacity-65"
                  }`}
                >
                  {/* Top accent bar */}
                  <div
                    className={`h-1 w-full ${
                      !c.is_active
                        ? "bg-slate-200"
                        : isPercent
                          ? "bg-gradient-to-r from-[#0284c7] via-[#38bdf8] to-[#0284c7]"
                          : "bg-gradient-to-r from-[#0f2950] via-[#13407e] to-[#0284c7]"
                    }`}
                  />

                  {/* Voucher Header */}
                  <div className="px-5 pt-4 pb-3.5 bg-gradient-to-b from-[#f7fbff] to-white">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                            isPercent
                              ? "border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]"
                              : "border-[#0f2950] bg-[#0f2950] text-white"
                          }`}
                        >
                          <TicketPercent size={18} />
                        </span>
                        <div className="min-w-0">
                          <div className="font-mono text-[15px] font-extrabold tracking-wide text-[#133466] leading-tight truncate">
                            {c.code}
                          </div>
                          <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                            {isPercent ? "Reducere procentuală" : "Sumă fixă"}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${
                          c.is_active
                            ? "border-emerald-200/80 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            c.is_active ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                        />
                        {c.is_active ? "Activ" : "Dezactivat"}
                      </span>
                    </div>

                    {/* Discount Hero Value */}
                    <div className="mt-4 flex items-baseline gap-2">
                      <span
                        className={`text-[30px] font-extrabold tracking-tight leading-none tabular-nums ${
                          isPercent ? "text-[#0284c7]" : "text-[#133466]"
                        }`}
                      >
                        {isPercent ? `-${c.discount_value}%` : `-${c.discount_value} RON`}
                      </span>
                      <span className="text-[11.5px] font-semibold text-slate-400">
                        {isPercent ? "din sejur" : "reducere directă"}
                      </span>
                    </div>

                    <p className="mt-2 mb-0 text-[12.5px] leading-relaxed text-slate-500 min-h-[38px]">
                      {c.description}
                    </p>
                  </div>

                  {/* Perforated Ticket Divider */}
                  <div className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className="h-4 w-2.5 rounded-r-full border-y border-r border-[#dce6f2] bg-[#f5f8fc] -ml-px shrink-0"
                    />
                    <div className="flex-1 border-t border-dashed border-[#dce6f2]" />
                    <span
                      aria-hidden="true"
                      className="h-4 w-2.5 rounded-l-full border-y border-l border-[#dce6f2] bg-[#f5f8fc] -mr-px shrink-0"
                    />
                  </div>

                  {/* Voucher Details & Usage */}
                  <div className="px-5 py-3.5 bg-[#fafcff] space-y-2.5 text-[12.5px]">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-[#edf3fa] bg-white px-3 py-2">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                          Prag minim
                        </span>
                        <span className="mt-0.5 block font-bold text-[#133466] tabular-nums">
                          {c.min_booking_amount > 0 ? money(c.min_booking_amount) : "Fără prag"}
                        </span>
                      </div>
                      <div className="rounded-xl border border-[#edf3fa] bg-white px-3 py-2">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                          Utilizări
                        </span>
                        <span className="mt-0.5 block font-bold text-[#0369a1] tabular-nums">
                          {c.used_count} {c.max_uses ? `/ ${c.max_uses}` : "· nelimitat"}
                        </span>
                      </div>
                    </div>

                    {c.max_uses ? (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 tabular-nums">
                          <span>Grad de utilizare</span>
                          <span className={usagePct >= 90 ? "text-rose-600" : "text-[#0369a1]"}>
                            {usagePct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e6eff8]">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              usagePct >= 90
                                ? "bg-rose-500"
                                : "bg-gradient-to-r from-[#0f2950] to-[#0284c7]"
                            }`}
                            style={{ width: `${Math.max(4, usagePct)}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-[11px] text-slate-400 px-0.5">
                        <span>Disponibilitate</span>
                        <span className="font-semibold text-emerald-700">Utilizări nelimitate</span>
                      </div>
                    )}
                  </div>

                  {/* Voucher Actions Footer */}
                  <div className="border-t border-[#eef3f9] bg-white px-5 py-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(c.code)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-[#f4f8fd] px-3 py-1.5 text-[11.5px] font-bold text-[#133466] transition hover:border-[#0284c7] hover:bg-[#eef6ff] hover:text-[#0369a1] cursor-pointer"
                    >
                      {copiedCode === c.code ? (
                        <>
                          <Check size={13} className="text-emerald-600" />
                          <span className="text-emerald-700">Copiat!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} className="text-[#0284c7]" />
                          <span>Copiază pt. Email Studio</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(c)}
                        title={c.is_active ? "Dezactivează cuponul" : "Activează cuponul"}
                        aria-label={c.is_active ? `Dezactivează cuponul ${c.code}` : `Activează cuponul ${c.code}`}
                        className={`h-8 w-8 rounded-xl border inline-flex items-center justify-center transition cursor-pointer ${
                          c.is_active
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "border-[#dce6f2] bg-white text-slate-400 hover:bg-[#f4f8fd] hover:text-[#133466]"
                        }`}
                      >
                        <Power size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        title="Șterge cuponul"
                        aria-label={`Șterge cuponul ${c.code}`}
                        className="h-8 w-8 rounded-xl border border-rose-200/80 bg-rose-50 text-rose-600 hover:bg-rose-100 inline-flex items-center justify-center transition cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            page={paged.page}
            pages={paged.pages}
            total={paged.total}
            perPage={paged.perPage}
            onPage={paged.setPage}
            onPerPageChange={paged.setPerPage}
          />
        </div>
      )}

      {/* Modal creare cupon */}
      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        width="max-w-2xl"
        title="Creează cupon promoțional nou"
        subtitle="Codul va fi disponibil imediat la rezervare și poate fi inclus în campaniile Newsletter."
        footer={
          <>
            <GhostButton onClick={() => setShowCreate(false)}>Anulează</GhostButton>
            <PrimaryButton disabled={saving} onClick={handleCreate}>
              <Mail size={14} />
              {saving ? "Se salvează…" : "Activează cuponul"}
            </PrimaryButton>
          </>
        }
      >
        <div className="space-y-5">
          {/* Coastal Ticket Preview */}
          <div className="relative overflow-hidden rounded-2xl border border-[#14376b] bg-gradient-to-br from-[#06152d] via-[#081c3b] to-[#0f2d5e] p-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="block text-[11px] font-semibold text-sky-300">
                  Previzualizare cupon activ · Hotel Radu
                </span>
                <span className="mt-2 inline-flex items-center rounded-xl border border-sky-300/30 bg-white/10 px-3.5 py-1.5 font-mono text-[15px] font-bold tracking-[0.18em] text-white">
                  {code.trim() || "VARA2026"}
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[11px] font-medium text-sky-200/80">
                  Reducere aplicată
                </span>
                <span className="text-[28px] font-bold leading-none text-sky-300 tabular-nums">
                  {discountValue ? (discountType === "percent" ? `-${discountValue}%` : `-${discountValue} RON`) : "—"}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Cod promoțional (fără spații)">
              <TextInput
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="ex: VARA2026 sau RUSALII10"
                className="font-mono uppercase tracking-wider"
              />
            </Field>

            <Field label="Tip reducere">
              <Select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")}
              >
                <option value="percent">Procentuală (%)</option>
                <option value="fixed">Sumă fixă în RON</option>
              </Select>
            </Field>

            <Field label={discountType === "percent" ? "Procent reducere (%)" : "Sumă reducere (RON)"}>
              <TextInput
                type="number"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder="ex: 10"
              />
            </Field>

            <Field label="Valoare minimă rezervare (RON)">
              <TextInput
                type="number"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                placeholder="ex: 500"
              />
            </Field>

            <div className="sm:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Utilizări maxime (0 = nelimitat)">
                <TextInput
                  type="number"
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                  placeholder="ex: 100"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Descriere campanie (afișată oaspetelui)">
                  <TextInput
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="ex: Campanie newsletter vara 2026 — 10% reducere"
                  />
                </Field>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
