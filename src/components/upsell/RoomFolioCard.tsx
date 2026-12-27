import { useCallback, useEffect, useState } from "react";
import {
  Receipt,
  Egg,
  Utensils,
  CreditCard,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import { useToast } from "../Toast";

export interface FolioData {
  booking_id: string;
  booking_code: string;
  room_title: string;
  unit_number: string;
  guest_name: string;
  check_in: string;
  check_out: string;
  nights: number;
  guests_adults: number;
  guests_children: number;
  accommodation: {
    total: number;
    paid: number;
    status: string;
    is_paid: boolean;
  };
  addons: Array<{
    id: number;
    category: string;
    title: string;
    unit_price: number;
    quantity: number;
    total_price: number;
    served_date?: string | null;
    status: string;
    notes?: string | null;
  }>;
  addons_total: number;
  orders: Array<{
    id: string;
    order_code: string;
    location_label: string;
    payment_method: string;
    payment_status?: string;
    items: Array<{ title: string; price: number; qty: number }>;
    total_amount: number;
    status: string;
    is_on_folio: boolean;
    created_at?: string | null;
  }>;
  room_service_folio_total: number;
  table_orders_total: number;
  summary: {
    total_accommodation: number;
    total_addons: number;
    total_room_charges: number;
    grand_total: number;
    total_paid: number;
    balance_due: number;
    is_settled: boolean;
  };
}

interface RoomFolioCardProps {
  bookingId: string;
  bookingCode: string;
  nightsCount?: number;
  adultsCount?: number;
}

export default function RoomFolioCard({
  bookingId,
  bookingCode,
}: RoomFolioCardProps) {
  const { toast } = useToast();
  const [folio, setFolio] = useState<FolioData | null>(null);
  const [loading, setLoading] = useState(false);
  const [settling, setSettling] = useState(false);

  const loadFolio = useCallback(async (silent = false) => {
    if (!bookingId && !bookingCode) return;
    if (!silent) setLoading(true);
    try {
      const data = await apiFetch<FolioData>(
        `/bookings/${bookingId || bookingCode}/folio`
      );
      setFolio(data);
    } catch {
      // quiet fallback
    } finally {
      if (!silent) setLoading(false);
    }
  }, [bookingId, bookingCode]);

  useEffect(() => {
    void loadFolio();
  }, [loadFolio]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => {
      void loadFolio(true);
    },
  });

  const handleSettle = async () => {
    setSettling(true);
    try {
      const res = await apiFetch<{ checkout_url: string }>(
        `/bookings/${bookingId || bookingCode}/folio/checkout`,
        { method: "POST" },
      );
      window.location.href = res.checkout_url;
    } catch (err: any) {
      toast(err?.message || "Eroare la inițierea plății.", "error");
      setSettling(false);
    }
  };

  if (!folio && loading) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 animate-pulse">
        <div className="h-6 w-48 bg-slate-200 rounded mb-4" />
        <div className="h-16 bg-slate-100 rounded-xl" />
      </div>
    );
  }

  if (!folio) return null;

  const isZeroBalance = folio.summary.balance_due <= 0;

  return (
    <div className="bg-white rounded-[28px] p-6 sm:p-7 border border-slate-200/85 shadow-[0_22px_54px_-26px_rgba(19,52,102,0.16)] font-sans">
      {/* Top Header */}
      <div className="pb-5 border-b border-slate-100">
        <div className="inline-flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#0369a1] mb-1.5">
          <Receipt size={13.5} className="text-[#0284c7]" />
          <span>Nota camerei (Room Folio)</span>
        </div>
        <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[24px] sm:text-[28px] font-extrabold text-[#0f2950] leading-tight m-0">
          Soldul curent al sejurului
        </h3>
        <p className="text-[13px] text-slate-500 mt-1 m-0">
          Rezervare #{folio.booking_code} · {folio.room_title} ({folio.unit_number})
        </p>
      </div>

      {/* 3 Columns */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. Cazare */}
        <div className="p-4 rounded-2xl bg-sky-50/55 border border-sky-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Cazare ({folio.nights} {folio.nights === 1 ? "noapte" : "nopți"})
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                  folio.accommodation.is_paid
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {folio.accommodation.is_paid ? "Achitat" : "De plată"}
              </span>
            </div>
            <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-[#0f2950] leading-tight m-0 tabular-nums">
              {folio.accommodation.total.toLocaleString("ro-RO")} RON
            </p>
            <p className="text-[11.5px] text-slate-500 mt-1 m-0">
              {folio.guests_adults} adulți
              {folio.guests_children ? ` · ${folio.guests_children} copii` : ""}
            </p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-sky-100 text-[11px] text-slate-500">
            {folio.accommodation.is_paid
              ? "Achitat integral online la rezervare"
              : "Plată datorată la check-in/check-out"}
          </div>
        </div>

        {/* 2. Mic Dejun & Extra */}
        <div className="p-4 rounded-2xl bg-sky-50/55 border border-sky-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0f2950] flex items-center gap-1.5">
                <Egg size={13} className="text-[#0284c7]" />
                <span>Mic dejun și extra</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-white text-[#0369a1] border border-sky-200">
                {folio.addons.length}
              </span>
            </div>
            <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-[#0f2950] leading-tight m-0 tabular-nums">
              {folio.addons_total.toLocaleString("ro-RO")} RON
            </p>
            {folio.addons.length === 0 ? (
              <p className="text-[11.5px] text-slate-500 mt-1 m-0">
                Niciun supliment selectat încă.
              </p>
            ) : (
              <div className="mt-1.5 space-y-1">
                {folio.addons.map((a) => (
                  <div
                    key={a.id}
                    className="text-[11.5px] text-slate-600 flex items-center justify-between"
                  >
                    <span className="truncate max-w-[160px]">{a.title}</span>
                    <span className="font-bold text-[#0f2950]">{a.total_price} L</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="mt-3 pt-2.5 border-t border-sky-100 text-[11px] text-slate-500">
            Inclus în planul tarifar ales
          </div>
        </div>

        {/* 3. Comenzi Restaurant */}
        <div className="p-4 rounded-2xl bg-sky-50/55 border border-sky-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0f2950] flex items-center gap-1.5">
                <Utensils size={13} className="text-[#0284c7]" />
                <span>Restaurant</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-white text-[#0369a1] border border-sky-200">
                Room Folio
              </span>
            </div>
            <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-[#0f2950] leading-tight m-0 tabular-nums">
              {folio.room_service_folio_total.toLocaleString("ro-RO")} RON
            </p>
            {folio.orders.filter((o) => o.is_on_folio).length === 0 ? (
              <p className="text-[11.5px] text-slate-500 mt-1 m-0">
                Nicio comandă trecută pe cameră.
              </p>
            ) : (
              <div className="mt-1.5 space-y-1">
                {folio.orders
                  .filter((o) => o.is_on_folio)
                  .map((o) => (
                    <div
                      key={o.id}
                      className="text-[11.5px] text-slate-600 flex items-center justify-between gap-2"
                    >
                      <span className="truncate max-w-[130px]">
                        Comandă #{o.order_code}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            o.payment_status === "paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {o.payment_status === "paid" ? "Achitat" : "Neachitat"}
                        </span>
                        <span className="font-bold text-[#0f2950] tabular-nums">
                          {o.total_amount} RON
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
          <div className="mt-3 pt-2.5 border-t border-sky-100 text-[11px] text-slate-500">
            Comenzile pot fi adăugate pe cameră
          </div>
        </div>
      </div>

      {/* Balance Summary Banner */}
      <div
        className={`mt-5 p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isZeroBalance
            ? "bg-emerald-50/70 border-emerald-200/80 text-emerald-950"
            : "bg-sky-50/85 border-sky-200/90 text-[#0f2950]"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isZeroBalance
                ? "bg-emerald-600 text-white"
                : "bg-[#0284c7] text-white"
            }`}
          >
            {isZeroBalance ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Situație la check-out
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                  isZeroBalance
                    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                    : "bg-sky-100 text-[#0369a1] border-sky-200"
                }`}
              >
                {isZeroBalance ? "Achitat 0 RON" : "De achitat"}
              </span>
            </div>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[20px] sm:text-[23px] font-extrabold leading-tight m-0">
              {isZeroBalance ? (
                <span className="text-emerald-800">
                  Sold de plată: 0 RON — achitat integral
                </span>
              ) : (
                <span className="text-[#0f2950]">
                  Total rămas de plată:{" "}
                  <span className="text-[#0284c7]">
                    {folio.summary.balance_due.toLocaleString("ro-RO")} RON
                  </span>
                </span>
              )}
            </h4>
            <p className="text-[12px] text-slate-600 mt-0.5 m-0">
              Total general: {folio.summary.grand_total} RON · Achitat:{" "}
              {folio.summary.total_paid} RON
            </p>
          </div>
        </div>

        {!isZeroBalance && (
          <button
            type="button"
            disabled={settling}
            onClick={handleSettle}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer shrink-0 border-none"
          >
            <CreditCard size={15} className="text-sky-200" />
            <span>{settling ? "Se procesează..." : "Achită soldul online"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
