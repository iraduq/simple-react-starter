import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck } from "lucide-react";
import type { Booking } from "../../types/profile";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import { Banner } from "../feedback";
import BookingCardItem from "./BookingCardItem";
import type { UserBalanceSummary } from "./AccountBalanceCard";

export default function ReservationsTab({
  bookings,
  balanceByBooking,
  loading = false,
  error = null,
  onRetry,
}: {
  bookings: Booking[];
  balanceByBooking?: UserBalanceSummary["by_booking"];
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
    <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_20px_50px_-28px_rgba(8,28,59,0.14)] border border-[#dce6f2] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <p className="text-xs font-semibold text-[#0284c7] m-0 mb-1">
            Sejururi și documente
          </p>
          <h2 className="tracking-[-0.02em] text-[22px] sm:text-[26px] font-bold text-[#081c3b] leading-tight m-0">
            Rezervările tale la Hotel Radu
          </h2>
        </div>

        <div className="inline-flex p-1 bg-[#f5f8fc] border border-[#dce6f2] rounded-xl self-start sm:self-auto">
          {[
            { k: "upcoming" as const, label: "Active și viitoare" },
            { k: "past" as const, label: "Istoric sejururi" },
          ].map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setScope(t.k)}
              className={`px-3.5 py-1.5 text-[12px] font-semibold rounded-lg transition-all cursor-pointer border-none ${
                scope === t.k
                  ? "bg-[#081c3b] text-white shadow-xs"
                  : "bg-transparent text-slate-600 hover:text-[#081c3b]"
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
        <Banner
          variant="error"
          title="Nu am putut încărca rezervările"
          message={error}
          action={onRetry ? { label: "Încearcă din nou", onClick: onRetry } : undefined}
        />
      ) : items.length === 0 ? (
        <div className="text-center py-10 px-6 border border-dashed border-[#cce3f9] rounded-2xl bg-[#f5f8fc]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]">
            <CalendarCheck className="h-6 w-6" />
          </div>
          <p className="tracking-[-0.02em] text-[20px] font-bold text-[#081c3b] m-0">
            Nicio rezervare în această categorie
          </p>
          <p className="text-[13px] text-slate-500 mt-1.5 max-w-[360px] mx-auto m-0">
            Când vei efectua o rezervare la Hotel Radu, detaliile sejurului, factura PDF și cheia digitală vor apărea automat aici.
          </p>
          <Link
            to="/camere"
            className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#0284c7] hover:brightness-110 text-white text-[12.5px] font-semibold no-underline transition-all shadow-sm"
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
              balanceDue={balanceByBooking?.[String(r.id)]?.balance_due}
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
