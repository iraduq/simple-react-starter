import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Banknote,
  BedDouble,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  ConciergeBell,
  Copy,
  CreditCard,
  FileText,
  KeyRound,
  Mail,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import {
  downloadBookingInvoicePdf,
  errMsg,
  money,
  post,
  type Room,
} from "../../../lib/admin";
import { useToast } from "../../Toast";
import type { BookingItem } from "./bookingTypes";

interface RoomWithUnits extends Room {
  title?: string;
  base_price?: number;
  price?: number;
  max_guests_adults?: number;
  max_guests_children?: number;
  is_active?: boolean;
  units?: Array<{ id: string; unit_number: string; status?: string }>;
}

interface WalkInCreatedResponse {
  id: string;
  booking_code: string;
  status: string;
  payment_status: string;
  total_price: number;
  channel?: string | null;
  guest_name?: string | null;
  guest_phone?: string | null;
  guest_email?: string | null;
  access_pin?: string | null;
  check_in: string;
  check_out: string;
  room?: { title?: string } | null;
  room_unit?: { unit_number?: string } | null;
}

function formatDateInput(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatRoShortDate(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) return "—";
  const [y, m, d] = isoDate.slice(0, 10).split("-");
  const months = ["ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "noi", "dec"];
  const mi = Math.max(0, Math.min(11, Number(m) - 1));
  return `${Number(d)} ${months[mi]} ${y}`;
}

function diffNights(ci: string, co: string): number {
  if (!ci || !co) return 0;
  const a = new Date(`${ci}T12:00:00Z`).getTime();
  const b = new Date(`${co}T12:00:00Z`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0;
  return Math.round((b - a) / 86_400_000);
}

const RATE_PLANS = [
  { code: "flexible", label: "Flexibil", sub: "Standard" },
  { code: "breakfast_included", label: "Mic dejun", sub: "Inclus" },
  { code: "non_refundable", label: "Nerambursabil", sub: "Tarif redus" },
] as const;

const PAYMENT_OPTIONS = [
  {
    key: "pos_card" as const,
    status: "paid" as const,
    label: "Card POS",
    sub: "Încasat acum",
    icon: CreditCard,
  },
  {
    key: "cash" as const,
    status: "paid" as const,
    label: "Numerar",
    sub: "Încasat cash",
    icon: Banknote,
  },
  {
    key: "pay_later" as const,
    status: "unpaid" as const,
    label: "La plecare",
    sub: "De achitat",
    icon: Clock,
  },
];

export default function WalkInBookingModal({
  open,
  rooms,
  bookings,
  onClose,
  onCreated,
}: {
  open: boolean;
  rooms: Room[];
  bookings: BookingItem[];
  onClose: () => void;
  onCreated: () => Promise<void>;
}) {
  const { toast } = useToast();
  const reducedMotion = useReducedMotion();

  const activeRooms = useMemo(
    () => (rooms as RoomWithUnits[]).filter((r) => r.is_active !== false),
    [rooms],
  );

  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [channel, setChannel] = useState<"walkin" | "phone">("walkin");
  const [roomId, setRoomId] = useState("");
  const [roomUnitId, setRoomUnitId] = useState("");
  const [checkIn, setCheckIn] = useState(() => formatDateInput(0));
  const [checkOut, setCheckOut] = useState(() => formatDateInput(1));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [ratePlan, setRatePlan] = useState<string>("flexible");
  const [paymentMethod, setPaymentMethod] = useState<"pos_card" | "cash" | "pay_later">("pos_card");
  const [checkInNow, setCheckInNow] = useState(true);
  const [showCustomPrice, setShowCustomPrice] = useState(false);
  const [customPrice, setCustomPrice] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<WalkInCreatedResponse | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const effectiveRoomId = roomId || (activeRooms[0] ? String(activeRooms[0].id) : "");
  const selectedRoom = useMemo(
    () => activeRooms.find((r) => String(r.id) === effectiveRoomId) || null,
    [activeRooms, effectiveRoomId],
  );

  const nightsCount = useMemo(() => diffNights(checkIn, checkOut), [checkIn, checkOut]);

  const unitsWithStatus = useMemo(() => {
    if (!selectedRoom?.units?.length) return [];
    const overlappingUnitIds = new Set<string>();
    if (checkIn && checkOut && checkOut > checkIn) {
      for (const b of bookings) {
        if (String(b.room_id) !== String(selectedRoom.id)) continue;
        if (!b.room_unit_id) continue;
        if (!["pending", "confirmed", "checked_in"].includes(String(b.status || ""))) continue;
        const bCi = (b.check_in || "").slice(0, 10);
        const bCo = (b.check_out || "").slice(0, 10);
        if (bCi && bCo && !(bCo <= checkIn || bCi >= checkOut)) {
          overlappingUnitIds.add(String(b.room_unit_id));
        }
      }
    }
    return selectedRoom.units
      .filter((u) => u.status !== "maintenance")
      .sort((a, b) => String(a.unit_number).localeCompare(String(b.unit_number), undefined, { numeric: true }))
      .map((u) => ({
        id: String(u.id),
        unit_number: u.unit_number,
        occupied: overlappingUnitIds.has(String(u.id)),
      }));
  }, [selectedRoom, bookings, checkIn, checkOut]);

  const selectedUnitObj = useMemo(
    () => unitsWithStatus.find((u) => u.id === roomUnitId) || null,
    [unitsWithStatus, roomUnitId],
  );
  const freeUnitsCount = useMemo(
    () => unitsWithStatus.filter((u) => !u.occupied).length,
    [unitsWithStatus],
  );

  const basePricePerNight = Number(selectedRoom?.base_price ?? selectedRoom?.price ?? 0);
  const estimatedTotal = nightsCount > 0 && basePricePerNight > 0 ? nightsCount * basePricePerNight : 0;
  const parsedManual = customPrice.trim() ? Number(customPrice.replace(",", ".")) : null;
  const displayTotal =
    showCustomPrice && parsedManual !== null && Number.isFinite(parsedManual) && parsedManual > 0
      ? parsedManual
      : estimatedTotal;

  const maxAdults = Number(selectedRoom?.max_guests_adults || 4);
  const maxChildren = Number(selectedRoom?.max_guests_children ?? 3);
  const safeAdults = Math.min(Math.max(1, adults), maxAdults);
  const safeChildren = Math.min(Math.max(0, children), maxChildren);

  const activePayment = PAYMENT_OPTIONS.find((p) => p.key === paymentMethod) ?? PAYMENT_OPTIONS[0];
  const canSubmit = !submitting && guestName.trim().length >= 2 && Boolean(effectiveRoomId) && nightsCount > 0;

  const resetForm = () => {
    setGuestName("");
    setGuestPhone("");
    setGuestEmail("");
    setChannel("walkin");
    setRoomUnitId("");
    setCheckIn(formatDateInput(0));
    setCheckOut(formatDateInput(1));
    setAdults(2);
    setChildren(0);
    setRatePlan("flexible");
    setPaymentMethod("pos_card");
    setCheckInNow(true);
    setShowCustomPrice(false);
    setCustomPrice("");
    setNotes("");
    setCreated(null);
  };

  const handleClose = () => {
    setCreated(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (guestName.trim().length < 2) {
      toast("Introdu numele complet al oaspetelui.", "error");
      return;
    }
    if (!effectiveRoomId) {
      toast("Selectează o cameră disponibilă.", "error");
      return;
    }
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      toast("Data de check-out trebuie să fie după data de check-in.", "error");
      return;
    }

    const manualVal = showCustomPrice && customPrice.trim() ? Number(customPrice.replace(",", ".")) : null;
    if (manualVal !== null && (!Number.isFinite(manualVal) || manualVal <= 0)) {
      toast("Tariful manual trebuie să fie un număr pozitiv.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await post<WalkInCreatedResponse>("/bookings/admin/walk-in", {
        room_id: effectiveRoomId,
        room_unit_id: roomUnitId || null,
        check_in: `${checkIn}T15:00:00Z`,
        check_out: `${checkOut}T11:00:00Z`,
        guests_adults: safeAdults,
        guests_children: safeChildren,
        rate_plan_code: ratePlan,
        guest_name: guestName.trim(),
        guest_phone: guestPhone.trim() || null,
        guest_email: guestEmail.trim() || null,
        channel,
        payment_status: activePayment.status,
        payment_method: activePayment.key,
        check_in_now: checkInNow,
        custom_total_price: manualVal,
        notes: notes.trim() || null,
      });
      setCreated(res);
      toast(
        res.access_pin
          ? `Rezervare #${res.booking_code} activată cu PIN Smart Lock.`
          : `Rezervare recepție #${res.booking_code} confirmată.`,
        "success",
      );
      await onCreated();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = (val: string, label: string) => {
    navigator.clipboard.writeText(val);
    toast(`${label} copiat!`, "success");
  };

  const handleDownloadPdf = async () => {
    if (!created) return;
    setDownloadingPdf(true);
    try {
      await downloadBookingInvoicePdf(created.booking_code, created.booking_code);
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="walkin-backdrop"
          initial={reducedMotion ? undefined : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#06142c]/65 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
        >
          <motion.div
            key="walkin-dialog"
            initial={reducedMotion ? undefined : { opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.985 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[1040px] max-h-[92vh] overflow-hidden rounded-[28px] bg-white shadow-[0_32px_90px_-18px_rgba(8,28,59,0.55)] ring-1 ring-white/20 flex flex-col"
          >
            {created ? (
              /* ═══════════════════════ CONFIRMATION PASS ═══════════════════════ */
              <div className="overflow-y-auto">
                <div className="relative overflow-hidden bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] px-6 sm:px-8 pt-7 pb-8 text-white">
                  <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#0284c7]/25 blur-3xl" />
                  <div className="relative flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 ring-1 ring-emerald-300/35 text-emerald-300">
                        <CheckCircle2 size={26} />
                      </span>
                      <div>
                        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-sky-300">
                          Rezervare recepție confirmată
                        </span>
                        <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight leading-tight mt-0.5">
                          {created.guest_name}
                        </h2>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleClose}
                      aria-label="Închide"
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Digital PIN Display OR Future Arrival Banner */}
                  <div className="relative mt-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-7 rounded-2xl bg-white/[0.07] border border-white/15 backdrop-blur-sm p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-200/90">
                          Fișă rezervare PMS
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(created.booking_code, "Cod rezervare")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 font-mono text-[12px] font-bold text-white transition cursor-pointer"
                        >
                          #{created.booking_code}
                          <Copy size={12} />
                        </button>
                      </div>

                      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-sky-200/65">
                            Cameră
                          </span>
                          <span className="mt-0.5 block text-[14px] font-bold text-white">
                            {created.room?.title || "Cameră"}
                          </span>
                          <span className="text-[12px] text-sky-300 font-semibold">
                            {created.room_unit?.unit_number
                              ? `Unitatea ${created.room_unit.unit_number}`
                              : "Alocare automată"}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-sky-200/65">
                            Perioadă
                          </span>
                          <span className="mt-0.5 block text-[13.5px] font-bold text-white">
                            {formatRoShortDate(created.check_in)}
                          </span>
                          <span className="text-[12px] text-sky-200/75">
                            → {formatRoShortDate(created.check_out)}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-sky-200/65">
                            Total &amp; Plată
                          </span>
                          <span className="mt-0.5 block text-[15px] font-extrabold text-white tabular-nums">
                            {money(created.total_price)}
                          </span>
                          <span
                            className={`text-[11.5px] font-bold ${
                              created.payment_status === "paid" ? "text-emerald-300" : "text-sky-200"
                            }`}
                          >
                            {created.payment_status === "paid" ? "Încasat la recepție" : "Plată la plecare"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-5 rounded-2xl bg-gradient-to-br from-[#0284c7]/30 to-[#0f2950]/80 border border-sky-300/30 p-5 flex flex-col justify-between">
                      {created.access_pin ? (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-sky-200">
                              <KeyRound size={13} /> Smart Lock PIN
                            </span>
                            <span className="rounded-full bg-emerald-400/20 border border-emerald-300/35 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                              ACTIV
                            </span>
                          </div>
                          <div className="my-4 flex items-center justify-between gap-1.5">
                            {created.access_pin.split("").map((digit, i) => (
                              <span
                                key={i}
                                className="flex h-11 w-9 sm:w-10 items-center justify-center rounded-xl bg-white/15 border border-white/25 font-mono text-[22px] font-black text-white shadow-inner"
                              >
                                {digit}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] text-sky-100/75">
                              Tastează PIN + <strong>#</strong> pe clanță
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(created.access_pin || "", "PIN Smart Lock")}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[11.5px] font-extrabold text-[#081c3b] hover:bg-sky-50 transition cursor-pointer"
                            >
                              <Copy size={12} /> Copiază
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="my-auto space-y-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-sky-200">
                            <Clock size={13} /> Check-in la sosire
                          </span>
                          <p className="text-[13px] font-semibold text-white">
                            Camera este rezervată și blocată în calendar.
                          </p>
                          <p className="text-[11.5px] text-sky-100/75 leading-relaxed">
                            PIN-ul Smart Lock va fi generat la check-in, în ziua sosirii oaspetelui.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Action Strip */}
                <div className="bg-white px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-slate-600">
                    <ShieldCheck size={16} className="text-[#0284c7]" />
                    <span>Fără cont web · Gestiune exclusivă recepție</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[12.5px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/60 transition cursor-pointer"
                    >
                      <Plus size={14} /> Rezervare nouă
                    </button>
                    <button
                      type="button"
                      disabled={downloadingPdf}
                      onClick={() => void handleDownloadPdf()}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#eef6ff] border border-[#cce3f9] px-4 py-2.5 text-[12.5px] font-extrabold text-[#0f2950] hover:bg-sky-100/80 hover:border-[#0284c7] transition disabled:opacity-50 cursor-pointer"
                    >
                      <FileText size={14} className="text-[#0284c7]" />
                      {downloadingPdf ? "Se generează PDF..." : "Descarcă Factură PDF"}
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-5 py-2.5 text-[12.5px] font-extrabold text-white shadow-md hover:opacity-95 transition cursor-pointer"
                    >
                      Gata
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* ═══════════════════════ SPLIT-FOLIO EXECUTIVE DESK ═══════════════════════ */
              <div className="grid grid-cols-1 lg:grid-cols-12 min-h-0 flex-1 overflow-y-auto lg:overflow-hidden">
                {/* LEFT PANE — CLEAN FORM */}
                <div className="lg:col-span-7 xl:col-span-8 bg-white lg:overflow-y-auto px-5 sm:px-7 py-6 space-y-5">
                  {/* Top Header + Channel Segmented Pill */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef6ff] border border-[#cce3f9] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#0284c7]">
                          <ShieldCheck size={11} /> Fără cont online
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          PMS Front Desk
                        </span>
                      </div>
                      <h2 className="mt-1.5 text-[21px] sm:text-[23px] font-extrabold tracking-[-0.02em] text-[#081c3b]">
                        Rezervare directă la recepție
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="inline-flex rounded-xl bg-[#f1f6fc] p-1 border border-slate-200/70">
                        <button
                          type="button"
                          onClick={() => setChannel("walkin")}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                            channel === "walkin"
                              ? "bg-[#081c3b] text-white shadow-xs"
                              : "text-slate-600 hover:text-[#081c3b]"
                          }`}
                        >
                          <ConciergeBell size={13} /> Walk-in
                        </button>
                        <button
                          type="button"
                          onClick={() => setChannel("phone")}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                            channel === "phone"
                              ? "bg-[#081c3b] text-white shadow-xs"
                              : "text-slate-600 hover:text-[#081c3b]"
                          }`}
                        >
                          <Phone size={13} /> Telefon
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Închide"
                        className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  </div>

                  {/* SECTION 1: GUEST */}
                  <div className="space-y-2.5">
                    <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                      Oaspete titular
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="relative">
                        <UserRound size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0284c7]" />
                        <input
                          type="text"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="Nume complet *"
                          maxLength={120}
                          autoFocus
                          className="w-full rounded-xl border border-slate-200 bg-[#f8fbff] pl-10 pr-3.5 py-2.5 text-[13.5px] font-semibold text-[#081c3b] outline-none transition focus:bg-white focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/12 placeholder:font-normal placeholder:text-slate-400"
                        />
                      </div>
                      <div className="relative">
                        <Phone size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="tel"
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          placeholder="Telefon contact"
                          maxLength={32}
                          className="w-full rounded-xl border border-slate-200 bg-[#f8fbff] pl-10 pr-3.5 py-2.5 text-[13.5px] font-semibold text-[#081c3b] outline-none transition focus:bg-white focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/12 placeholder:font-normal placeholder:text-slate-400"
                        />
                      </div>
                      <div className="relative">
                        <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="email"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          placeholder="Email (opțional, PDF)"
                          maxLength={120}
                          className="w-full rounded-xl border border-slate-200 bg-[#f8fbff] pl-10 pr-3.5 py-2.5 text-[13.5px] font-semibold text-[#081c3b] outline-none transition focus:bg-white focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/12 placeholder:font-normal placeholder:text-slate-400"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: STAY & ROOM + INTERACTIVE UNIT CHIPS */}
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                        Cameră &amp; Perioadă
                      </span>
                      {unitsWithStatus.length > 0 && (
                        <span className="text-[11.5px] font-bold text-[#0284c7]">
                          {freeUnitsCount} din {unitsWithStatus.length} libere
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <div className="sm:col-span-6 relative">
                        <BedDouble size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0284c7]" />
                        <select
                          value={effectiveRoomId}
                          onChange={(e) => {
                            setRoomId(e.target.value);
                            setRoomUnitId("");
                          }}
                          className="w-full rounded-xl border border-slate-200 bg-[#f8fbff] pl-10 pr-8 py-2.5 text-[13px] font-bold text-[#081c3b] outline-none transition focus:bg-white focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/12 cursor-pointer"
                        >
                          {activeRooms.map((r) => (
                            <option key={String(r.id)} value={String(r.id)}>
                              {r.title || r.name} · {money(r.base_price ?? r.price ?? 0)}/n
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-3">
                        <input
                          type="date"
                          aria-label="Data check-in"
                          value={checkIn}
                          onChange={(e) => {
                            setCheckIn(e.target.value);
                            if (checkOut && e.target.value >= checkOut) {
                              const next = new Date(`${e.target.value}T12:00:00Z`);
                              next.setDate(next.getDate() + 1);
                              setCheckOut(next.toISOString().slice(0, 10));
                            }
                          }}
                          className="w-full rounded-xl border border-slate-200 bg-[#f8fbff] px-3 py-2.5 text-[12.5px] font-bold text-[#081c3b] outline-none transition focus:bg-white focus:border-[#0284c7]"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <input
                          type="date"
                          aria-label="Data check-out"
                          value={checkOut}
                          min={checkIn || undefined}
                          onChange={(e) => setCheckOut(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-[#f8fbff] px-3 py-2.5 text-[12.5px] font-bold text-[#081c3b] outline-none transition focus:bg-white focus:border-[#0284c7]"
                        />
                      </div>
                    </div>

                    {/* Interactive Unit Picker Chips */}
                    {unitsWithStatus.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setRoomUnitId("")}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
                            roomUnitId === ""
                              ? "bg-[#081c3b] text-white shadow-xs"
                              : "bg-slate-100 text-slate-600 hover:bg-[#eef6ff] hover:text-[#081c3b]"
                          }`}
                        >
                          <Sparkles size={11} /> Auto
                        </button>
                        {unitsWithStatus.map((u) => {
                          const selected = roomUnitId === u.id;
                          return (
                            <button
                              key={u.id}
                              type="button"
                              disabled={u.occupied}
                              onClick={() => setRoomUnitId(u.id)}
                              title={u.occupied ? `Camera ${u.unit_number} este ocupată în această perioadă` : `Alege Camera ${u.unit_number}`}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-bold transition ${
                                u.occupied
                                  ? "border-slate-200/70 bg-slate-50 text-slate-300 line-through cursor-not-allowed"
                                  : selected
                                    ? "border-[#0284c7] bg-[#eef6ff] text-[#081c3b] ring-2 ring-[#0284c7]/20 cursor-pointer"
                                    : "border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7]/60 hover:bg-[#f5faff] cursor-pointer"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  u.occupied ? "bg-slate-300" : selected ? "bg-[#0284c7]" : "bg-emerald-500"
                                }`}
                              />
                              <span>Cam. {u.unit_number}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Guests Steppers + Rate Plan Pills */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center pt-0.5">
                      <div className="sm:col-span-5 flex items-center gap-2">
                        <div className="flex-1 flex items-center justify-between rounded-xl border border-slate-200 bg-[#f8fbff] px-3 py-2">
                          <span className="text-[11.5px] font-bold text-slate-500">Adulți</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={safeAdults <= 1}
                              onClick={() => setAdults(Math.max(1, safeAdults - 1))}
                              className="flex h-6 w-6 items-center justify-center rounded-lg bg-white border border-slate-200 text-[#081c3b] hover:border-[#0284c7] disabled:opacity-35 cursor-pointer"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-4 text-center text-[13px] font-extrabold text-[#081c3b] tabular-nums">
                              {safeAdults}
                            </span>
                            <button
                              type="button"
                              disabled={safeAdults >= maxAdults}
                              onClick={() => setAdults(Math.min(maxAdults, safeAdults + 1))}
                              className="flex h-6 w-6 items-center justify-center rounded-lg bg-white border border-slate-200 text-[#081c3b] hover:border-[#0284c7] disabled:opacity-35 cursor-pointer"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>

                        <div className="flex-1 flex items-center justify-between rounded-xl border border-slate-200 bg-[#f8fbff] px-3 py-2">
                          <span className="text-[11.5px] font-bold text-slate-500">Copii</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={safeChildren <= 0}
                              onClick={() => setChildren(Math.max(0, safeChildren - 1))}
                              className="flex h-6 w-6 items-center justify-center rounded-lg bg-white border border-slate-200 text-[#081c3b] hover:border-[#0284c7] disabled:opacity-35 cursor-pointer"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-4 text-center text-[13px] font-extrabold text-[#081c3b] tabular-nums">
                              {safeChildren}
                            </span>
                            <button
                              type="button"
                              disabled={safeChildren >= maxChildren}
                              onClick={() => setChildren(Math.min(maxChildren, safeChildren + 1))}
                              className="flex h-6 w-6 items-center justify-center rounded-lg bg-white border border-slate-200 text-[#081c3b] hover:border-[#0284c7] disabled:opacity-35 cursor-pointer"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="sm:col-span-7 grid grid-cols-3 gap-1.5">
                        {RATE_PLANS.map((p) => {
                          const active = ratePlan === p.code;
                          return (
                            <button
                              key={p.code}
                              type="button"
                              onClick={() => setRatePlan(p.code)}
                              className={`rounded-xl border px-2.5 py-2 text-left transition cursor-pointer ${
                                active
                                  ? "border-[#0284c7] bg-[#eef6ff] text-[#081c3b]"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-sky-300"
                              }`}
                            >
                              <span className="block text-[11.5px] font-extrabold leading-tight">
                                {p.label}
                              </span>
                              <span className="block text-[10px] text-slate-400 mt-0.5">
                                {p.sub}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* SECTION 3: PAYMENT + CHECK-IN SWITCH */}
                  <div className="space-y-3 pt-1">
                    <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                      Încasare &amp; Acces cameră
                    </span>

                    <div className="grid grid-cols-3 gap-2">
                      {PAYMENT_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const active = paymentMethod === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setPaymentMethod(opt.key)}
                            className={`relative rounded-xl border p-3 text-left transition cursor-pointer ${
                              active
                                ? "border-[#0284c7] bg-[#eef6ff]/70 ring-2 ring-[#0284c7]/15"
                                : "border-slate-200 bg-white hover:border-sky-300"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                                  active ? "bg-[#0284c7] text-white" : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                <Icon size={14} />
                              </span>
                              {active && (
                                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0284c7] text-white">
                                  <Check size={10} strokeWidth={3} />
                                </span>
                              )}
                            </div>
                            <p className="mt-2 text-[12.5px] font-extrabold text-[#081c3b] leading-tight">
                              {opt.label}
                            </p>
                            <p className="text-[10.5px] text-slate-500 mt-0.5">{opt.sub}</p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Sleek Toggle Switch for Immediate Check-in */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={checkInNow}
                      onClick={() => setCheckInNow((v) => !v)}
                      className={`w-full flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left transition cursor-pointer ${
                        checkInNow
                          ? "border-[#0284c7]/40 bg-gradient-to-r from-[#eef6ff] to-white"
                          : "border-slate-200 bg-slate-50/70 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                            checkInNow ? "bg-[#081c3b] text-sky-300" : "bg-slate-200/80 text-slate-500"
                          }`}
                        >
                          <KeyRound size={16} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-extrabold text-[#081c3b]">
                            Check-in imediat + PIN Smart Lock
                          </p>
                          <p className="text-[11.5px] text-slate-500 truncate">
                            Marchează camera ocupată live pe Harta 3D și emite codul din 6 cifre
                          </p>
                        </div>
                      </div>
                      <span
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                          checkInNow ? "bg-[#0284c7]" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-sm transition-transform ${
                            checkInNow ? "translate-x-5.5" : "translate-x-1"
                          }`}
                        />
                      </span>
                    </button>

                    {/* Compact Notes Input */}
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      maxLength={400}
                      placeholder="Observații interne recepție (opțional — ex. parcare, pătuț, CI verificat)"
                      className="w-full rounded-xl border border-slate-200/90 bg-[#f8fbff] px-3.5 py-2 text-[12.5px] font-medium text-[#081c3b] outline-none transition focus:bg-white focus:border-[#0284c7] placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* RIGHT PANE — LIVE LUXURY HOTEL FOLIO */}
                <div className="lg:col-span-5 xl:col-span-4 relative overflow-hidden bg-gradient-to-b from-[#081c3b] via-[#0d254b] to-[#113163] text-white p-6 flex flex-col justify-between">
                  <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#0284c7]/20 blur-3xl" />
                  <div className="pointer-events-none absolute -left-16 bottom-12 h-44 w-44 rounded-full bg-[#38bdf8]/10 blur-3xl" />

                  <div className="relative space-y-5">
                    {/* Folio Top Bar */}
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300">
                          Hotel Radu · Desk
                        </span>
                        <p className="text-[14px] font-extrabold text-white mt-0.5">
                          Sumar fișă sejur
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Închide"
                        className="hidden lg:flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition cursor-pointer"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    {/* Guest + Channel Preview Card */}
                    <div className="rounded-2xl bg-white/[0.07] border border-white/12 p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="block text-[10px] uppercase tracking-wider text-sky-200/65">
                            Oaspete (fără cont web)
                          </span>
                          <p className="text-[15px] font-extrabold text-white truncate mt-0.5">
                            {guestName.trim() || "Introdu numele oaspetelui"}
                          </p>
                          {(guestPhone.trim() || guestEmail.trim()) && (
                            <p className="text-[11.5px] text-sky-200/80 truncate mt-0.5">
                              {[guestPhone.trim(), guestEmail.trim()].filter(Boolean).join(" · ")}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 rounded-full bg-[#0284c7]/30 border border-sky-300/35 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-100">
                          {channel === "walkin" ? "Walk-in" : "Telefon"}
                        </span>
                      </div>

                      <div className="h-px bg-white/10" />

                      {/* Room + Unit */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="block text-[10px] uppercase tracking-wider text-sky-200/65">
                            Cameră alocată
                          </span>
                          <p className="text-[13.5px] font-bold text-white truncate mt-0.5">
                            {selectedRoom?.title || selectedRoom?.name || "Selectează camera"}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-lg bg-white/12 px-2.5 py-1 text-[11.5px] font-extrabold text-sky-200">
                          {selectedUnitObj ? `Cam. ${selectedUnitObj.unit_number}` : "Auto"}
                        </span>
                      </div>

                      {/* Dates Timeline */}
                      <div className="rounded-xl bg-[#06152e]/60 border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <span className="block text-[9.5px] uppercase tracking-wider text-sky-200/60">
                            Check-in
                          </span>
                          <span className="text-[12px] font-bold text-white">
                            {formatRoShortDate(checkIn)}
                          </span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="rounded-full bg-[#0284c7]/30 px-2 py-0.5 text-[10px] font-extrabold text-sky-200 tabular-nums">
                            {nightsCount > 0 ? `${nightsCount} ${nightsCount === 1 ? "noapte" : "nopți"}` : "—"}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[9.5px] uppercase tracking-wider text-sky-200/60">
                            Check-out
                          </span>
                          <span className="text-[12px] font-bold text-white">
                            {formatRoShortDate(checkOut)}
                          </span>
                        </div>
                      </div>

                      {/* Guests & Status pills */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-sky-100/85">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1">
                          <CalendarDays size={11} className="text-sky-300" />
                          {safeAdults} {safeAdults === 1 ? "adult" : "adulți"}
                          {safeChildren > 0 ? `, ${safeChildren} ${safeChildren === 1 ? "copil" : "copii"}` : ""}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1">
                          {activePayment.label}
                        </span>
                        {checkInNow && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-400/20 border border-emerald-300/30 px-2 py-1 text-emerald-200 font-bold">
                            <KeyRound size={11} /> PIN activ
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Pricing Summary + Optional Manual Override */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[12px] text-sky-200/80">
                        <span>
                          {basePricePerNight > 0
                            ? `${money(basePricePerNight)} × ${Math.max(1, nightsCount)} ${nightsCount === 1 ? "noapte" : "nopți"}`
                            : "Calcul tarif PMS"}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setShowCustomPrice((v) => !v);
                            if (showCustomPrice) setCustomPrice("");
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 hover:text-white transition cursor-pointer"
                        >
                          <SlidersHorizontal size={11} />
                          {showCustomPrice ? "Folosește tarif auto" : "Tarif manual"}
                        </button>
                      </div>

                      {showCustomPrice && (
                        <input
                          type="number"
                          min={1}
                          step="0.01"
                          value={customPrice}
                          onChange={(e) => setCustomPrice(e.target.value)}
                          placeholder={`Sumă totală în RON (ex. ${estimatedTotal || 300})`}
                          className="w-full rounded-xl border border-sky-300/35 bg-white/10 px-3.5 py-2 text-[13px] font-bold text-white outline-none focus:border-sky-300 focus:bg-white/15 placeholder:text-sky-200/50"
                        />
                      )}

                      <div className="flex items-baseline justify-between pt-2 border-t border-white/12">
                        <div>
                          <span className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-sky-200/70">
                            Total de plată
                          </span>
                          <span className="text-[10.5px] text-sky-200/60">
                            TVA inclus · {activePayment.status === "paid" ? "Încasat acum" : "Plată la plecare"}
                          </span>
                        </div>
                        <span className="text-[26px] font-black tracking-tight text-white tabular-nums">
                          {displayTotal > 0 ? money(displayTotal) : "Auto"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Primary Submit CTA — Always visible in right rail */}
                  <div className="relative mt-6 space-y-2.5">
                    <button
                      type="button"
                      disabled={!canSubmit}
                      onClick={() => void handleSubmit()}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0284c7] to-[#38bdf8] px-5 py-3.5 text-[13.5px] font-extrabold text-[#06142c] shadow-[0_14px_34px_-10px_rgba(56,189,248,0.65)] hover:brightness-105 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>
                        {submitting
                          ? "Se înregistrează..."
                          : checkInNow
                            ? "Confirmă & Emite PIN"
                            : "Înregistrează rezervarea"}
                      </span>
                      <ArrowRight size={16} />
                    </button>
                    <p className="text-center text-[10.5px] text-sky-200/60">
                      Actualizează live Harta 3D, Tape Chart și disponibilitatea
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
