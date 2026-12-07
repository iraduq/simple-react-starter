import { Link } from "react-router-dom";
import { Check, Building, Star, Wrench, Download, SlidersHorizontal, CalendarCheck } from "lucide-react";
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

  const fmtDay = (d: Date) =>
    d.toLocaleDateString("ro-RO", { weekday: "short" }).replace(".", "").toUpperCase();
  const fmtDate = (d: Date) =>
    d.toLocaleDateString("ro-RO", { day: "numeric", month: "short" }).replace(".", "");

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-xs border border-slate-200/80">
      {next ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#c69a3f]">
              <span>Următorul sejur confirmat</span>
              {next.booking_code && (
                <span className="text-slate-400 font-semibold normal-case tracking-normal">
                  · #{next.booking_code}
                </span>
              )}
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11.5px] font-semibold inline-flex items-center gap-1.5">
              <Check size={12.5} strokeWidth={2.5} />
              <span>{next.payment_status === "paid" ? "Achitat integral" : "Plată la sosire"}</span>
            </span>
          </div>

          <div className="mt-4 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
            <div>
              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[28px] sm:text-[32px] font-semibold text-[#0d2c5c] leading-tight m-0">
                {next.room?.title || "Cameră Hotel Radu"}
              </h2>
              <p className="mt-1 flex items-center gap-2 text-[13.5px] text-slate-500 m-0">
                <Building size={14} className="text-[#c69a3f] shrink-0" />
                <span>
                  Mamaia · {Math.max(1, stayDays.length - 1)} nopți
                  {next.unit_number ? ` · Camera ${next.unit_number}` : ""}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenFeedback}
                className="px-3.5 h-10 rounded-xl border border-slate-200 hover:border-slate-300 text-[#0d2c5c] hover:bg-slate-50 text-[12.5px] font-semibold inline-flex items-center gap-1.5 bg-white transition-colors cursor-pointer"
                title="Oferă o evaluare pentru sejurul dumneavoastră"
              >
                <Star size={13.5} className="fill-[#c69a3f] text-[#c69a3f]" />
                <span>Evaluează</span>
              </button>
              <button
                type="button"
                onClick={onOpenMaintenance}
                className="px-3.5 h-10 rounded-xl border border-slate-200 hover:border-slate-300 text-[#0d2c5c] hover:bg-slate-50 text-[12.5px] font-semibold inline-flex items-center gap-1.5 bg-white transition-colors cursor-pointer"
                title="Raportează o defecțiune tehnică în cameră"
              >
                <Wrench size={13.5} className="text-[#c69a3f]" />
                <span>Problemă tehnică</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadBookingInvoicePdf(
                    String(next.booking_code || next.id),
                    next.booking_code || String(next.id)
                  ).catch((e: any) =>
                    toast(e?.message || "Factura nu a putut fi descărcată.", "error")
                  );
                }}
                className="px-3.5 h-10 rounded-xl border border-slate-200 hover:border-slate-300 text-[#0d2c5c] hover:bg-slate-50 text-[12.5px] font-semibold inline-flex items-center gap-1.5 bg-white transition-colors cursor-pointer"
              >
                <Download size={13.5} className="text-[#c69a3f]" />
                <span>Factură</span>
              </button>
              <button
                type="button"
                onClick={() => goToTab("reservations")}
                className="px-4 h-10 rounded-xl bg-[#0d2c5c] hover:bg-[#143c7a] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <SlidersHorizontal size={13.5} className="text-[#e2be70]" />
                <span>Detalii sejur</span>
              </button>
            </div>
          </div>

          {stayDays.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3.5">
                <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-slate-400 m-0">
                  Calendarul sejurului
                </p>
                <Link
                  to="/facilitati"
                  className="text-[12px] font-bold text-[#0d2c5c] hover:text-[#c69a3f] transition-colors no-underline"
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
                      className={`rounded-xl p-3 text-center border transition-all ${
                        isFirst
                          ? "bg-[#f8f6f1] border-[#c69a3f]/60 text-[#0d2c5c]"
                          : isLast
                            ? "bg-slate-50 border-[#0d2c5c]/30 text-[#0d2c5c]"
                            : "bg-slate-50/70 border-slate-200/80 text-[#0d2c5c]"
                      }`}
                    >
                      <p className="text-[10.5px] font-bold tracking-wider uppercase text-slate-400 m-0">
                        {fmtDay(d)}
                      </p>
                      <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold mt-0.5 text-[#0d2c5c] m-0 tabular-nums">
                        {fmtDate(d)}
                      </p>
                      <span
                        className={`mt-1.5 inline-block text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          isFirst
                            ? "bg-[#c69a3f]/15 text-[#9c7624]"
                            : isLast
                              ? "bg-[#0d2c5c] text-white"
                              : "bg-white text-slate-500 border border-slate-200/80"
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
        </>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-1">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#c69a3f] m-0">
              Sejururi Hotel Radu
            </p>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[28px] sm:text-[32px] font-semibold text-[#0d2c5c] mt-1.5 leading-tight m-0">
              Refugiul tău la Marea Neagră te așteaptă
            </h2>
            <p className="text-[14px] text-slate-500 mt-1.5 max-w-[540px] leading-relaxed m-0">
              Nu ai încă un sejur activ programat. Descoperă camerele noastre cu vedere la mare și rezervă direct pentru cel mai bun tarif.
            </p>
          </div>
          <Link
            to="/camere"
            className="px-5 h-11 rounded-xl bg-[#0d2c5c] hover:bg-[#143c7a] text-white text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-colors shrink-0 no-underline"
          >
            <CalendarCheck size={15} className="text-[#e2be70]" />
            <span>Explorează camerele</span>
          </Link>
        </div>
      )}
    </div>
  );
}
