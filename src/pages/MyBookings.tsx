import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "../components/Toast";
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

  const cancel = async (b: Booking) => {
    const isPaid = b.payment_status === "paid";
    const promptMsg = isPaid
      ? `Sigur dorești să anulezi rezervarea #${b.booking_code || b.id}? Deoarece nu au trecut 30 de zile de la rezervare, vei primi automat rambursarea integrală de ${ron(b.total_price)} pe cardul tău prin Stripe.`
      : "Sigur dorești să anulezi această rezervare?";

    if (!window.confirm(promptMsg)) return;

    setBusy(String(b.id));
    try {
      await cancelBooking(b.id);
      if (isPaid) {
        toast(`Rezervarea a fost anulată! Restituirea de ${ron(b.total_price)} a fost procesată prin Stripe.`, "success");
      } else {
        toast("Rezervarea a fost anulată.", "success");
      }
      await load();
    } catch (e) {
      toast(humanizeError(e, "booking").message, "error");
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
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center sm:text-left sm:flex sm:items-center sm:justify-between gap-4"
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-rose-600 shadow-2xs">
              <AlertCircle size={20} />
            </span>
            <div>
              <p className="text-[15px] font-bold text-[#0f2950] m-0">
                Nu am putut încărca rezervările
              </p>
              <p className="mt-1 text-[13.5px] text-rose-700 m-0">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-4 sm:mt-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f2950] px-4 py-2.5 text-[12.5px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none shrink-0"
          >
            <RefreshCw size={14} />
            Încearcă din nou
          </button>
        </div>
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
              <BookingListItem key={String(b.id)} booking={b} busy={busy} onCancel={cancel} />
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
    </div>
  );
}
