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
      className="rounded-2xl border border-[#cce3f9] bg-gradient-to-b from-[#f6faff] to-white p-4 sm:p-5 space-y-4"
    >
      {/* Antet */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#e3eef9] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#081c3b] text-sky-300 shrink-0">
            <Scale size={15} />
          </span>
          <div>
            <h3 className="m-0 text-[14.5px] font-extrabold text-[#081c3b]">
              Dosar fiscal, reduceri și conformitate legală
            </h3>
            <p className="m-0 text-[11.5px] text-slate-500">
              {data.legal_basis}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer"
          >
            <Download size={12.5} className="text-[#0284c7]" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer"
          >
            <Printer size={12.5} className="text-[#0284c7]" />
            <span>Printează</span>
          </button>
        </div>
      </div>

      {/* 1. Descompunere fiscală & reduceri */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="rounded-xl border border-[#dce7f4] bg-white p-3.5 space-y-2 text-[12.5px]">
          <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-[#0284c7]">
            Descompunere tarif și reduceri aplicate
          </span>

          <div className="flex justify-between gap-2 text-slate-600">
            <span>Plan tarifar ales</span>
            <strong className="text-[#081c3b] text-right">{data.rate_plan_label}</strong>
          </div>
          <div className="flex justify-between gap-2 text-slate-600">
            <span>Cazare net (fără TVA)</span>
            <span className="font-semibold text-[#081c3b] tabular-nums">{money(data.subtotal_net)}</span>
          </div>
          <div className="flex justify-between gap-2 text-slate-600">
            <span>TVA ({data.vat_rate_percent}%)</span>
            <span className="font-semibold text-[#081c3b] tabular-nums">{money(data.vat_amount)}</span>
          </div>
          <div className="flex justify-between gap-2 text-slate-600 border-t border-slate-100 pt-1.5">
            <span>Total brut cu TVA</span>
            <span className="font-bold text-[#081c3b] tabular-nums">{money(data.gross_with_vat)}</span>
          </div>

          <div className="flex justify-between gap-2 text-[#0f2950]">
            <span className="inline-flex items-center gap-1">
              <Crown size={12} className="text-[#0284c7]" />
              Reducere VIP {data.vip_tier ? `(${data.vip_tier} −${data.vip_percent}%)` : "(neaplicată)"}
            </span>
            <strong className="text-[#0284c7] tabular-nums">
              {data.vip_discount_ron > 0 ? `−${money(data.vip_discount_ron)}` : "0 RON"}
            </strong>
          </div>

          <div className="flex justify-between gap-2 text-[#0f2950]">
            <span className="inline-flex items-center gap-1">
              <Tag size={12} className="text-[#0284c7]" />
              Cupon {data.coupon_code ? `(${data.coupon_code})` : "(fără cupon)"}
            </span>
            <strong className="text-[#0284c7] tabular-nums">
              {data.coupon_discount_ron > 0 ? `−${money(data.coupon_discount_ron)}` : "0 RON"}
            </strong>
          </div>

          <div className="flex justify-between gap-2 border-t border-[#dce7f4] pt-2 text-[13px] font-extrabold text-[#081c3b]">
            <span>Total final cazare</span>
            <span className="tabular-nums">{money(data.accommodation_final)}</span>
          </div>
        </div>

        {/* 2. Metodă plată, tranzacție Stripe & date legale */}
        <div className="rounded-xl border border-[#dce7f4] bg-white p-3.5 space-y-2 text-[12.5px]">
          <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-[#0284c7]">
            Plată, trasabilitate și eligibilitate rambursare
          </span>

          <div className="flex justify-between gap-2 text-slate-600">
            <span className="inline-flex items-center gap-1"><CreditCard size={12} className="text-[#0284c7]" /> Metodă plată</span>
            <strong className="text-[#081c3b] text-right">{data.payment_method_label}</strong>
          </div>
          <div className="flex justify-between gap-2 text-slate-600">
            <span>Status plată</span>
            <strong className="text-[#081c3b] uppercase text-[11px]">{data.payment_status}</strong>
          </div>
          <div className="flex justify-between gap-2 text-slate-600">
            <span className="inline-flex items-center gap-1"><Clock size={12} className="text-[#0284c7]" /> Creată la</span>
            <span className="font-semibold text-[#081c3b] tabular-nums">{fmtDateTimeRo(data.booking_created_at)}</span>
          </div>
          <div className="flex justify-between gap-2 text-slate-600">
            <span>Plătită / actualizată la</span>
            <span className="font-semibold text-[#081c3b] tabular-nums">{fmtDateTimeRo(data.paid_at)}</span>
          </div>
          <div className="flex justify-between gap-2 text-slate-600">
            <span>Avans la rezervare</span>
            <span className="font-semibold text-[#081c3b] tabular-nums">
              {data.lead_time_days} zile (prag Flexibil: {data.flexible_min_lead_days} zile)
            </span>
          </div>
          {data.guest_trace_code && (
            <div className="flex justify-between gap-2 text-slate-600">
              <span>Cod trasabilitate oaspete</span>
              <code className="rounded bg-[#eef6ff] px-1.5 py-0.5 text-[11px] font-bold text-[#0f2950]">
                {data.guest_trace_code}
              </code>
            </div>
          )}
          {data.stripe_payment_intent_id && (
            <div className="flex justify-between gap-2 text-slate-600">
              <span>Stripe PaymentIntent</span>
              <code className="max-w-[180px] truncate rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] text-slate-700" title={data.stripe_payment_intent_id}>
                {data.stripe_payment_intent_id}
              </code>
            </div>
          )}
          {data.stripe_session_id && (
            <div className="flex justify-between gap-2 text-slate-600">
              <span>Stripe Session</span>
              <code className="max-w-[180px] truncate rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] text-slate-700" title={data.stripe_session_id}>
                {data.stripe_session_id}
              </code>
            </div>
          )}
        </div>
      </div>

      {/* 3. Eligibilitate rambursare & Fișă HG 237/2001 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12px]">
        <div className="flex items-start gap-2.5 rounded-xl border border-[#cce3f9] bg-[#eef6ff]/70 p-3">
          <ShieldCheck size={15} className="mt-0.5 text-[#0284c7] shrink-0" />
          <div>
            <p className="m-0 font-bold text-[#081c3b]">
              Rambursare automată (max. {data.refund_window_days} zile · min. {data.min_cancel_hours_before_checkin}h înainte)
            </p>
            <p className="m-0 mt-0.5 text-[11.5px] text-slate-600">
              {data.refund_eligible
                ? `Eligibilă: mai sunt ${data.days_left_for_refund} zile din termenul de 30 zile și ${data.days_until_checkin} zile până la check-in.`
                : data.refund_blocker_reason || "Neeligibilă pentru rambursare automată."}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[#dce7f4] bg-white p-3">
          <FileCheck2 size={15} className="mt-0.5 text-[#0284c7] shrink-0" />
          <div>
            <p className="m-0 font-bold text-[#081c3b]">Fișă de cazare (HG nr. 237/2001)</p>
            <p className="m-0 mt-0.5 text-[11.5px] text-slate-600">
              {data.checkin_registration_completed
                ? `Completată digital la ${fmtDateTimeRo(data.checkin_registration_at)}.`
                : "În așteptarea completării Self Check-In / validării la recepție."}
            </p>
          </div>
        </div>
      </div>

      {/* 4. Jurnal de audit cronologic (cine, ce, când, IP) */}
      {data.audit_events.length > 0 && (
        <div className="space-y-1.5">
          <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
            Istoric legal și jurnal de audit ({data.audit_events.length})
          </span>
          <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-[#dce7f4] bg-white">
            {data.audit_events.map((ev) => (
              <div key={ev.id} className="px-3 py-2 text-[11.5px] flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 font-bold text-[#081c3b]">
                    <CheckCircle2 size={11} className="text-[#0284c7] shrink-0" />
                    {ev.action}
                  </span>
                  {ev.details && (
                    <p className="m-0 text-[11px] text-slate-500 break-words">{ev.details}</p>
                  )}
                </div>
                <div className="text-right text-[10.5px] text-slate-500 shrink-0 tabular-nums">
                  <div>{ev.user_email} · IP {ev.ip_address}</div>
                  <div>{fmtDateTimeRo(ev.created_at)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
