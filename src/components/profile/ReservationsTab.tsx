import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Booking } from "../../types/profile";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import BookingCardItem from "./BookingCardItem";
import HotelSceneLottie from "../lottie/HotelSceneLottie";

export default function ReservationsTab({ bookings }: { bookings: Booking[] }) {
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
    } catch (e: any) {
      toast(e?.message || "Anularea nu a putut fi procesată.", "error");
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
    <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-xs border border-slate-200/80 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#c69a3f] mb-1.5 m-0">
            Sejururi și documente
          </p>
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[28px] sm:text-[32px] font-semibold text-[#0d2c5c] leading-tight m-0">
            Rezervările tale la Hotel Radu
          </h2>
        </div>

        <div className="inline-flex p-1 bg-slate-100/90 border border-slate-200/80 rounded-xl self-start sm:self-auto">
          {[
            { k: "upcoming" as const, label: "Active și viitoare" },
            { k: "past" as const, label: "Istoric sejururi" },
          ].map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setScope(t.k)}
              className={`px-3.5 py-1.5 text-[12px] font-bold rounded-lg transition-all cursor-pointer ${
                scope === t.k
                  ? "bg-[#0d2c5c] text-white shadow-xs"
                  : "text-slate-600 hover:text-[#0d2c5c]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-10 px-4 border border-dashed border-slate-200 rounded-2xl bg-[#f8f6f1]/60">
          <div className="max-w-[240px] mx-auto mb-4 rounded-xl overflow-hidden border border-slate-200/80 bg-white">
            <HotelSceneLottie id="scene-vacation" speed={3.5} />
          </div>
          <p className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[24px] font-semibold text-[#0d2c5c] m-0">
            Nicio rezervare în această categorie
          </p>
          <p className="text-[13px] text-slate-500 mt-1.5 max-w-[360px] mx-auto m-0">
            Când vei efectua o rezervare la Hotel Radu, detaliile sejurului și cheia digitală vor apărea automat aici.
          </p>
          <Link
            to="/camere"
            className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0d2c5c] hover:bg-[#143c7a] text-white text-[12.5px] font-bold no-underline transition-colors"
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
