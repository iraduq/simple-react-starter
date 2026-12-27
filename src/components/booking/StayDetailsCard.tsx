import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Award,
  BedDouble,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  KeyRound,
  Mail,
  Maximize2,
  MessageSquareText,
  QrCode,
  Sparkles,
  Users,
} from "lucide-react";
import {
  type BookingConfirmationDetails,
  formatRoDate,
  parseSpecialRequests,
} from "../../types/bookingSuccess";

interface StayDetailsCardProps {
  details: BookingConfirmationDetails | null;
  nights: number | null;
  ratePlanLabel: string;
}

export default function StayDetailsCard({
  details,
  nights,
  ratePlanLabel,
}: StayDetailsCardProps) {
  const reduced = useReducedMotion();

  const { vipBenefit, guestNotes } = useMemo(
    () => parseSpecialRequests(details?.special_requests),
    [details?.special_requests]
  );

  const adultsCount = details?.guests_adults ?? 1;
  const childrenCount = details?.guests_children ?? 0;

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-[28px] border border-[#dce6f2] bg-white shadow-[0_24px_60px_-24px_rgba(8,28,59,0.14)]"
    >
      {/* Top coastal accent hairline */}
      <div className="h-1 w-full bg-gradient-to-r from-[#081c3b] via-[#0284c7] to-[#38bdf8]" />

      {/* Room showcase header */}
      {details?.room_image ? (
        <div className="relative h-60 w-full overflow-hidden sm:h-72">
          <img
            src={details.room_image}
            alt={details.room_title || "Camera rezervată"}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/92 via-[#081c3b]/30 to-[#081c3b]/15" />

          <div className="absolute top-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#081c3b]/70 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              <BedDouble className="h-3.5 w-3.5 text-sky-300" />
              {details.unit_number
                ? `Camera alocată · ${details.unit_number}`
                : "Cameră confirmată"}
            </span>
            {details.room_size_sqm ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                <Maximize2 className="h-3 w-3 text-sky-200" />
                {details.room_size_sqm} m²
              </span>
            ) : null}
          </div>

          <div className="absolute bottom-5 left-5 right-5">
            <p className="text-xs font-medium text-sky-200/90">
              Sejur confirmat · Hotel Radu
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
              {details.room_title || "Camera Hotel Radu"}
            </h2>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] px-6 py-6 text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/25 bg-white/10 px-3.5 py-1 text-xs font-semibold text-sky-100">
            <BedDouble className="h-3.5 w-3.5 text-sky-300" />
            {details?.unit_number
              ? `Camera alocată · ${details.unit_number}`
              : "Cameră confirmată"}
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight">
            {details?.room_title || "Rezervare Hotel Radu"}
          </h2>
        </div>
      )}

      <div className="space-y-6 p-6 sm:p-7">
        {/* Architectural Check-in -> Nights -> Check-out strip */}
        <div className="rounded-2xl border border-[#dce6f2] bg-[#f5f8fc] p-4 sm:p-5">
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]">
                <CalendarCheck2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0284c7]">Check-in</p>
                <p className="mt-0.5 text-[15px] font-bold text-[#081c3b] leading-snug">
                  {formatRoDate(details?.check_in)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">Începând cu 14:00</p>
              </div>
            </div>

            {/* Duration connector */}
            <div className="flex items-center justify-center gap-2 sm:flex-col sm:px-2">
              <span className="h-px flex-1 bg-[#cce3f9] sm:hidden" />
              <span className="inline-flex items-center rounded-full border border-[#cce3f9] bg-white px-3 py-1 text-xs font-bold text-[#0f2950] shadow-2xs">
                {nights ? `${nights} ${nights === 1 ? "noapte" : "nopți"}` : "Sejur"}
              </span>
              <span className="h-px flex-1 bg-[#cce3f9] sm:hidden" />
            </div>

            <div className="flex items-start gap-3 sm:justify-end sm:text-right">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-white text-[#0f2950] sm:order-2">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div className="min-w-0 sm:order-1">
                <p className="text-xs font-semibold text-slate-500">Check-out</p>
                <p className="mt-0.5 text-[15px] font-bold text-[#081c3b] leading-snug">
                  {formatRoDate(details?.check_out)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">Până la 11:00</p>
              </div>
            </div>
          </div>
        </div>

        {/* Clean structured stay ledger */}
        <div className="divide-y divide-slate-100 border-y border-slate-100 text-sm">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <span className="flex items-center gap-2.5 text-slate-500">
              <Users className="h-4 w-4 text-[#0284c7]" />
              Oaspeți și durată
            </span>
            <span className="text-right font-semibold text-[#081c3b]">
              {nights ? `${nights} ${nights === 1 ? "noapte" : "nopți"} · ` : ""}
              {adultsCount} {adultsCount === 1 ? "adult" : "adulți"}
              {childrenCount
                ? `, ${childrenCount} ${childrenCount === 1 ? "copil" : "copii"}`
                : ""}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 py-3.5">
            <span className="flex items-center gap-2.5 text-slate-500">
              <Sparkles className="h-4 w-4 text-[#0284c7]" />
              Plan tarifar
            </span>
            <span className="text-right font-semibold text-[#081c3b]">
              {ratePlanLabel}
            </span>
          </div>

          {vipBenefit ? (
            <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <span className="flex items-center gap-2.5 text-slate-500">
                <Award className="h-4 w-4 text-[#0284c7]" />
                Beneficiu aplicat
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-xs font-semibold text-[#0f2950]">
                {vipBenefit}
              </span>
            </div>
          ) : null}

          {details?.total_price != null ? (
            <div className="flex items-center justify-between gap-4 py-4">
              <span className="flex items-center gap-2.5 font-medium text-slate-600">
                <CreditCard className="h-4 w-4 text-emerald-600" />
                Total achitat
              </span>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Plătit
                </span>
                <span className="text-xl font-bold tabular-nums text-[#081c3b]">
                  {Number(details.total_price).toFixed(2)} RON
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Real user-written special requests only (system tags stripped cleanly) */}
        {guestNotes ? (
          <div className="rounded-2xl border border-[#dce6f2] bg-[#f8fbff] p-4">
            <p className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-[#0f2950]">
              <MessageSquareText className="h-3.5 w-3.5 text-[#0284c7]" />
              Cerințe speciale transmise
            </p>
            <p className="text-sm leading-relaxed text-slate-600">{guestNotes}</p>
          </div>
        ) : null}

        {/* Coastal arrival roadmap */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] p-5 text-white sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#38bdf8]/20 blur-2xl"
          />

          <div className="relative z-10">
            <p className="text-xs font-medium text-sky-300">Pregătire sosire</p>
            <h3 className="mt-0.5 text-base font-bold text-white">
              Ce urmează până la check-in
            </h3>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <Mail className="h-4 w-4 text-sky-300" />
                  <span className="font-mono text-[11px] font-semibold text-sky-200/70">01</span>
                </div>
                <p className="text-xs font-semibold text-white">Confirmare pe email</p>
                <p className="mt-1 text-xs leading-relaxed text-sky-100/75">
                  Voucherul, factura și permisul QR sunt deja în inbox.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <QrCode className="h-4 w-4 text-sky-300" />
                  <span className="font-mono text-[11px] font-semibold text-sky-200/70">02</span>
                </div>
                <p className="text-xs font-semibold text-white">Check-in online</p>
                <p className="mt-1 text-xs leading-relaxed text-sky-100/75">
                  Completezi datele în 1 minut înainte de sosire.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <KeyRound className="h-4 w-4 text-sky-300" />
                  <span className="font-mono text-[11px] font-semibold text-sky-200/70">03</span>
                </div>
                <p className="text-xs font-semibold text-white">Acces Smart Lock PIN</p>
                <p className="mt-1 text-xs leading-relaxed text-sky-100/75">
                  Primești codul PIN din 6 cifre și intri direct în cameră.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
