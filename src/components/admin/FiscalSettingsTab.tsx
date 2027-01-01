import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  FileText,
  Percent,
  RefreshCw,
  RotateCcw,
  Save,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import {
  applyFiscalSettingsUpdate,
  type FiscalSettingsAdmin,
  type FiscalSettingsUpdatePayload,
} from "../../lib/fiscalSettings";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import {
  Card,
  Field,
  GhostButton,
  PrimaryButton,
  SectionHeader,
  TextInput,
} from "./ui";

const EMPTY_FORM: FiscalSettingsUpdatePayload = {
  vat_rate_percent: 11,
  vat_food_percent: 11,
  vat_alcohol_drinks_percent: 21,
  vat_standard_services_percent: 21,
  currency: "RON",
  flexible_min_lead_days: 90,
  refund_window_days: 30,
  min_cancel_hours_before_checkin: 48,
  non_refundable_discount_percent: 10,
  breakfast_price_per_person: 35,
  company_name: "SC Hotel Radu Hospitality SRL",
  company_cui: "RO45812930",
  company_reg_com: "J13/1428/2021",
  company_address: "Str. Falezei nr. 14, Eforie Nord, Jud. Constanța",
  company_iban: "RO49 BTRL RONC RT05 8821 9401",
  company_bank: "Banca Transilvania — Constanța",
  company_email: "contact@hotelradu.ro",
  company_phone: "+40 722 100 200",
  invoice_series: "HRD",
};

function toPayload(src: FiscalSettingsAdmin): FiscalSettingsUpdatePayload {
  return {
    vat_rate_percent: Number(src.vat_rate_percent ?? 11),
    vat_food_percent: Number(src.vat_food_percent ?? 11),
    vat_alcohol_drinks_percent: Number(src.vat_alcohol_drinks_percent ?? 21),
    vat_standard_services_percent: Number(src.vat_standard_services_percent ?? 21),
    currency: src.currency || "RON",
    flexible_min_lead_days: Number(src.flexible_min_lead_days ?? 90),
    refund_window_days: Number(src.refund_window_days ?? 30),
    min_cancel_hours_before_checkin: Number(
      src.min_cancel_hours_before_checkin ?? 48,
    ),
    non_refundable_discount_percent: Number(
      src.non_refundable_discount_percent ?? 10,
    ),
    breakfast_price_per_person: Number(src.breakfast_price_per_person ?? 35),
    company_name: src.company_name || "",
    company_cui: src.company_cui || "",
    company_reg_com: src.company_reg_com || "",
    company_address: src.company_address || "",
    company_iban: src.company_iban || "",
    company_bank: src.company_bank || "",
    company_email: src.company_email || "",
    company_phone: src.company_phone || "",
    invoice_series: src.invoice_series || "HRD",
  };
}

function fmtRon(n: number): string {
  return `${new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n)} RON`;
}

