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
import ProfileSpotlightCard from "./ProfileSpotlightCard";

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

  const [now] = useState(() => Date.now());

  const normalized = useMemo(
    () =>
      bookings.map((b) =>
        cancelledIds[b.id] ? { ...b, status: "cancelled" } : b,
      ),
    [bookings, cancelledIds],
  );

  const upcomingCount = useMemo(
    () =>
      normalized.filter(
        (b) =>
          !(
            new Date(b.check_out).getTime() < now ||
            b.status === "completed" ||
            b.status === "cancelled"
          ),
      ).length,
    [normalized, now],
  );

  const pastCount = normalized.length - upcomingCount;

  const items = useMemo(() => {
    return normalized
      .filter((b) => {
        const isPast =
          new Date(b.check_out).getTime() < now ||
          b.status === "completed" ||
          b.status === "cancelled";
        return scope === "past" ? isPast : !isPast;
      })
      .sort(
        (a, b) =>
          new Date(a.check_in).getTime() - new Date(b.check_in).getTime(),
      );
  }, [normalized, scope, now]);

  const handleCancelRefund = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      await apiFetch(`/bookings/${encodeURIComponent(bookingId)}/cancel`, {
        method: "POST",
        body: JSON.stringify({
          status: "cancelled",
          cancellation_reason:
            "Anulare solicitată de client în termen de 30 de zile",
        }),
      });
      setCancelledIds((prev) => ({ ...prev, [bookingId]: true }));
      setConfirmCancelId(null);
      toast(
        "Rezervarea a fost anulată și rambursarea a fost inițiată prin Stripe.",
        "success",
      );
    } catch (e: unknown) {
      toast(humanizeError(e, "booking").message, "error");
    } finally {
      setCancellingId(null);
    }
  };

  const handleCopyPin = (pin: string) => {
    navigator.clipboard.writeText(pin).catch(() => {});
    setCopiedPin(pin);
    toast(`PIN copiat: ${pin}`, "success");
    setTimeout(() => setCopiedPin(null), 2500);
  };

  return (
    <ProfileSpotlightCard>
      <div className="space-y-6">
        {/* Architectural Header + Dual Scope Filter Dock */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#e4edf8] pb-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-1 inline-flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                03 //
              </span>
              <span className="text-xs font-bold text-[#0369a1]">
                Arhivă sejururi, permise digitale și facturi
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="m-0 text-[24px] font-bold leading-tight tracking-[-0.025em] text-[#081c3b] sm:text-[28px]">
                Rezervările tale la Hotel Radu
              </h2>
              <span
                aria-hidden="true"
                className="hidden items-center gap-1.5 rounded-full border border-[#d2e4f6] bg-[#f4f9ff] px-3 py-0.5 md:inline-flex"
              >
                <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="4.5" r="2" stroke="#0284c7" strokeWidth="1.6" />
                  <path
                    d="M10 6.5 V16.5 M6.5 9.5 H13.5 M4.5 13 C5.5 16, 8 17, 10 17 C12 17, 14.5 16, 15.5 13"
                    stroke="#0f2950"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span
                  className="-rotate-1 text-[19px] leading-none text-[#0f2950]"
                  style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
                >
                  Jurnalul vacanțelor
                </span>
              </span>
            </div>
          </div>

          <div className="inline-flex self-start rounded-2xl border border-[#c4daf1] bg-[#eef6ff] p-1 sm:self-auto">
            {[
              {
                k: "upcoming" as const,
                label: "Active și viitoare",
                count: upcomingCount,
              },
              {
                k: "past" as const,
                label: "Istoric sejururi",
                count: pastCount,
              },
            ].map((t) => {
              const active = scope === t.k;
              return (
                <button
                  key={t.k}
                  type="button"
                  onClick={() => setScope(t.k)}
                  className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border-none px-4 text-[13px] font-semibold transition-all ${
                    active
                      ? "bg-[#081c3b] text-white shadow-[0_8px_18px_-8px_rgba(8,28,59,0.55)]"
                      : "bg-transparent text-slate-600 hover:text-[#081c3b]"
                  }`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#0369a1]"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div
            className="space-y-4"
            role="status"
            aria-label="Se încarcă rezervările"
          >
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-32 animate-pulse rounded-[24px] bg-slate-100"
              />
            ))}
          </div>
        ) : error ? (
          <Banner
            variant="error"
            title="Nu am putut încărca rezervările"
            message={error}
            action={
              onRetry
                ? { label: "Încearcă din nou", onClick: onRetry }
                : undefined
            }
          />
        ) : items.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#bfd6ee] bg-gradient-to-b from-[#f5f9ff] to-white px-6 py-14 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#bfd6ee] bg-[#eef6ff] text-[#0284c7]">
              <CalendarCheck className="h-6 w-6" />
            </div>
            <p className="m-0 text-[20px] font-bold tracking-[-0.02em] text-[#081c3b]">
              Nicio rezervare în această categorie
            </p>
            <p className="mx-auto mt-1.5 max-w-[400px] text-[13.5px] text-slate-600">
              Când vei efectua o rezervare la Hotel Radu, permisul de sejur,
              factura PDF și cheia digitală Smart Lock vor apărea automat aici.
            </p>
            <Link
              to="/camere"
              className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#081c3b] px-5 text-[13px] font-semibold text-white shadow-[0_10px_20px_-10px_rgba(8,28,59,0.5)] transition-all hover:bg-[#0284c7] no-underline"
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
    </ProfileSpotlightCard>
  );
}
