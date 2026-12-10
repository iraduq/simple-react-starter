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
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { money } from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import {
  SectionHeader,
  Card,
  PrimaryButton,
  GhostButton,
  Modal,
  Field,
  TextInput,
  Select,
  Badge,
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
  const [simResult, setSimResult] = useState<{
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
      } catch (err) {
        if (!silent) toast((err as Error)?.message || "Eroare la încărcarea cupoanelor.", "error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    void loadCoupons();
  }, [loadCoupons]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => loadCoupons(true),
  });

  const handleCopy = (c: string) => {
    navigator.clipboard.writeText(c);
    setCopiedCode(c);
    toast(`Codul ${c} a fost copiat! Îl poți lipi direct în Email Studio.`, "success");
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
          description: description.trim() || `Campanie Promoțională ${code.trim().toUpperCase()}`,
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
      toast(`Cuponul ${created.code} a fost creat și este activ la Checkout!`, "success");
    } catch (err) {
      toast((err as Error)?.message || "Eroare la salvarea cuponului.", "error");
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
    } catch (err) {
      toast((err as Error)?.message || "Nu am putut modifica starea cuponului.", "error");
    }
  };

  const handleDelete = async (item: PromoCouponItem) => {
    try {
      await apiFetch(`/coupons/${item.id}`, { method: "DELETE" });
      setCoupons((prev) => prev.filter((c) => c.id !== item.id));
      toast(`Cuponul ${item.code} a fost șters.`, "success");
    } catch (err) {
      toast((err as Error)?.message || "Nu am putut șterge cuponul.", "error");
    }
  };

  const handleSimulate = async () => {
    try {
      const res = await apiFetch<{
        valid: boolean;
        discount_amount: number;
        final_total: number;
        description: string;
      }>("/coupons/validate", {
        method: "POST",
        body: JSON.stringify({
          code: simCode,
          subtotal: parseFloat(simSubtotal) || 0,
        }),
      });
      setSimResult(res);
      toast(`Reducere calculată: -${res.discount_amount} RON!`, "success");
    } catch (err) {
      setSimResult(null);
      toast((err as Error)?.message || "Codul nu este valid pentru această sumă.", "error");
    }
  };

  const activeCount = coupons.filter((c) => c.is_active).length;
  const totalUses = coupons.reduce((acc, c) => acc + (c.used_count || 0), 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Marketing și campanii promoționale"
        title="Cupoane promoționale și reduceri directe"
        description="Creează coduri promoționale pe care le trimiți prin Email Studio (Unlayer) și pe care oaspeții le aplică direct la pasul de rezervare a camerei."
        actions={
          <PrimaryButton onClick={() => setShowCreate(true)}>
            <Plus size={13} />
            <span>Creează cupon promoțional</span>
          </PrimaryButton>
        }
      />

      {/* ── STATISTICI ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Cupoane create", value: coupons.length, icon: TicketPercent, iconCls: "bg-[#f8fafd] border-[#e1e8f0] text-[#2a3b52]", valueCls: "text-[#0d2c5c]" },
          { label: "Active la checkout", value: activeCount, icon: Power, iconCls: "bg-[#e6f2ea] border-[#1f6b45]/20 text-[#1f6b45]", valueCls: "text-[#1f6b45]" },
          { label: "Utilizări oaspeți", value: totalUses, icon: Sparkles, iconCls: "bg-amber-50 border-amber-200 text-[#c69a3f]", valueCls: "text-[#c69a3f]" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-5">
              <div className="flex items-center gap-3">
                <span className={`w-10 h-10 rounded-xl border flex items-center justify-center ${s.iconCls}`}>
                  <Icon size={18} />
                </span>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">{s.label}</span>
                  <div className={`font-['Outfit',sans-serif] text-[26px] font-bold leading-none mt-1 tabular-nums ${s.valueCls}`}>
                    {s.value}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* ── SIMULATOR ── */}
      <Card className="p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <Badge tone="gold">
              <Sparkles size={12} className="inline-block mr-1" />
              Integrat cu Email Studio și checkout
            </Badge>
            <h3 className="font-['Outfit',sans-serif] text-[18px] font-bold text-[#0d2c5c] leading-tight">
              Testează în timp real cum se aplică reducerea
            </h3>
            <p className="text-[13px] text-[#6b7c99] leading-relaxed">
              Orice cupon activ poate fi introdus de client în pagina camerei înainte de confirmarea rezervării. Reducerea se scade automat din prețul total și contorul de utilizări crește.
            </p>
          </div>

          <div className="w-full lg:w-auto rounded-2xl bg-[#f8fafd]/70 border border-[#e1e8f0]/70 p-4 flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1">Cod cupon</label>
              <input
                value={simCode}
                onChange={(e) => setSimCode(e.target.value.toUpperCase())}
                className="px-3 py-2 rounded-xl bg-white border border-[#e1e8f0] text-[#0d2c5c] font-mono font-bold text-sm w-36 focus:outline-none focus:border-[#0d2c5c]"
                placeholder="VARA2026"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mb-1">Valoare sejur (RON)</label>
              <input
                type="number"
                value={simSubtotal}
                onChange={(e) => setSimSubtotal(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white border border-[#e1e8f0] text-[#0d2c5c] font-bold text-sm w-32 focus:outline-none focus:border-[#0d2c5c] tabular-nums"
              />
            </div>
            <PrimaryButton onClick={handleSimulate}>
              <Calculator size={13} />
              <span>Simulează</span>
            </PrimaryButton>
            {simResult && (
              <div className="w-full text-[12px] bg-[#e6f2ea] border border-[#1f6b45]/20 text-[#2a3b52] rounded-xl px-3 py-2 flex flex-wrap items-center gap-2">
                <span>Discount: <strong className="text-[#1f6b45]">-{money(simResult.discount_amount)}</strong></span>
                <span className="text-[#6b7c99]">→</span>
                <span>Total final: <strong className="text-[#0d2c5c]">{money(simResult.final_total)}</strong></span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* ── GRID CUPOANE ── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 rounded-2xl bg-white/60 border border-[#e1e8f0] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {paged.slice.map((c) => {
              const usagePct = c.max_uses ? Math.min(100, Math.round((c.used_count / c.max_uses) * 100)) : 0;
              const isPercent = c.discount_type === "percent";
              return (
                <Card key={c.id} className={`p-5 flex flex-col justify-between transition-opacity ${c.is_active ? "" : "opacity-60"}`}>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${isPercent ? "bg-amber-50 border-amber-200 text-[#c69a3f]" : "bg-blue-50 border-blue-200 text-[#003580]"}`}>
                          <TicketPercent size={18} />
                        </span>
                        <div className="min-w-0">
                          <div className="font-mono text-[15px] font-bold text-[#0d2c5c] leading-tight truncate">{c.code}</div>
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                            {isPercent ? "Reducere procentuală" : "Sumă fixă"}
                          </span>
                        </div>
                      </div>
                      <Badge tone={c.is_active ? "green" : "muted"}>
                        {c.is_active && <span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45] animate-pulse inline-block mr-1" />}
                        {c.is_active ? "Activ" : "Dezactivat"}
                      </Badge>
                    </div>

                    <div className={`font-['Outfit',sans-serif] text-[26px] font-bold mb-1 ${isPercent ? "text-[#c69a3f]" : "text-[#003580]"}`}>
                      {isPercent ? `-${c.discount_value}%` : `-${c.discount_value} RON`}
                    </div>
                    <p className="text-[13px] text-[#6b7c99] mb-4 leading-relaxed">{c.description}</p>

                    <div className="space-y-2.5 text-[13px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#6b7c99]">Prag minim rezervare:</span>
                        <span className="font-bold text-[#0d2c5c]">
                          {c.min_booking_amount > 0 ? money(c.min_booking_amount) : "Fără prag"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#6b7c99]">Utilizări oaspeți:</span>
                        <span className="font-bold text-emerald-700 tabular-nums">
                          {c.used_count} {c.max_uses ? `/ ${c.max_uses}` : "(nelimitat)"}
                        </span>
                      </div>
                      {c.max_uses ? (
                        <div className="w-full h-1.5 bg-[#eef2f7] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${usagePct >= 90 ? "bg-rose-500" : usagePct >= 60 ? "bg-[#c69a3f]" : "bg-[#1f6b45]"}`}
                            style={{ width: `${usagePct}%` }}
                          />
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#eef2f7] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(c.code)}
                      className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#c69a3f] hover:underline cursor-pointer"
                    >
                      {copiedCode === c.code ? (
                        <>
                          <Check size={12} className="text-[#1f6b45]" /> <span className="text-[#1f6b45]">Copiat!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} /> <span>Copiază pt. Email Studio</span>
                        </>
                      )}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(c)}
                        title={c.is_active ? "Dezactivează cuponul" : "Activează cuponul"}
                        className={`w-8 h-8 rounded-xl border inline-flex items-center justify-center transition cursor-pointer ${
                          c.is_active
                            ? "border-[#1f6b45]/20 bg-[#e6f2ea] text-[#1f6b45] hover:bg-[#d9ecdf]"
                            : "border-[#e1e8f0] bg-white text-[#6b7c99] hover:bg-[#f8fafd]"
                        }`}
                      >
                        <Power size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        title="Șterge cuponul"
                        className="w-8 h-8 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100/70 inline-flex items-center justify-center transition cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </Card>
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

      {/* Modal Creare Cupon */}
      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Creează Cupon Promoțional Nou"
        subtitle="Codul va putea fi folosit imediat de oaspeți în pagina camerei și inclus în șabloanele Email Studio."
        footer={
          <>
            <GhostButton onClick={() => setShowCreate(false)}>Anulează</GhostButton>
            <PrimaryButton disabled={saving} onClick={handleCreate}>
              <Mail size={13} />
              {saving ? "Se salvează..." : "Activează Cuponul"}
            </PrimaryButton>
          </>
        }
      >
        <div className="space-y-4">
          {/* Live coastal coupon preview */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/65 px-4 py-3.5">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0369a1]">
                Previzualizare cupon activ
              </span>
              <span className="mt-1 inline-flex items-center rounded-lg bg-[#0f2950] px-2.5 py-1 font-mono text-[13px] font-extrabold tracking-widest text-white">
                {code.trim() || "CODCUPON"}
              </span>
            </div>
            <div className="text-right">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Beneficiu aplicat
              </span>
              <span className="text-[16px] font-extrabold text-[#0284c7] tabular-nums">
                {discountValue ? (discountType === "percent" ? `-${discountValue}%` : `-${discountValue} RON`) : "—"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Cod Promoțional (fără spații)">
              <TextInput
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="ex: VARA2026 sau RUSALII15"
                className="font-mono uppercase tracking-wider"
              />
            </Field>

            <Field label="Tip Reducere">
              <Select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")}
              >
                <option value="percent">Procentuală (%)</option>
                <option value="fixed">Sumă Fixă în RON</option>
              </Select>
            </Field>

            <Field label={discountType === "percent" ? "Procent Reducere (%)" : "Sumă Reducere (RON)"}>
              <TextInput
                type="number"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder="ex: 15"
              />
            </Field>

            <Field label="Valoare Minimă Rezervare (RON)">
              <TextInput
                type="number"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                placeholder="ex: 500"
              />
            </Field>

            <Field label="Număr Maxim de Utilizări (0 = nelimitat)">
              <TextInput
                type="number"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="ex: 100"
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Descriere Campanie (afișată oaspetelui la aplicarea codului)">
                <TextInput
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="ex: Campanie Newsletter Vara 2026 — 15% reducere la orice suită"
                />
              </Field>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