function fmtDateTime(iso: string | null): string {
  if (!iso) return "Configurație inițială";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("ro-RO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export default function FiscalSettingsTab() {
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FiscalSettingsUpdatePayload>(EMPTY_FORM);
  const [baseline, setBaseline] =
    useState<FiscalSettingsUpdatePayload>(EMPTY_FORM);
  const [meta, setMeta] = useState<{
    updated_by: string | null;
    updated_at: string | null;
  }>({ updated_by: null, updated_at: null });

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<FiscalSettingsAdmin>(
        "/api/fiscal-settings/admin",
      );
      const next = toPayload(data);
      setForm(next);
      setBaseline(next);
      setMeta({
        updated_by: data.updated_by ?? null,
        updated_at: data.updated_at ?? null,
      });
      applyFiscalSettingsUpdate(next);
    } catch (err) {
      toast(humanizeError(err).message, "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(baseline),
    [form, baseline],
  );

  useAdminLiveSync({
    topic: "all",
    refetchOnFocus: false,
    onSync: (ev) => {
      if (ev?.event === "fiscal_settings_updated" && !isDirty) {
        void loadSettings();
      }
    },
  });

  const setField = <K extends keyof FiscalSettingsUpdatePayload>(
    key: K,
    value: FiscalSettingsUpdatePayload[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!form.company_name.trim() || !form.company_cui.trim()) {
      toast("Completează denumirea firmei și CUI-ul înainte de salvare.", "error");
      return;
    }
    setSaving(true);
    try {
      const saved = await apiFetch<FiscalSettingsAdmin>(
        "/api/fiscal-settings/admin",
        {
          method: "PUT",
          body: JSON.stringify(form),
        },
      );
      const next = toPayload(saved);
      setForm(next);
      setBaseline(next);
      setMeta({
        updated_by: saved.updated_by ?? null,
        updated_at: saved.updated_at ?? null,
      });
      applyFiscalSettingsUpdate(next);
      toast(
        `Setările fiscale au fost salvate live (TVA ${next.vat_rate_percent}%).`,
        "success",
      );
    } catch (err) {
      toast(humanizeError(err).message, "error");
    } finally {
      setSaving(false);
    }
  };

  // Live simulations
  const sampleNet = 1000;
  const vatRate = Math.max(0, Math.min(50, Number(form.vat_rate_percent) || 0)) / 100;
  const sampleVat = Math.round(sampleNet * vatRate * 100) / 100;
  const sampleGross = Math.round((sampleNet + sampleVat) * 100) / 100;
  const nrDiscount = Math.max(
    0,
    Math.min(50, Number(form.non_refundable_discount_percent) || 0),
  );
  const sampleNrGross = Math.round(sampleGross * (1 - nrDiscount / 100) * 100) / 100;
  const breakfastTwoGuests =
    Math.round(Math.max(0, Number(form.breakfast_price_per_person) || 0) * 2 * 100) /
    100;
  const minCancelDays =
    form.min_cancel_hours_before_checkin > 0
      ? Math.ceil(form.min_cancel_hours_before_checkin / 24)
      : 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Configurație live · fără redeploy"
        title="Setări fiscale și comerciale"
        description="Modificările aplicate aici actualizează instant cota TVA, pragurile de anulare/rambursare, planurile tarifare și antetul facturilor PDF emise oaspeților."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <GhostButton
              type="button"
              onClick={() => void loadSettings()}
              disabled={loading || saving}
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : undefined}
              />
              Reîncarcă
            </GhostButton>
            {isDirty && (
              <GhostButton
                type="button"
                onClick={() => setForm(baseline)}
                disabled={saving}
              >
                <RotateCcw size={14} />
                Anulează
              </GhostButton>
            )}
            <PrimaryButton
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || loading || !isDirty}
            >
              <Save size={14} />
              {saving ? "Se salvează..." : "Salvează live"}
            </PrimaryButton>
          </div>
        }
      />

      {/* Coastal Live Status Strip */}
      <div className="relative overflow-hidden rounded-3xl border border-[#1a3e72]/20 bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] p-5 sm:p-6 text-white shadow-[0_18px_40px_-24px_rgba(8,28,59,0.55)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#0284c7]/25 blur-3xl"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/15 px-3 py-1 text-[11px] font-bold tracking-wide text-sky-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Propagare automată · Pricing, Checkout, Folio & PDF
            </div>
            <h3 className="text-[17px] sm:text-[19px] font-extrabold tracking-tight text-white">
              {form.company_name || "Hotel Radu"} · Serie{" "}
              <span className="font-mono text-sky-300">
                {form.invoice_series || "HRD"}
              </span>
            </h3>
            <p className="text-[12.5px] text-sky-100/75 m-0">
              Ultima actualizare: {fmtDateTime(meta.updated_at)}
              {meta.updated_by ? ` · operat de ${meta.updated_by}` : ""}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            <div className="rounded-2xl border border-white/12 bg-white/8 px-3.5 py-2.5 backdrop-blur-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-200/80">
                TVA Cazare & Alimente
              </div>
              <div className="mt-0.5 text-[20px] font-extrabold tabular-nums text-white">
                {form.vat_rate_percent}% / {form.vat_food_percent}%
              </div>
            </div>
            <div className="rounded-2xl border border-white/12 bg-white/8 px-3.5 py-2.5 backdrop-blur-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-200/80">
                TVA Băuturi & SPA
              </div>
              <div className="mt-0.5 text-[20px] font-extrabold tabular-nums text-sky-300">
                {form.vat_alcohol_drinks_percent}% / {form.vat_standard_services_percent}%
              </div>
            </div>
            <div className="rounded-2xl border border-white/12 bg-white/8 px-3.5 py-2.5 backdrop-blur-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-200/80">
                Avans Flexibil
              </div>
              <div className="mt-0.5 text-[20px] font-extrabold tabular-nums text-white">
                ≥ {form.flexible_min_lead_days}z
              </div>
            </div>
            <div className="rounded-2xl border border-white/12 bg-white/8 px-3.5 py-2.5 backdrop-blur-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-200/80">
                Fereastră refund
              </div>
              <div className="mt-0.5 text-[20px] font-extrabold tabular-nums text-white">
                ≤ {form.refund_window_days}z
              </div>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-3xl border border-slate-200/80 bg-white/80" />
          <div className="h-72 animate-pulse rounded-3xl border border-slate-200/80 bg-white/80" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Row 1: Section 01 + Section 02 */}
          <div className="grid gap-6 xl:grid-cols-2">
            {/* 01 · Fiscalitate și tarife */}
            <Card className="p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#eef6ff] text-[#0284c7] border border-[#cce3f9]">
                    <Percent size={18} />
                  </div>
                  <div>
                    <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                      01 · Fiscalitate și planuri tarifare
                    </div>
                    <h4 className="text-[16px] font-extrabold text-[#0f2950]">
                      Cotă TVA și ajustări automate de tarif
                    </h4>
                  </div>
                </div>
              </div>

              {/* Legal RO 2026 HoReCa preset */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#cce3f9] bg-[#eef6ff]/70 px-3.5 py-2.5">
                <div className="text-[12px] text-[#0f2950]">
                  <strong className="font-extrabold">Legea 141/2025 · Art. 291 Cod Fiscal:</strong>{" "}
                  <span className="text-slate-600">
                    11% cazare & alimente · 21% alcool, NC 2202, SPA & plajă
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      vat_rate_percent: 11,
                      vat_food_percent: 11,
                      vat_alcohol_drinks_percent: 21,
                      vat_standard_services_percent: 21,
                    }))
                  }
                  className="rounded-xl bg-[#0f2950] px-3 py-1.5 text-[11.5px] font-bold text-white hover:bg-[#0284c7] transition cursor-pointer shrink-0"
                >
                  Aplică cotele legale RO (11% / 21%)
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="TVA Cazare hotelieră (%)">
                  <TextInput
                    type="number"
                    min={0}
                    max={50}
                    step={0.5}
                    value={form.vat_rate_percent}
                    onChange={(e) =>
                      setField(
                        "vat_rate_percent",
                        Math.max(0, Math.min(50, Number(e.target.value) || 0)),
                      )
                    }
                  />
                  <p className="mt-1 text-[11px] text-slate-400 m-0">
                    Art. 291(2) lit. j · include pachete cu mic dejun (11%)
                  </p>
                </Field>
                <Field label="TVA Restaurant & Room Service alimente (%)">
                  <TextInput
                    type="number"
                    min={0}
                    max={50}
                    step={0.5}
                    value={form.vat_food_percent}
                    onChange={(e) =>
                      setField(
                        "vat_food_percent",
                        Math.max(0, Math.min(50, Number(e.target.value) || 0)),
                      )
                    }
                  />
                  <p className="mt-1 text-[11px] text-slate-400 m-0">
                    Art. 291(2) lit. k · mâncare, cafea, fresh 100%, apă (11%)
                  </p>
                </Field>
                <Field label="TVA Băuturi alcoolice & NC 2202 (%)">
                  <TextInput
                    type="number"
                    min={0}
                    max={50}
                    step={0.5}
                    value={form.vat_alcohol_drinks_percent}
                    onChange={(e) =>
                      setField(
                        "vat_alcohol_drinks_percent",
                        Math.max(0, Math.min(50, Number(e.target.value) || 0)),
                      )
                    }
                  />
                  <p className="mt-1 text-[11px] text-slate-400 m-0">
                    Alcool, cocktailuri, limonade / sucuri cu zahăr (21%)
                  </p>
                </Field>
                <Field label="TVA Servicii standard — SPA, Plajă, Extra (%)">
                  <TextInput
                    type="number"
                    min={0}
                    max={50}
                    step={0.5}
                    value={form.vat_standard_services_percent}
                    onChange={(e) =>
                      setField(
                        "vat_standard_services_percent",
                        Math.max(0, Math.min(50, Number(e.target.value) || 0)),
                      )
                    }
                  />
                  <p className="mt-1 text-[11px] text-slate-400 m-0">
                    Masaj, șezlonguri, baldachin, transfer, late check-out (21%)
                  </p>
                </Field>
                <Field label="Reducere Nerambursabil (%)">
                  <TextInput
                    type="number"
                    min={0}
                    max={50}
                    step={1}
                    value={form.non_refundable_discount_percent}
                    onChange={(e) =>
                      setField(
                        "non_refundable_discount_percent",
                        Math.max(0, Math.min(50, Number(e.target.value) || 0)),
                      )
                    }
                  />
                  <p className="mt-1 text-[11px] text-slate-400 m-0">
                    Actualizează automat planul din baza de date
                  </p>
                </Field>
                <Field label="Supliment Mic dejun / pers. (RON)">
                  <TextInput
                    type="number"
                    min={0}
                    max={500}
                    step={1}
                    value={form.breakfast_price_per_person}
                    onChange={(e) =>
                      setField(
                        "breakfast_price_per_person",
                        Math.max(0, Math.min(500, Number(e.target.value) || 0)),
                      )
                    }
                  />
                  <p className="mt-1 text-[11px] text-slate-400 m-0">
                    Aplicat per persoană / noapte pe planul Mic dejun
                  </p>
                </Field>
              </div>

              {/* Live Price Impact Preview */}
              <div className="rounded-2xl border border-[#cce3f9] bg-[#eef6ff]/70 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11.5px] font-bold text-[#0f2950]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles size={13} className="text-[#0284c7]" />
                    Previzualizare calcul tarifar live
                  </span>
                  <span className="text-[#0284c7]">
                    Bază exemplu: 1.000 RON net
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[12px] tabular-nums">
                  <div className="rounded-xl bg-white border border-[#cce3f9]/80 px-3 py-2">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Flexibil (brut)
                    </div>
                    <div className="mt-0.5 text-[14px] font-extrabold text-[#0f2950]">
                      {fmtRon(sampleGross)}
                    </div>
                    <div className="text-[10.5px] text-slate-500">
                      TVA: {fmtRon(sampleVat)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-[#cce3f9]/80 px-3 py-2">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Nerambursabil
                    </div>
                    <div className="mt-0.5 text-[14px] font-extrabold text-[#0284c7]">
                      {fmtRon(sampleNrGross)}
                    </div>
                    <div className="text-[10.5px] text-slate-500">
                      Reducere −{nrDiscount}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-[#cce3f9]/80 px-3 py-2">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Mic dejun (2 pers)
                    </div>
                    <div className="mt-0.5 text-[14px] font-extrabold text-[#0f2950]">
                      +{fmtRon(breakfastTwoGuests)}
                    </div>
                    <div className="text-[10.5px] text-slate-500">
                      / noapte net
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* 02 · Politici de anulare și rambursare */}
            <Card className="p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#eef6ff] text-[#0284c7] border border-[#cce3f9]">
                    <Scale size={18} />
                  </div>
                  <div>
                    <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                      02 · Politici de anulare și conformitate
                    </div>
                    <h4 className="text-[16px] font-extrabold text-[#0f2950]">
                      Reguli plan Flexibil și rambursare automată Stripe
                    </h4>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Avans minim plan Flexibil (zile)">
                  <TextInput
                    type="number"
                    min={0}
                    max={365}
                    value={form.flexible_min_lead_days}
                    onChange={(e) =>
                      setField(
                        "flexible_min_lead_days",
                        Math.max(
                          0,
                          Math.min(365, Math.round(Number(e.target.value) || 0)),
                        ),
                      )
                    }
                  />
                  <p className="mt-1 text-[11px] text-slate-400 m-0">
                    Sub acest prag se selectează automat Nerambursabil
                  </p>
                </Field>
                <Field label="Fereastră rambursare automată (zile)">
                  <TextInput
                    type="number"
                    min={0}
                    max={365}
                    value={form.refund_window_days}
                    onChange={(e) =>
                      setField(
                        "refund_window_days",
                        Math.max(
                          0,
                          Math.min(365, Math.round(Number(e.target.value) || 0)),
                        ),
                      )
                    }
                  />
                  <p className="mt-1 text-[11px] text-slate-400 m-0">
                    Zile calendaristice de la data rezervării
                  </p>
                </Field>
                <Field label="Termen minim înainte de check-in (ore)">
                  <TextInput
                    type="number"
                    min={0}
                    max={720}
                    value={form.min_cancel_hours_before_checkin}
                    onChange={(e) =>
                      setField(
                        "min_cancel_hours_before_checkin",
                        Math.max(
                          0,
                          Math.min(720, Math.round(Number(e.target.value) || 0)),
                        ),
                      )
                    }
                  />
                  <p className="mt-1 text-[11px] text-slate-400 m-0">
                    Blochează anularea gratuită în ultimele ore
                  </p>
                </Field>
                <div className="flex flex-col justify-center rounded-2xl border border-slate-200/80 bg-[#f5f8fc] px-3.5 py-3">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Echivalent în zile
                  </span>
                  <span className="mt-1 text-[14px] font-extrabold text-[#0f2950] tabular-nums">
                    {minCancelDays === 0
                      ? "Fără blocaj înainte de check-in"
                      : `Minim ${minCancelDays} ${minCancelDays === 1 ? "zi" : "zile"} înainte de sosire`}
                  </span>
                </div>
              </div>

              {/* Live Legal Copy Preview */}
              <div className="rounded-2xl border border-slate-200 bg-[#f5f8fc] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[11.5px] font-bold text-[#0f2950]">
                  <ShieldCheck size={14} className="text-[#0284c7]" />
                  Clauză activă afișată oaspeților și în Dosarul Folio
                </div>
                <p className="text-[12.5px] leading-relaxed text-slate-600 m-0">
                  Planul <strong className="text-[#0f2950]">Flexibil</strong>{" "}
                  este disponibil pentru rezervări efectuate cu minim{" "}
                  <strong className="text-[#0f2950]">
                    {form.flexible_min_lead_days} zile
                  </strong>{" "}
                  înainte de check-in și oferă rambursare automată 100% prin
                  Stripe în cel mult{" "}
                  <strong className="text-[#0f2950]">
                    {form.refund_window_days} zile
                  </strong>{" "}
                  de la rezervare, cu condiția anulării cu minim{" "}
                  <strong className="text-[#0f2950]">
                    {form.min_cancel_hours_before_checkin} ore
                  </strong>{" "}
                  înainte de sosire. Temei legal: OUG nr. 34/2014 art. 16 lit.
                  l) · HG nr. 237/2001 · Codul Fiscal (TVA{" "}
                  {form.vat_rate_percent}%).
                </p>
              </div>
            </Card>
          </div>

          {/* 03 · Date juridice firmă și facturare PDF */}
          <Card className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#eef6ff] text-[#0284c7] border border-[#cce3f9]">
                  <Building2 size={18} />
                </div>
                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                    03 · Identitate fiscală și facturare PDF
                  </div>
                  <h4 className="text-[16px] font-extrabold text-[#0f2950]">
                    Date societate tipărite pe facturile fiscale și vouchere
                  </h4>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-[11px] font-bold text-[#0f2950]">
                <FileText size={12} className="text-[#0284c7]" />
                Antet PDF sincronizat automat
              </span>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Denumire societate (Emitent factură)">
                    <TextInput
                      value={form.company_name}
                      onChange={(e) => setField("company_name", e.target.value)}
                      placeholder="SC Hotel Radu Hospitality SRL"
                    />
                  </Field>
                </div>
                <Field label="CUI / CIF">
                  <TextInput
                    value={form.company_cui}
                    onChange={(e) => setField("company_cui", e.target.value)}
                    placeholder="RO45812930"
                  />
                </Field>
                <Field label="Nr. Registrul Comerțului">
                  <TextInput
                    value={form.company_reg_com}
                    onChange={(e) =>
                      setField("company_reg_com", e.target.value)
                    }
                    placeholder="J13/1428/2021"
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Adresă sediu social">
                    <TextInput
                      value={form.company_address}
                      onChange={(e) =>
                        setField("company_address", e.target.value)
                      }
                      placeholder="Str. Falezei nr. 14, Eforie Nord, Jud. Constanța"
                    />
                  </Field>
                </div>
                <Field label="Cont IBAN">
                  <TextInput
                    value={form.company_iban}
                    onChange={(e) => setField("company_iban", e.target.value)}
                    placeholder="RO49 BTRL RONC RT05 8821 9401"
                  />
                </Field>
                <Field label="Bancă">
                  <TextInput
                    value={form.company_bank}
                    onChange={(e) => setField("company_bank", e.target.value)}
                    placeholder="Banca Transilvania — Constanța"
                  />
                </Field>
                <Field label="Email facturare / recepție">
                  <TextInput
                    type="email"
                    value={form.company_email}
                    onChange={(e) => setField("company_email", e.target.value)}
                    placeholder="contact@hotelradu.ro"
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Telefon">
                    <TextInput
                      value={form.company_phone}
                      onChange={(e) =>
                        setField("company_phone", e.target.value)
                      }
                      placeholder="+40 722 100 200"
                    />
                  </Field>
                  <Field label="Serie facturi">
                    <TextInput
                      value={form.invoice_series}
                      maxLength={12}
                      onChange={(e) =>
                        setField(
                          "invoice_series",
                          e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
                        )
                      }
                      placeholder="HRD"
                    />
                  </Field>
                </div>
              </div>

              {/* Miniature Invoice Header Preview */}
              <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#f5f8fc] p-4 space-y-4">
                <div className="space-y-2.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    Previzualizare antet factură PDF
                  </div>
                  <div className="overflow-hidden rounded-2xl border border-[#133466]/20 bg-[#081c3b] text-white shadow-md">
                    <div className="h-1 w-full bg-gradient-to-r from-[#0284c7] via-[#38bdf8] to-[#0284c7]" />
                    <div className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-sky-300">
                            COASTAL RETREAT · EFORIE NORD
                          </div>
                          <div className="mt-1 truncate text-[15px] font-extrabold tracking-tight text-white">
                            {(form.company_name || "HOTEL RADU").toUpperCase()}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-300 line-clamp-2">
                            {form.company_address || "Eforie Nord, Constanța"}
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="text-[9px] font-bold uppercase tracking-wider text-sky-300">
                            FACTURĂ FISCALĂ
                          </div>
                          <div className="mt-0.5 font-mono text-[13px] font-extrabold text-white">
                            Nr. {form.invoice_series || "HRD"}-DEMO27
                          </div>
                          <span className="mt-1 inline-block rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-200">
                            ACHITATĂ
                          </span>
                        </div>
                      </div>
                      <div className="border-t border-white/10 pt-2.5 text-[10.5px] text-slate-300 space-y-0.5">
                        <div className="truncate">
                          CUI: {form.company_cui || "—"}
                          {form.company_reg_com
                            ? ` · ${form.company_reg_com}`
                            : ""}
                        </div>
                        <div className="truncate text-slate-400">
                          {form.company_email || "contact@hotelradu.ro"}
                          {form.company_phone ? ` · ${form.company_phone}` : ""}
                        </div>
                        {form.company_iban && (
                          <div className="truncate font-mono text-[10px] text-sky-200/80">
                            IBAN: {form.company_iban}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-[#cce3f9] bg-white px-3.5 py-2.5 text-[12px] text-slate-600">
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-[#0284c7]"
                  />
                  <span>
                    Orice salvare generează automat o intrare în{" "}
                    <strong className="text-[#0f2950]">
                      Jurnalul de securitate (AuditLog)
                    </strong>{" "}
                    și sincronizează imediat facturile noi descărcate de oaspeți.
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Bottom Save Bar when dirty */}
          {isDirty && (
            <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0284c7]/35 bg-[#081c3b]/95 px-4 py-3 text-white shadow-[0_20px_44px_-16px_rgba(8,28,59,0.65)] backdrop-blur-md">
              <div className="flex items-center gap-2.5 text-[13px] font-semibold">
                <span className="h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
                Ai modificări nesalvate în setările fiscale și comerciale.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setForm(baseline)}
                  disabled={saving}
                  className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-[12.5px] font-bold text-white hover:bg-white/15 transition cursor-pointer"
                >
                  Renunță
                </button>
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284c7] px-4 py-2 text-[12.5px] font-bold text-white hover:bg-[#0369a1] transition cursor-pointer disabled:opacity-60"
                >
                  <Save size={14} />
                  {saving ? "Se propagă..." : "Salvează și propagă live"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
