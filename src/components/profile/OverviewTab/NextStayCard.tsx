import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building,
  CalendarCheck,
  Check,
  Copy,
  Download,
  KeyRound,
  SlidersHorizontal,
  Sparkles,
  Star,
  Waves,
  Wrench,
} from "lucide-react";
import type { Booking, TabKey } from "../../../types/profile";
import { downloadBookingInvoicePdf } from "../../../lib/admin";
import { useToast } from "../../Toast";

interface NextStayCardProps {
  next: Booking | null;
  stayDays: Date[];
  goToTab: (t: TabKey) => void;
  onOpenFeedback: () => void;
  onOpenMaintenance: () => void;
}

export default function NextStayCard({
  next,
  stayDays,
  goToTab,
  onOpenFeedback,
  onOpenMaintenance,
}: NextStayCardProps) {
  const { toast } = useToast();
  const [copiedPin, setCopiedPin] = useState(false);

  const fmtDay = (d: Date) =>
    d
      .toLocaleDateString("ro-RO", { weekday: "short" })
      .replace(".", "")
      .toUpperCase();
  const fmtDate = (d: Date) =>
    d
      .toLocaleDateString("ro-RO", { day: "numeric", month: "short" })
      .replace(".", "");

  const handleCopyPin = (pin: string) => {
    navigator.clipboard.writeText(pin).catch(() => {});
    setCopiedPin(true);
    toast(`Cod PIN copiat: ${pin}`, "success");
    setTimeout(() => setCopiedPin(false), 2200);
  };

  if (!next) {
    return (
      <div className="overflow-hidden rounded-[28px] bg-white border border-slate-200/85 shadow-[0_22px_58px_-26px_rgba(19,52,102,0.18)]">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 border border-sky-200/80 px-3 py-1 mb-4">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7]" />
                <span className="text-[10.5px] font-bold tracking-[0.16em] uppercase text-[#0369a1]">
                  Sejururi Hotel Radu
                </span>
              </div>

              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[24px] sm:text-[28px] font-extrabold text-[#0f2950] leading-[1.15] m-0">
                Refugiul tău la Marea Neagră te așteaptă
              </h2>
              <p className="text-[13.5px] text-slate-500 mt-2.5 leading-[1.68] m-0">
                Nu ai încă un sejur activ programat. Descoperă camerele noastre
                luminoase și rezervă direct pentru cel mai bun tarif și puncte
                Privilège automate.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { icon: KeyRound, label: "Smart Lock PIN" },
                  { icon: Waves, label: "Plajă privată 150 m" },
                  { icon: Sparkles, label: "100 pct / noapte" },
                ].map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sky-50/80 border border-sky-200/75 px-3 py-1 text-[11px] font-semibold text-[#133466]"
                  >
                    <Icon size={11.5} className="text-[#0284c7]" />
                    <span>{label}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <Link
                to="/camere"
                className="group inline-flex items-center gap-2.5 px-5 h-11 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] text-white text-[13px] font-bold shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] transition-all no-underline"
              >
                <CalendarCheck size={15} className="text-sky-200" />
                <span>Explorează camerele</span>
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>

          {/* Right editorial coastal photo panel */}
          <div className="md:col-span-5 relative min-h-[200px] overflow-hidden bg-[#081c3b]">
            <img
              src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80"
              alt="Cameră boutique Hotel Radu Mamaia"
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/75 via-[#081c3b]/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-[10.5px] font-bold text-[#0f2950] shadow-sm">
                Mamaia · 3★ Boutique
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#081c3b]/75 backdrop-blur-md border border-white/20 px-2.5 py-1 text-[11px] font-bold text-white">
                <Star size={11} className="fill-amber-300 text-amber-300" />
                4.9
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[28px] bg-white border border-slate-200/85 shadow-[0_24px_60px_-26px_rgba(19,52,102,0.2)]">
      {/* ── TOP DIGITAL RESORT PASS HEADER (TWILIGHT OCEAN GRADIENT) ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#081c3b] via-[#0f2d5c] to-[#0c4a6e] p-6 sm:p-7 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-sky-400/20 blur-3xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 800 180"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        >
          <path
            d="M-20,120 C180,55 380,170 620,90 C720,60 780,100 830,85"
            stroke="#7dd3fc"
            strokeWidth="1.4"
          />
        </svg>

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-md px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-300 animate-pulse" />
              <span className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-sky-200">
                Următorul sejur confirmat
              </span>
              {next.booking_code && (
                <span className="text-[11px] font-mono font-bold text-white/90">
                  · #{next.booking_code}
                </span>
              )}
            </div>

            <span className="px-3 py-1 rounded-full bg-emerald-400/15 text-emerald-200 border border-emerald-300/30 text-[11.5px] font-bold inline-flex items-center gap-1.5 backdrop-blur-sm">
              <Check size={12.5} strokeWidth={2.8} />
              <span>
                {next.payment_status === "paid"
                  ? "Achitat integral"
                  : "Plată la sosire"}
              </span>
            </span>
          </div>

          <div className="mt-4 flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div>
              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[26px] sm:text-[31px] font-extrabold text-white leading-tight m-0">
                {next.room?.title || "Cameră Hotel Radu"}
              </h2>
              <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[13.5px] text-sky-100/85 m-0">
                <Building size={14} className="text-sky-300 shrink-0" />
                <span>
                  Mamaia · {Math.max(1, stayDays.length - 1)}{" "}
                  {Math.max(1, stayDays.length - 1) === 1 ? "noapte" : "nopți"}
                  {next.unit_number ? ` · Camera ${next.unit_number}` : ""}
                </span>
              </p>
            </div>

            {/* Instant Smart Lock PIN Digital Key pill inside hero pass */}
            {next.access_pin ? (
              <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white/12 border border-white/20 backdrop-blur-md px-3.5 py-2 self-start xl:self-auto">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-400/20 text-sky-200">
                  <KeyRound size={15} />
                </span>
                <div className="leading-tight">
                  <span className="block text-[9.5px] font-bold uppercase tracking-[0.16em] text-sky-200/80">
                    PIN Smart Lock
                  </span>
                  <span className="font-mono text-[15px] font-extrabold tracking-[0.18em] text-white">
                    {next.access_pin}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyPin(next.access_pin!)}
                  className="ml-1 inline-flex items-center gap-1 rounded-xl bg-white/15 hover:bg-white text-white hover:text-[#0f2950] px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer border-none"
                >
                  {copiedPin ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedPin ? "Copiat" : "Copiază"}</span>
                </button>
              </div>
            ) : next.booking_code ? (
              <Link
                to={`/checkin/${next.booking_code}`}
                className="inline-flex items-center gap-2 rounded-2xl bg-white/15 hover:bg-white text-white hover:text-[#0f2950] border border-white/25 backdrop-blur-md px-4 py-2.5 text-[12px] font-bold transition-all no-underline self-start xl:self-auto"
              >
                <KeyRound size={14} className="text-sky-300" />
                <span>Check-in online & PIN</span>
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      {/* ── BODY: QUICK ACTIONS + COASTAL STAY TIMELINE ── */}
      <div className="p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenFeedback}
            className="px-3.5 h-10 rounded-xl border border-slate-200 hover:border-sky-300 text-[#0f2950] hover:bg-sky-50/70 text-[12.5px] font-semibold inline-flex items-center gap-1.5 bg-white transition-colors cursor-pointer"
            title="Oferă o evaluare pentru sejurul dumneavoastră"
          >
            <Star size={13.5} className="fill-amber-400 text-amber-400" />
            <span>Evaluează</span>
          </button>
          <button
            type="button"
            onClick={onOpenMaintenance}
            className="px-3.5 h-10 rounded-xl border border-slate-200 hover:border-sky-300 text-[#0f2950] hover:bg-sky-50/70 text-[12.5px] font-semibold inline-flex items-center gap-1.5 bg-white transition-colors cursor-pointer"
            title="Raportează o defecțiune tehnică în cameră"
          >
            <Wrench size={13.5} className="text-[#0284c7]" />
            <span>Problemă tehnică</span>
          </button>
          <button
            type="button"
            onClick={() => {
              downloadBookingInvoicePdf(
                String(next.booking_code || next.id),
                next.booking_code || String(next.id),
              ).catch((e: any) =>
                toast(
                  e?.message || "Factura nu a putut fi descărcată.",
                  "error",
                ),
              );
            }}
            className="px-3.5 h-10 rounded-xl border border-slate-200 hover:border-sky-300 text-[#0f2950] hover:bg-sky-50/70 text-[12.5px] font-semibold inline-flex items-center gap-1.5 bg-white transition-colors cursor-pointer"
          >
            <Download size={13.5} className="text-[#0284c7]" />
            <span>Factură PDF</span>
          </button>
          <button
            type="button"
            onClick={() => goToTab("reservations")}
            className="ml-auto px-4 h-10 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#133466] hover:from-[#133466] hover:to-[#0284c7] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 shadow-sm transition-all cursor-pointer border-none"
          >
            <SlidersHorizontal size={13.5} className="text-sky-200" />
            <span>Detalii sejur</span>
          </button>
        </div>

        {stayDays.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3.5">
              <p className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#0369a1] m-0">
                <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
                <span>Calendarul sejurului</span>
              </p>
              <Link
                to="/facilitati"
                className="text-[12px] font-bold text-[#0284c7] hover:text-[#0f2950] transition-colors no-underline"
              >
                Facilități și spa →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {stayDays.map((d, i, arr) => {
                const isFirst = i === 0;
                const isLast = i === arr.length - 1 && arr.length > 1;
                return (
                  <div
                    key={i}
                    className={`rounded-2xl p-3 text-center border transition-all ${
                      isFirst
                        ? "bg-gradient-to-br from-[#0284c7] to-[#0ea5e9] border-sky-400 text-white shadow-[0_10px_22px_-10px_rgba(2,132,199,0.65)]"
                        : isLast
                          ? "bg-gradient-to-br from-[#0f2950] to-[#133466] border-[#133466] text-white shadow-sm"
                          : "bg-sky-50/70 border-sky-200/75 text-[#0f2950]"
                    }`}
                  >
                    <p
                      className={`text-[10px] font-bold tracking-wider uppercase m-0 ${
                        isFirst || isLast ? "text-sky-100/85" : "text-slate-400"
                      }`}
                    >
                      {fmtDay(d)}
                    </p>
                    <p
                      className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[17px] font-extrabold mt-0.5 m-0 tabular-nums ${
                        isFirst || isLast ? "text-white" : "text-[#0f2950]"
                      }`}
                    >
                      {fmtDate(d)}
                    </p>
                    <span
                      className={`mt-1.5 inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isFirst
                          ? "bg-white/20 text-white"
                          : isLast
                            ? "bg-white/15 text-sky-200"
                            : "bg-white text-[#0369a1] border border-sky-200/70"
                      }`}
                    >
                      {isFirst ? "Check-in" : isLast ? "Check-out" : "Sejur"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
