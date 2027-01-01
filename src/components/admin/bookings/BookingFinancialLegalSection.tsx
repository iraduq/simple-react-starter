import {
  CheckCircle2,
  Clock,
  CreditCard,
  Crown,
  Download,
  FileCheck2,
  Printer,
  Scale,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { money } from "../../../lib/admin";

export interface FolioAuditEvent {
  id: string;
  action: string;
  user_email: string;
  details: string;
  ip_address: string;
  status: string;
  created_at: string | null;
}

export interface BookingFinancialLegal {
  subtotal_net: number;
  vat_rate_percent: number;
  vat_amount: number;
  gross_with_vat: number;
  rate_plan_code: string;
  rate_plan_label: string;
  vip_tier: string | null;
  vip_percent: number;
  vip_discount_ron: number;
  coupon_code: string | null;
  coupon_discount_ron: number;
  total_discounts_ron: number;
  accommodation_final: number;
  payment_method_label: string;
  payment_status: string;
  paid_at: string | null;
  booking_created_at: string | null;
  lead_time_days: number;
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  guest_trace_code: string | null;
  legal_basis: string;
  flexible_min_lead_days: number;
  refund_window_days: number;
  min_cancel_hours_before_checkin: number;
  days_since_booking: number;
  days_left_for_refund: number;
  days_until_checkin: number;
  refund_eligible: boolean;
  refund_blocker_reason: string | null;
  checkin_registration_completed: boolean;
  checkin_registration_at: string | null;
  audit_events: FolioAuditEvent[];
}

function fmtDateTimeRo(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("ro-RO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function DetailRow({
  label,
  value,
  accent = false,
  mono = false,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  accent?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-[13px]">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span
        className={`text-right min-w-0 truncate ${
          mono ? "font-mono text-[12px]" : ""
        } ${accent ? "font-extrabold text-[#0284c7]" : "font-semibold text-[#081c3b]"}`}
      >
        {value}
      </span>
    </div>
  );
}

export default function BookingFinancialLegalSection({
  bookingCode,
  guestName,
  data,
}: {
  bookingCode: string;
  guestName: string;
  data: BookingFinancialLegal;
}) {
  const handleExportJson = () => {
    const blob = new Blob(
      [JSON.stringify({ booking_code: bookingCode, guest_name: guestName, financial_legal: data }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dosar-fiscal-legal-${bookingCode}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="Dosar fiscal, reduceri și conformitate legală"
      className="space-y-5"
    >
      {/* Antet curat pe 1 singur rând */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#cce3f9] bg-gradient-to-r from-[#eef6ff] to-[#f8fbff] px-5 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#081c3b] text-sky-300 shadow-xs">
            <Scale size={17} />
          </span>
          <div className="min-w-0">
            <h3 className="m-0 text-[15.5px] font-extrabold text-[#081c3b] tracking-tight">
              Dosar fiscal și conformitate legală
            </h3>
            <p className="m-0 mt-0.5 text-[11.5px] font-medium text-slate-500">
              {data.legal_basis}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-white px-3.5 text-[12px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer"
          >
            <Download size={13} className="text-[#0284c7]" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#081c3b] px-3.5 text-[12px] font-bold text-white hover:bg-[#0284c7] transition cursor-pointer border-none"
          >
            <Printer size={13} />
            <span>Printează</span>
          </button>
        </div>
      </div>

      {/* 3 KPI-uri clare sus */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[#dce7f4] bg-white px-4 py-3.5">
          <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
            Total brut (TVA {data.vat_rate_percent}%)
          </span>
          <span className="mt-1 block text-[20px] font-extrabold text-[#081c3b] tabular-nums">
            {money(data.gross_with_vat)}
          </span>
          <span className="text-[11.5px] text-slate-500 tabular-nums">
            Net {money(data.subtotal_net)} + TVA {money(data.vat_amount)}
          </span>
        </div>

        <div className="rounded-2xl border border-[#cce3f9] bg-[#f5f9ff] px-4 py-3.5">
          <span className="block text-[10.5px] font-bold uppercase tracking-wider text-[#0284c7]">
            Total reduceri aplicate
          </span>
          <span className="mt-1 block text-[20px] font-extrabold text-[#0284c7] tabular-nums">
            {data.total_discounts_ron > 0 ? `−${money(data.total_discounts_ron)}` : "0 RON"}
          </span>
          <span className="text-[11.5px] text-slate-600">
            {data.vip_tier ? `VIP ${data.vip_tier} (−${data.vip_percent}%)` : "Fără VIP"}
            {data.coupon_code ? ` · ${data.coupon_code}` : ""}
          </span>
        </div>

        <div className="rounded-2xl border border-[#dce7f4] bg-white px-4 py-3.5">
          <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
            Total final cazare
          </span>
          <span className="mt-1 block text-[20px] font-extrabold text-[#081c3b] tabular-nums">
            {money(data.accommodation_final)}
          </span>
          <span className="text-[11.5px] font-semibold text-[#0284c7]">
            {data.payment_method_label}
          </span>
        </div>
      </div>

      {/* Bloc 1: Descompunere fiscală & reduceri */}
      <div className="rounded-2xl border border-[#dce7f4] bg-white px-5 py-4">
        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0284c7] pb-2 border-b border-slate-100">
          1. Descompunere tarif și reduceri
        </span>
        <div className="divide-y divide-slate-100">
          <DetailRow label="Plan tarifar" value={data.rate_plan_label} />
          <DetailRow label="Valoare netă cazare (fără TVA)" value={money(data.subtotal_net)} />
          <DetailRow label={`TVA (${data.vat_rate_percent}%)`} value={money(data.vat_amount)} />
          <DetailRow
            label={
              <span className="inline-flex items-center gap-1.5">
                <Crown size={13} className="text-[#0284c7]" />
                Reducere VIP {data.vip_tier ? `(${data.vip_tier} −${data.vip_percent}%)` : ""}
              </span>
            }
            value={data.vip_discount_ron > 0 ? `−${money(data.vip_discount_ron)}` : "Neaplicată"}
            accent={data.vip_discount_ron > 0}
          />
          <DetailRow
            label={
              <span className="inline-flex items-center gap-1.5">
                <Tag size={13} className="text-[#0284c7]" />
                Cupon promoțional {data.coupon_code ? `(${data.coupon_code})` : ""}
              </span>
            }
            value={data.coupon_discount_ron > 0 ? `−${money(data.coupon_discount_ron)}` : "Neaplicat"}
            accent={data.coupon_discount_ron > 0}
          />
        </div>
      </div>

      {/* Bloc 2: Plată, date exacte și trasabilitate */}
      <div className="rounded-2xl border border-[#dce7f4] bg-white px-5 py-4">
        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0284c7] pb-2 border-b border-slate-100">
          2. Tranzacție, metodă de plată și trasabilitate
        </span>
        <div className="divide-y divide-slate-100">
          <DetailRow
            label={
              <span className="inline-flex items-center gap-1.5">
                <CreditCard size={13} className="text-[#0284c7]" />
                Metodă de plată
              </span>
            }
            value={data.payment_method_label}
          />
          <DetailRow label="Status încasare" value={data.payment_status.toUpperCase()} />
          <DetailRow
            label={
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13} className="text-[#0284c7]" />
                Data creării rezervării
              </span>
            }
            value={fmtDateTimeRo(data.booking_created_at)}
          />
          <DetailRow label="Data plății / ultimei actualizări" value={fmtDateTimeRo(data.paid_at)} />
          <DetailRow
            label="Avans față de check-in"
            value={`${data.lead_time_days} zile (prag Flexibil: ${data.flexible_min_lead_days} zile)`}
          />
          {data.guest_trace_code && (
            <DetailRow label="Cod trasabilitate oaspete" value={data.guest_trace_code} mono />
          )}
          {data.stripe_payment_intent_id && (
            <DetailRow label="Stripe PaymentIntent" value={data.stripe_payment_intent_id} mono />
          )}
          {data.stripe_session_id && (
            <DetailRow label="Stripe Session ID" value={data.stripe_session_id} mono />
          )}
        </div>
      </div>

      {/* Bloc 3: Conformitate legală (rambursare + HG 237/2001) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex items-start gap-3 rounded-2xl border border-[#cce3f9] bg-[#f5f9ff] p-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-[#cce3f9] text-[#0284c7]">
            <ShieldCheck size={15} />
          </span>
          <div className="min-w-0">
            <p className="m-0 text-[12.5px] font-extrabold text-[#081c3b]">
              Politică rambursare ({data.refund_window_days} zile · {data.min_cancel_hours_before_checkin}h)
            </p>
            <p className="m-0 mt-1 text-[12px] text-slate-600 leading-relaxed">
              {data.refund_eligible
                ? `Eligibilă: mai sunt ${data.days_left_for_refund} zile din termenul de 30 zile și ${data.days_until_checkin} zile până la check-in.`
                : data.refund_blocker_reason || "Neeligibilă pentru rambursare automată."}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-[#dce7f4] bg-white p-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f5f9ff] border border-[#dce7f4] text-[#0284c7]">
            <FileCheck2 size={15} />
          </span>
          <div className="min-w-0">
            <p className="m-0 text-[12.5px] font-extrabold text-[#081c3b]">
              Fișă de cazare (HG nr. 237/2001)
            </p>
            <p className="m-0 mt-1 text-[12px] text-slate-600 leading-relaxed">
              {data.checkin_registration_completed
                ? `Completată și validată digital la ${fmtDateTimeRo(data.checkin_registration_at)}.`
                : "În așteptarea completării Self Check-In sau validării la recepție."}
            </p>
          </div>
        </div>
      </div>

      {/* Bloc 4: Jurnal cronologic de audit */}
      <div className="rounded-2xl border border-[#dce7f4] bg-white px-5 py-4 space-y-3">
        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
          3. Istoric cronologic și jurnal de audit ({data.audit_events.length})
        </span>
        {data.audit_events.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {data.audit_events.map((ev) => (
              <div
                key={ev.id}
                className="py-2.5 text-[12px] flex flex-wrap items-start justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#081c3b]">
                    <CheckCircle2 size={12} className="text-[#0284c7] shrink-0" />
                    {ev.action}
                  </span>
                  {ev.details && (
                    <p className="m-0 mt-0.5 text-[11.5px] text-slate-500 break-words">
                      {ev.details}
                    </p>
                  )}
                </div>
                <div className="text-right text-[11px] text-slate-400 shrink-0 tabular-nums">
                  <div className="font-medium text-slate-600">
                    {ev.user_email} · {ev.ip_address}
                  </div>
                  <div>{fmtDateTimeRo(ev.created_at)}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="m-0 text-[12px] text-slate-500">
            Nu există evenimente suplimentare în jurnalul de audit pentru această rezervare.
          </p>
        )}
      </div>
    </section>
  );
}
