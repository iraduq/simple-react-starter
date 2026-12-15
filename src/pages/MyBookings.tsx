import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "../components/Toast";
import { Banner, ConfirmDialog } from "../components/feedback";
import { cancelBooking, myBookings } from "../services/bookingsService";
import { humanizeError } from "../lib/errorMessages";
import { ron } from "../lib/format";
import { type Booking } from "../types/bookings";
import BookingListItem from "../components/booking/BookingListItem";
import HotelSceneLottie from "../components/lottie/HotelSceneLottie";
import HotelIconLottie from "../components/lottie/HotelIconLottie";

export default function MyBookings() {
  const { toast } = useToast();
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmCancelBooking, setConfirmCancelBooking] = useState<Booking | null>(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);

  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const pagedItems = items.slice((page - 1) * perPage, page * perPage);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await myBookings());
    } catch (e) {
      setItems([]);
      setError(humanizeError(e, "booking").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const onLiveSync = () => void load();
    window.addEventListener("live-bookings-sync", onLiveSync);
    return () => window.removeEventListener("live-bookings-sync", onLiveSync);
  }, [load]);

  const requestCancel = (b: Booking) => {
    setConfirmCancelBooking(b);
  };

  const executeCancel = async () => {
    const b = confirmCancelBooking;
    if (!b) return;
    setConfirmCancelBooking(null);
    const isPaid = b.payment_status === "paid";

    setBusy(String(b.id));
    try {
      await cancelBooking(b.id);
      if (isPaid) {
        toast(`Rezervarea a fost anulată! Restituirea de ${ron(b.total_price)} a fost procesată prin Stripe.`, "success", {
          title: "Rezervare anulată",
        });
      } else {
        toast("Rezervarea a fost anulată.", "success", { title: "Rezervare anulată" });
      }
      await load();
    } catch (e) {
      toast(humanizeError(e, "booking").message, "error", { title: "Anularea nu a reușit" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-10 lg:py-14">
      <div className="flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-[#ecfeff] border border-[#cffafe] flex items-center justify-center shrink-0">
          <HotelIconLottie id="icon-suitcase" size={40} speed={3.5} />
        </div>
        <h1 className="text-[clamp(1.6rem,3vw,2.2rem)] text-[#0d2c5c]" style={{ fontFamily: "var(--font-display)" }}>
          Rezervările mele
        </h1>
      </div>

      {loading ? (
        <div className="mt-8 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-[#eef2f7]" />
          ))}
        </div>
      ) : error ? (
        <Banner
          variant="error"
          title="Nu am putut încărca rezervările"
          message={error}
          action={{ label: "Încearcă din nou", onClick: () => void load() }}
          className="mt-8"
        />
      ) : items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#e1e8f0] bg-white px-6 py-12 text-center">
          <div className="max-w-[270px] mx-auto mb-4 rounded-2xl overflow-hidden border border-[#cffafe] shadow-xs">
            <HotelSceneLottie id="scene-vacation" speed={3.5} />
          </div>
          <p className="mt-3 text-[16px] font-semibold text-[#0d2c5c]">Nu ai nicio rezervare activă</p>
          <p className="mt-1 text-[13px] text-[#64748b]">Alege camera preferată și pregătește-ți bagajul pentru mare.</p>
          <Link
            to="/camere"
            className="mt-5 inline-block rounded-xl bg-[#0d2c5c] px-5 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-white hover:bg-[#c69a3f] hover:text-[#0d2c5c] no-underline"
          >
            Vezi camerele
          </Link>
        </div>
      ) : (
        <div>
          <ul className="mt-8 space-y-3">
            {pagedItems.map((b) => (
              <BookingListItem key={String(b.id)} booking={b} busy={busy} onCancel={requestCancel} />
            ))}
          </ul>

          {items.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e1e8f0] pt-6 mt-8 text-[13px] text-[#64748b]">
              <div className="flex items-center gap-2">
                <span>Afișează</span>
                <select
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-lg border border-[#cbd5e1] bg-white px-2.5 py-1 font-semibold text-[#0d2c5c] outline-none"
                >
                  {[5, 10, 20].map((n) => (
                    <option key={n} value={n}>{n} / pagină</option>
                  ))}
                </select>
                <span>din {items.length} rezervări</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-1.5 font-bold text-[#0d2c5c] hover:bg-[#f8fafd] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} /> Anterior
                </button>
                <span className="px-2 font-bold text-[#0d2c5c]">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-1.5 font-bold text-[#0d2c5c] hover:bg-[#f8fafd] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Următor <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(confirmCancelBooking)}
        tone="destructive"
        title="Anulezi această rezervare?"
        description={
          confirmCancelBooking?.payment_status === "paid"
            ? `Rezervarea #${confirmCancelBooking.booking_code || confirmCancelBooking.id} va fi anulată și vei primi rambursarea automată de ${ron(confirmCancelBooking.total_price)} pe cardul tău prin Stripe.`
            : `Sigur dorești să anulezi rezervarea #${confirmCancelBooking?.booking_code || confirmCancelBooking?.id || ""}? Această acțiune eliberează imediat camera.`
        }
        confirmLabel="Confirmă anularea"
        cancelLabel="Păstrează rezervarea"
        onConfirm={() => void executeCancel()}
        onCancel={() => setConfirmCancelBooking(null)}
      />
    </div>
  );
}
