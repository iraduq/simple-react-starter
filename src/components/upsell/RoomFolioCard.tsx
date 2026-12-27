import { useCallback, useEffect, useState } from "react";
import {
  Receipt,
  Egg,
  Utensils,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  BedDouble,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import { useToast } from "../Toast";
import ProfileSpotlightCard from "../profile/ProfileSpotlightCard";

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

  const loadFolio = useCallback(
    async (silent = false) => {
      if (!bookingId && !bookingCode) return;
      if (!silent) setLoading(true);
      try {
        const data = await apiFetch<FolioData>(
          `/bookings/${bookingId || bookingCode}/folio`,
        );
        setFolio(data);
      } catch {
        // quiet fallback
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [bookingId, bookingCode],
  );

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
      window.location.assign(res.checkout_url);
    } catch (err: unknown) {
      toast(
        err instanceof Error ? err.message : "Eroare la inițierea plății.",
        "error",
      );
      setSettling(false);
    }
  };

  if (!folio && loading) {
    return (
      <div className="animate-pulse rounded-[30px] border border-[#c7dbf0] bg-white p-7">
        <div className="mb-4 h-6 w-48 rounded bg-slate-200" />
        <div className="h-20 rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!folio) return null;

  const isZeroBalance = folio.summary.balance_due <= 0;
  const accomVal = Math.max(0, folio.accommodation.total);
  const addonsVal = Math.max(0, folio.addons_total);
  const restVal = Math.max(0, folio.room_service_folio_total);
  const sumParts = Math.max(1, accomVal + addonsVal + restVal);
  const accomPct = Math.round((accomVal / sumParts) * 100);
  const addonsPct = Math.round((addonsVal / sumParts) * 100);
  const restPct = Math.max(0, 100 - accomPct - addonsPct);

  return (
    <ProfileSpotlightCard>
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#e4edf8] pb-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1 inline-flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-[#0284c7]">
              04 //
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0369a1]">
              <Receipt size={13.5} className="text-[#0284c7]" />
              <span>Nota camerei (Room Folio)</span>
            </span>
          </div>
          <h3 className="m-0 text-[22px] font-bold leading-tight tracking-[-0.025em] text-[#081c3b] sm:text-[25px]">
            Structura costurilor sejurului curent
          </h3>
          <p className="m-0 mt-1 text-[13px] text-slate-500">
            Rezervare #{folio.booking_code} · {folio.room_title}
            {folio.unit_number ? ` (Camera ${folio.unit_number})` : ""}
          </p>
        </div>

        {/* Visual Stacked Allocation Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11.5px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#081c3b]" />
            Cazare ({accomPct}%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0284c7]" />
            Extra ({addonsPct}%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#38bdf8]" />
            Restaurant ({restPct}%)
          </span>
        </div>
      </div>

      {/* Segmented Cost Allocation Bar */}
      <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-[#eaf2fb] p-[1.5px]">
        {accomVal > 0 && (
          <div
            style={{ width: `${Math.max(4, accomPct)}%` }}
            className="h-full rounded-l-full bg-[#081c3b] transition-all duration-500"
          />
        )}
        {addonsVal > 0 && (
          <div
            style={{ width: `${Math.max(4, addonsPct)}%` }}
            className="h-full bg-[#0284c7] transition-all duration-500"
          />
        )}
        {restVal > 0 && (
          <div
            style={{ width: `${Math.max(4, restPct)}%` }}
            className="h-full rounded-r-full bg-[#38bdf8] transition-all duration-500"
          />
        )}
      </div>

      {/* 3 Breakdown Chambers */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* 1. Cazare */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#d9e7f6] bg-[#f6faff] p-4.5">
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#081c3b]">
                <BedDouble size={13.5} className="text-[#0284c7]" />
                <span>
                  Cazare ({folio.nights} {folio.nights === 1 ? "noapte" : "nopți"})
                </span>
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  folio.accommodation.is_paid
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-[#bfd7f0] bg-[#eef6ff] text-[#0369a1]"
                }`}
              >
                {folio.accommodation.is_paid ? "Achitat" : "De plată"}
              </span>
            </div>
            <p className="m-0 text-[23px] font-bold leading-tight text-[#081c3b] tabular-nums">
              {folio.accommodation.total.toLocaleString("ro-RO")} RON
            </p>
            <p className="m-0 mt-1 text-[12px] text-slate-500">
              {folio.guests_adults} adulți
              {folio.guests_children ? ` · ${folio.guests_children} copii` : ""}
            </p>
          </div>
          <div className="mt-3.5 border-t border-[#dfeaf6] pt-2.5 text-[11.5px] text-slate-500">
            {folio.accommodation.is_paid
              ? "Achitat integral"
              : "Plată la recepție sau online"}
          </div>
        </div>

        {/* 2. Mic dejun și extra */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#d9e7f6] bg-[#f6faff] p-4.5">
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#081c3b]">
                <Egg size={13.5} className="text-[#0284c7]" />
                <span>Mic dejun și extra</span>
              </span>
              <span className="rounded-full border border-[#d4e4f5] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0f2950] tabular-nums">
                {folio.addons.length}
              </span>
            </div>
            <p className="m-0 text-[23px] font-bold leading-tight text-[#081c3b] tabular-nums">
              {folio.addons_total.toLocaleString("ro-RO")} RON
            </p>
            {folio.addons.length === 0 ? (
              <p className="m-0 mt-1 text-[12px] text-slate-500">
                Niciun supliment selectat încă.
              </p>
            ) : (
              <div className="mt-2 space-y-1">
                {folio.addons.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-2 text-[11.5px] text-slate-600"
                  >
                    <span className="max-w-[150px] truncate">{a.title}</span>
                    <span className="font-semibold text-[#081c3b] tabular-nums">
                      {a.total_price} RON
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="mt-3.5 border-t border-[#dfeaf6] pt-2.5 text-[11.5px] text-slate-500">
            Servicii adăugate pe sejur
          </div>
        </div>

        {/* 3. Comenzi Restaurant */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#d9e7f6] bg-[#f6faff] p-4.5">
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#081c3b]">
                <Utensils size={13.5} className="text-[#0284c7]" />
                <span>Restaurant și Room Service</span>
              </span>
              <span className="rounded-full border border-[#d4e4f5] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0f2950]">
                Folio
              </span>
            </div>
            <p className="m-0 text-[23px] font-bold leading-tight text-[#081c3b] tabular-nums">
              {folio.room_service_folio_total.toLocaleString("ro-RO")} RON
            </p>
            {folio.orders.filter((o) => o.is_on_folio).length === 0 ? (
              <p className="m-0 mt-1 text-[12px] text-slate-500">
                Nicio comandă trecută pe cameră.
              </p>
            ) : (
              <div className="mt-2 space-y-1">
                {folio.orders
                  .filter((o) => o.is_on_folio)
                  .map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between gap-2 text-[11.5px] text-slate-600"
                    >
                      <span className="max-w-[130px] truncate">
                        Comandă #{o.order_code}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                            o.payment_status === "paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-[#eef6ff] text-[#0369a1]"
                          }`}
                        >
                          {o.payment_status === "paid" ? "Achitat" : "Neachitat"}
                        </span>
                        <span className="font-semibold text-[#081c3b] tabular-nums">
                          {o.total_amount} RON
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
          <div className="mt-3.5 border-t border-[#dfeaf6] pt-2.5 text-[11.5px] text-slate-500">
            Sincronizat cu bucătăria (KDS)
          </div>
        </div>
      </div>

      {/* Settlement Summary Banner */}
      <div
        className={`mt-5 flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${
          isZeroBalance
            ? "border-emerald-200/85 bg-emerald-50/55 text-emerald-950"
            : "border-[#c6ddf4] bg-gradient-to-r from-[#f3f9ff] to-white text-[#081c3b]"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              isZeroBalance
                ? "bg-emerald-600 text-white"
                : "bg-[#081c3b] text-sky-300"
            }`}
          >
            {isZeroBalance ? (
              <CheckCircle2 size={20} />
            ) : (
              <AlertCircle size={20} />
            )}
          </div>
          <div>
            <div className="mb-0.5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">
                Situație la check-out
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  isZeroBalance
                    ? "border-emerald-200 bg-emerald-100 text-emerald-800"
                    : "border-[#cce3f9] bg-[#eef6ff] text-[#0f2950]"
                }`}
              >
                {isZeroBalance ? "Achitat · 0 RON" : "De achitat"}
              </span>
            </div>
            <h4 className="m-0 text-[19px] font-bold leading-tight tracking-[-0.02em] sm:text-[21px]">
              {isZeroBalance ? (
                <span className="text-emerald-800">
                  Sold de plată: 0 RON — achitat integral
                </span>
              ) : (
                <span className="text-[#081c3b]">
                  Total rămas de plată:{" "}
                  <span className="text-[#0284c7] tabular-nums">
                    {folio.summary.balance_due.toLocaleString("ro-RO")} RON
                  </span>
                </span>
              )}
            </h4>
            <p className="m-0 mt-0.5 text-[12px] text-slate-600 tabular-nums">
              Total general: {folio.summary.grand_total} RON · Achitat:{" "}
              {folio.summary.total_paid} RON
            </p>
          </div>
        </div>

        {!isZeroBalance && (
          <button
            type="button"
            disabled={settling}
            onClick={() => void handleSettle()}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-[#081c3b] px-5 text-[13px] font-semibold text-white shadow-[0_12px_24px_-10px_rgba(8,28,59,0.55)] transition hover:bg-[#0284c7] disabled:opacity-50"
          >
            <CreditCard size={15} className="text-sky-300" />
            <span>{settling ? "Se procesează…" : "Achită soldul online"}</span>
          </button>
        )}
      </div>
    </ProfileSpotlightCard>
  );
}
