import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, RefreshCw } from "lucide-react";
import type { Booking } from "../../types/profile";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import BookingCardItem from "./BookingCardItem";
import HotelSceneLottie from "../lottie/HotelSceneLottie";

export default function ReservationsTab({
  bookings,
  loading = false,
  error = null,
  onRetry,
}: {
  bookings: Booking[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}) {
  const { toast } = useToast();
  const [scope, setScope] = useState<"upcoming" | "past">("upcoming");
  const [copiedPin, setCopiedPin] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancelledIds, setCancelledIds] = useState<Record<string, boolean>>({});

  const now = Date.now();
  const items = useMemo(() => {
    return bookings
      .map((b) => (cancelledIds[b.id] ? { ...b, status: "cancelled" } : b))
      .filter((b) => {
        const isPast =
          new Date(b.check_out).getTime() < now ||
          b.status === "completed" ||
          b.status === "cancelled";
        return scope === "past" ? isPast : !isPast;
      })
      .sort((a, b) => new Date(a.check_in).getTime() - new Date(b.check_in).getTime());
  }, [bookings, scope, now, cancelledIds]);

  const handleCancelRefund = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      await apiFetch(`/bookings/${encodeURIComponent(bookingId)}/cancel`, {
        method: "POST",
        body: JSON.stringify({
          status: "cancelled",
          cancellation_reason: "Anulare solicitată de client în termen de 30 de zile",
        }),
      });
      setCancelledIds((prev) => ({ ...prev, [bookingId]: true }));
      setConfirmCancelId(null);
      toast("Rezervarea a fost anulată și rambursarea a fost inițiată prin Stripe.", "success");
    } catch (e: unknown) {
      toast(humanizeError(e, "booking").message, "error");
    } finally {
      setCancellingId(null);
    }
  };

  const handleCopyPin = (pin: string) => {
    navigator.clipboard.writeText(pin);
    setCopiedPin(pin);
    toast(`PIN copiat: ${pin}`, "success");
    setTimeout(() => setCopiedPin(null), 2500);
  };

  return (
    <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_22px_54px_-26px_rgba(19,52,102,0.16)] border border-slate-200/85 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
            <p className="text-[10.5px] font-bold tracking-[0.2em] uppercase text-[#0369a1] m-0">
              Sejururi și documente
            </p>
          </div>
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[24px] sm:text-[28px] font-extrabold text-[#0f2950] leading-tight m-0">
            Rezervările tale la Hotel Radu
          </h2>
        </div>

        <div className="inline-flex p-1 bg-sky-50/85 border border-sky-200/80 rounded-xl self-start sm:self-auto">
          {[
            { k: "upcoming" as const, label: "Active și viitoare" },
            { k: "past" as const, label: "Istoric sejururi" },
          ].map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setScope(t.k)}
              className={`px-3.5 py-1.5 text-[12px] font-bold rounded-lg transition-all cursor-pointer border-none ${
                scope === t.k
                  ? "bg-gradient-to-r from-[#0f2950] to-[#0284c7] text-white shadow-xs"
                  : "bg-transparent text-slate-600 hover:text-[#0f2950]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3" role="status" aria-label="Se încarcă rezervările">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center"
        >
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-rose-600 shadow-2xs">
            <AlertCircle size={20} />
          </div>
          <p className="text-[16px] font-bold text-[#0f2950] m-0">
            Nu am putut încărca rezervările
          </p>
          <p className="mt-1.5 text-[13.5px] text-rose-700 m-0">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0f2950] px-5 py-2.5 text-[12.5px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none"
            >
              <RefreshCw size={14} />
              Încearcă din nou
            </button>
          )}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-10 px-4 border border-dashed border-sky-200 rounded-2xl bg-sky-50/45">
          <div className="max-w-[240px] mx-auto mb-4 rounded-2xl overflow-hidden border border-sky-100 bg-white shadow-xs">
            <HotelSceneLottie id="scene-vacation" speed={3.5} />
          </div>
          <p className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[22px] font-bold text-[#0f2950] m-0">
            Nicio rezervare în această categorie
          </p>
          <p className="text-[13px] text-slate-500 mt-1.5 max-w-[360px] mx-auto m-0">
            Când vei efectua o rezervare la Hotel Radu, detaliile sejurului și cheia digitală vor apărea automat aici.
          </p>
          <Link
            to="/camere"
            className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] text-white text-[12.5px] font-bold no-underline transition-all shadow-sm"
          >
            Vezi camerele disponibile
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((r) => (
            <BookingCardItem
              key={r.id}
              booking={r}
              now={now}
              copiedPin={copiedPin}
              onCopyPin={handleCopyPin}
              confirmCancelId={confirmCancelId}
              cancellingId={cancellingId}
              onConfirmCancel={handleCancelRefund}
              onCancelClick={(id) => setConfirmCancelId(id)}
              onCancelDismiss={() => setConfirmCancelId(null)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
