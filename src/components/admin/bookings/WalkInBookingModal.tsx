import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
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
  Images,
  KeyRound,
  Mail,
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
  get,
  money,
  post,
  type Room,
} from "../../../lib/admin";
import { useToast } from "../../Toast";
import type { BookingItem } from "./bookingTypes";
import WalkInRoomPickerStep from "./WalkInRoomPickerStep";
import WalkInRoomShowcase from "./WalkInRoomShowcase";
import {
  diffNights,
  formatDateInput,
  formatRoDayShort,
  formatRoShortDate,
  type WalkInCatalogResponse,
  type WalkInCatalogRoom,
  type WalkInCreatedResponse,
  type WalkInRatePlan,
} from "./walkInTypes";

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

const DEFAULT_RATE_PLANS: WalkInRatePlan[] = [
  { code: "flexible", name: "Flexibil", description: "Tarif standard" },
];

type StudioStep = "rooms" | "checkout" | "done";

export default function WalkInBookingModal({
  open,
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

  const [step, setStep] = useState<StudioStep>("rooms");
  const [checkIn, setCheckIn] = useState(() => formatDateInput(0));
  const [checkOut, setCheckOut] = useState(() => formatDateInput(1));
  const [adults, setAdults] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [ratePlan, setRatePlan] = useState("flexible");

  // Live backend catalog state
  const [catalog, setCatalog] = useState<WalkInCatalogResponse | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  // Selected room + guest presentation showcase
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [roomUnitId, setRoomUnitId] = useState<string>("");
  const [showcaseRoomId, setShowcaseRoomId] = useState<string | null>(null);

  // Step 2 — Guest & payment
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [channel, setChannel] = useState<"walkin" | "phone">("walkin");
  const [paymentMethod, setPaymentMethod] = useState<"pos_card" | "cash" | "pay_later">("pos_card");
  const [checkInNow, setCheckInNow] = useState(true);
  const [showCustomPrice, setShowCustomPrice] = useState(false);
  const [customPrice, setCustomPrice] = useState("");
  const [notes, setNotes] = useState("");

  // Submission & confirmation
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<WalkInCreatedResponse | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const nightsCount = useMemo(() => diffNights(checkIn, checkOut), [checkIn, checkOut]);
  const queryKey = `${checkIn}|${checkOut}|${adults}|${childrenCount}|${ratePlan}|${refreshTick}`;
  const catalogLoading = open && nightsCount > 0 && loadedKey !== queryKey;

  // Fetch real live full-period catalog from backend whenever dates/guests/plan change
  useEffect(() => {
    if (!open || nightsCount <= 0) return;
    let cancelled = false;
    const qs = new URLSearchParams({
      check_in: `${checkIn}T15:00:00Z`,
      check_out: `${checkOut}T11:00:00Z`,
      adults: String(adults),
      children: String(childrenCount),
      rate_plan_code: ratePlan,
    });
    get<WalkInCatalogResponse>(`/bookings/admin/walk-in/catalog?${qs.toString()}`)
      .then((res) => {
        if (cancelled) return;
        setCatalog(res);
        setCatalogError(null);
        setLoadedKey(queryKey);
      })
      .catch((err) => {
        if (cancelled) return;
        setCatalogError(errMsg(err));
        setLoadedKey(queryKey);
      });
    return () => {
      cancelled = true;
    };
  }, [open, checkIn, checkOut, adults, childrenCount, ratePlan, nightsCount, queryKey]);

  // Body scroll lock + Escape close (when showcase is not open)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !showcaseRoomId) onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, showcaseRoomId]);

  const catalogRooms = useMemo(() => catalog?.rooms ?? [], [catalog]);
  const ratePlans = useMemo(
    () => (catalog?.rate_plans?.length ? catalog.rate_plans : DEFAULT_RATE_PLANS),
    [catalog],
  );

  const selectedRoom: WalkInCatalogRoom | null = useMemo(
    () => catalogRooms.find((r) => r.id === selectedRoomId) ?? null,
    [catalogRooms, selectedRoomId],
  );
  const showcaseRoom: WalkInCatalogRoom | null = useMemo(
    () => (showcaseRoomId ? catalogRooms.find((r) => r.id === showcaseRoomId) ?? null : null),
    [catalogRooms, showcaseRoomId],
  );

  const selectedUnitObj = useMemo(
    () => selectedRoom?.units.find((u) => u.id === roomUnitId) ?? null,
    [selectedRoom, roomUnitId],
  );

  const activePayment = PAYMENT_OPTIONS.find((p) => p.key === paymentMethod) ?? PAYMENT_OPTIONS[0];
  const realTotalPrice = selectedRoom
    ? selectedRoom.pricing.plan_totals[ratePlan] ?? selectedRoom.pricing.total_price
    : 0;
  const parsedManual = customPrice.trim() ? Number(customPrice.replace(",", ".")) : null;
  const displayTotal =
    showCustomPrice && parsedManual !== null && Number.isFinite(parsedManual) && parsedManual > 0
      ? parsedManual
      : realTotalPrice;

  const canSubmit =
    !submitting &&
    guestName.trim().length >= 2 &&
    Boolean(selectedRoom?.available) &&
    nightsCount > 0;

  const handlePickRoom = (room: WalkInCatalogRoom, unitId?: string) => {
    setSelectedRoomId(room.id);
    setRoomUnitId(unitId ?? "");
    setStep("checkout");
  };

  const resetForNew = () => {
    setStep("rooms");
    setSelectedRoomId("");
    setRoomUnitId("");
    setGuestName("");
    setGuestPhone("");
    setGuestEmail("");
    setChannel("walkin");
    setPaymentMethod("pos_card");
    setCheckInNow(true);
    setShowCustomPrice(false);
    setCustomPrice("");
    setNotes("");
    setCreated(null);
    setRefreshTick((t) => t + 1);
  };

  const handleClose = () => {
    setShowcaseRoomId(null);
    if (step === "done") {
      resetForNew();
    }
    onClose();
  };

  const handleSubmit = async () => {
    if (!selectedRoom) {
      toast("Selectează o cameră disponibilă.", "error");
      return;
    }
    if (guestName.trim().length < 2) {
      toast("Introdu numele complet al oaspetelui.", "error");
      return;
    }
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      toast("Perioada selectată nu este validă.", "error");
      return;
    }
    const manualVal =
      showCustomPrice && customPrice.trim() ? Number(customPrice.replace(",", ".")) : null;
    if (manualVal !== null && (!Number.isFinite(manualVal) || manualVal <= 0)) {
      toast("Tariful manual trebuie să fie un număr pozitiv.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await post<WalkInCreatedResponse>("/bookings/admin/walk-in", {
        room_id: selectedRoom.id,
        room_unit_id: roomUnitId || null,
        check_in: `${checkIn}T15:00:00Z`,
        check_out: `${checkOut}T11:00:00Z`,
        guests_adults: adults,
        guests_children: childrenCount,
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
      setStep("done");
      setRefreshTick((t) => t + 1);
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
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="walkin-studio-backdrop"
            initial={reducedMotion ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#06142c]/68 backdrop-blur-md p-2.5 sm:p-5"
          >
            <motion.div
              key="walkin-studio-dialog"
              initial={reducedMotion ? undefined : { opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.985 }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[1200px] h-[92vh] max-h-[860px] overflow-hidden rounded-[28px] bg-white shadow-[0_32px_95px_-18px_rgba(8,28,59,0.58)] ring-1 ring-white/20 flex flex-col"
            >
              {/* TOP EXECUTIVE HEADER + 3-STEP PROGRESS BAR */}
              <div className="shrink-0 bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#133466] px-5 sm:px-7 py-4 text-white flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0284c7]/25 border border-sky-300/30 text-sky-300">
                    <ConciergeBell size={19} />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-sky-300">
                        Hotel Radu · Front Desk
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2 py-0.5 text-[9.5px] font-bold text-sky-100">
                        <ShieldCheck size={10} /> Fără cont web
                      </span>
                    </div>
                    <h2 className="text-[17px] sm:text-[19px] font-extrabold tracking-tight leading-tight">
                      Rezervare directă la recepție
                    </h2>
                  </div>
                </div>

                {/* Stepper Pills */}
                <div className="hidden md:flex items-center gap-1.5 rounded-2xl bg-white/[0.07] border border-white/12 p-1">
                  {[
                    { id: "rooms" as const, num: "1", label: "Camere & Tarife" },
                    { id: "checkout" as const, num: "2", label: "Oaspete & Plată" },
                    { id: "done" as const, num: "3", label: "Confirmare & PIN" },
                  ].map((s) => {
                    const active = step === s.id;
                    const completed =
                      (step === "checkout" && s.id === "rooms") ||
                      (step === "done" && s.id !== "done");
                    const clickable =
                      (s.id === "rooms" && step === "checkout") ||
                      (s.id === "checkout" && step === "rooms" && Boolean(selectedRoom));
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={!clickable}
                        onClick={() => clickable && setStep(s.id)}
                        className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-[11.5px] font-bold transition ${
                          active
                            ? "bg-white text-[#081c3b] shadow-xs"
                            : completed
                              ? "text-sky-200 hover:bg-white/10 cursor-pointer"
                              : "text-white/45 cursor-default"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full text-[10.5px] font-black ${
                            active
                              ? "bg-[#0284c7] text-white"
                              : completed
                                ? "bg-emerald-400/25 text-emerald-200"
                                : "bg-white/10 text-white/60"
                          }`}
                        >
                          {completed ? <Check size={11} strokeWidth={3} /> : s.num}
                        </span>
                        <span>{s.label}</span>
                      </button>
                    );
                  })}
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

              {/* ═══════════════════ STEP 1: VISUAL ROOM CATALOG ═══════════════════ */}
              {step === "rooms" && (
                <WalkInRoomPickerStep
                  checkIn={checkIn}
                  checkOut={checkOut}
                  nights={nightsCount}
                  adults={adults}
                  childrenCount={childrenCount}
                  ratePlan={ratePlan}
                  ratePlans={ratePlans}
                  rooms={catalogRooms}
                  loading={catalogLoading}
                  error={catalogError}
                  onChangeDates={(ci, co) => {
                    setCheckIn(ci);
                    setCheckOut(co);
                    setRoomUnitId("");
                  }}
                  onChangeAdults={(n) => setAdults(n)}
                  onChangeChildren={(n) => setChildrenCount(n)}
                  onChangeRatePlan={(code) => setRatePlan(code)}
                  onOpenShowcase={(room) => setShowcaseRoomId(room.id)}
                  onPickRoom={handlePickRoom}
                />
              )}

              {/* ═══════════════════ STEP 2: GUEST + PAYMENT SPLIT-FOLIO ═══════════════════ */}
              {step === "checkout" && selectedRoom && (
                <div className="grid grid-cols-1 lg:grid-cols-12 min-h-0 flex-1 overflow-y-auto lg:overflow-hidden">
                  {/* LEFT — GUEST FORM */}
                  <div className="lg:col-span-7 xl:col-span-8 bg-white lg:overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
                    {/* Back + Selected Room Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#cce3f9] bg-[#f5faff] p-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => setStep("rooms")}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12px] font-bold text-[#081c3b] hover:border-[#0284c7] transition shrink-0 cursor-pointer"
                        >
                          <ArrowLeft size={14} /> Schimbă camera
                        </button>
                        {selectedRoom.images[0] ? (
                          <img
                            src={selectedRoom.images[0].image_url}
                            alt={selectedRoom.title}
                            className="h-11 w-16 rounded-xl object-cover shrink-0 border border-white shadow-xs"
                          />
                        ) : (
                          <span className="flex h-11 w-16 items-center justify-center rounded-xl bg-[#081c3b] text-sky-300 shrink-0">
                            <BedDouble size={18} />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-[14px] font-extrabold text-[#081c3b] truncate">
                            {selectedRoom.title}
                          </p>
                          <p className="text-[11.5px] font-semibold text-slate-500">
                            {formatRoShortDate(checkIn)} → {formatRoShortDate(checkOut)} · {nightsCount}{" "}
                            {nightsCount === 1 ? "noapte" : "nopți"} · {adults} adulți
                            {childrenCount > 0 ? `, ${childrenCount} copii` : ""}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowcaseRoomId(selectedRoom.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200/90 px-3 py-1.5 text-[11.5px] font-bold text-[#0284c7] hover:border-[#0284c7] transition cursor-pointer"
                      >
                        <Images size={13} /> Prezintă clientului
                      </button>
                    </div>

                    {/* Channel Switch + Guest Fields */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                          1. Date oaspete titular (fără creare cont)
                        </span>
                        <div className="inline-flex rounded-xl bg-[#f1f6fc] p-0.5 border border-slate-200/70">
                          <button
                            type="button"
                            onClick={() => setChannel("walkin")}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px] font-bold transition cursor-pointer ${
                              channel === "walkin"
                                ? "bg-[#081c3b] text-white"
                                : "text-slate-600 hover:text-[#081c3b]"
                            }`}
                          >
                            <ConciergeBell size={12} /> Walk-in
                          </button>
                          <button
                            type="button"
                            onClick={() => setChannel("phone")}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px] font-bold transition cursor-pointer ${
                              channel === "phone"
                                ? "bg-[#081c3b] text-white"
                                : "text-slate-600 hover:text-[#081c3b]"
                            }`}
                          >
                            <Phone size={12} /> Telefon
                          </button>
                        </div>
                      </div>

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

                    {/* Unit Selection + Rate Plan */}
                    <div className="space-y-3">
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                        2. Alocare cameră fizică &amp; Plan tarifar
                      </span>

                      {selectedRoom.units.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setRoomUnitId("")}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                              roomUnitId === ""
                                ? "bg-[#081c3b] text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-[#eef6ff] hover:text-[#081c3b]"
                            }`}
                          >
                            <Sparkles size={11} /> Alocare automată
                          </button>
                          {selectedRoom.units.map((u) => {
                            const active = roomUnitId === u.id;
                            return (
                              <button
                                key={u.id}
                                type="button"
                                disabled={!u.is_free}
                                onClick={() => setRoomUnitId(u.id)}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-bold transition ${
                                  !u.is_free
                                    ? "border-slate-200/70 bg-slate-50 text-slate-300 line-through cursor-not-allowed"
                                    : active
                                      ? "border-[#0284c7] bg-[#eef6ff] text-[#081c3b] ring-2 ring-[#0284c7]/20 cursor-pointer"
                                      : "border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7] cursor-pointer"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    !u.is_free ? "bg-slate-300" : active ? "bg-[#0284c7]" : "bg-emerald-500"
                                  }`}
                                />
                                Cam. {u.unit_number}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {ratePlans.length > 1 && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {ratePlans.map((rp) => {
                            const val = selectedRoom.pricing.plan_totals[rp.code];
                            if (val == null) return null;
                            const perNight =
                              selectedRoom.pricing.plan_per_night?.[rp.code] ??
                              Math.round(val / 1.19 / Math.max(1, nightsCount));
                            const active = ratePlan === rp.code;
                            return (
                              <button
                                key={rp.code}
                                type="button"
                                onClick={() => setRatePlan(rp.code)}
                                className={`rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                                  active
                                    ? "border-[#0284c7] bg-[#eef6ff] text-[#081c3b] ring-2 ring-[#0284c7]/15"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-sky-300"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-[12px] font-extrabold text-[#081c3b]">
                                    {rp.name}
                                  </span>
                                  {rp.badge && (
                                    <span className="rounded bg-white border border-[#cce3f9] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#0284c7]">
                                      {rp.badge}
                                    </span>
                                  )}
                                </div>
                                <div className="mt-1 flex items-baseline justify-between gap-1 tabular-nums">
                                  <span className="text-[13px] font-black text-[#081c3b]">
                                    {money(perNight)}/n
                                  </span>
                                  <span className="text-[11px] font-bold text-[#0284c7]">
                                    {money(val)}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Payment + Check-in Switch */}
                    <div className="space-y-3">
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                        3. Încasare &amp; Acces cameră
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
                              className={`rounded-xl border p-3 text-left transition cursor-pointer ${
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
                              <p className="mt-2 text-[12.5px] font-extrabold text-[#081c3b]">
                                {opt.label}
                              </p>
                              <p className="text-[10.5px] text-slate-500">{opt.sub}</p>
                            </button>
                          );
                        })}
                      </div>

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
                              Camera devine ocupată live pe Harta 3D și primești pe loc PIN-ul din 6 cifre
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

                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        maxLength={400}
                        placeholder="Observații interne recepție (opțional — ex. parcare, pătuț copil, CI verificat)"
                        className="w-full rounded-xl border border-slate-200/90 bg-[#f8fbff] px-3.5 py-2.5 text-[12.5px] font-medium text-[#081c3b] outline-none transition focus:bg-white focus:border-[#0284c7] placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  {/* RIGHT — LIVE FOLIO WITH REAL BACKEND BREAKDOWN */}
                  <div className="lg:col-span-5 xl:col-span-4 relative overflow-y-auto bg-gradient-to-b from-[#081c3b] via-[#0d254b] to-[#113163] text-white p-6 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300">
                          Fișă sejur · Calcul real PMS
                        </span>
                        <p className="text-[15px] font-extrabold text-white mt-0.5 truncate">
                          {guestName.trim() || "Introdu numele oaspetelui"}
                        </p>
                      </div>

                      {/* Room + Timeline */}
                      <div className="rounded-2xl bg-white/[0.07] border border-white/12 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-bold text-white truncate">
                            {selectedRoom.title}
                          </span>
                          <span className="shrink-0 rounded-lg bg-white/12 px-2 py-0.5 text-[11px] font-extrabold text-sky-200">
                            {selectedUnitObj ? `Cam. ${selectedUnitObj.unit_number}` : "Auto"}
                          </span>
                        </div>

                        <div className="rounded-xl bg-[#06152e]/60 border border-white/10 px-3 py-2 flex items-center justify-between">
                          <div>
                            <span className="block text-[9.5px] uppercase text-sky-200/60">Check-in</span>
                            <span className="text-[12px] font-bold">{formatRoShortDate(checkIn)}</span>
                          </div>
                          <span className="rounded-full bg-[#0284c7]/35 px-2 py-0.5 text-[10.5px] font-extrabold text-sky-100">
                            {nightsCount} {nightsCount === 1 ? "noapte" : "nopți"}
                          </span>
                          <div className="text-right">
                            <span className="block text-[9.5px] uppercase text-sky-200/60">Check-out</span>
                            <span className="text-[12px] font-bold">{formatRoShortDate(checkOut)}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-sky-100/85">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1">
                            <CalendarDays size={11} className="text-sky-300" />
                            {adults} adulți{childrenCount > 0 ? `, ${childrenCount} copii` : ""}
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

                      {/* Real Nightly Breakdown */}
                      <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10.5px] font-bold uppercase tracking-wider text-sky-200/70">
                            Defalcare reală pe nopți
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setShowCustomPrice((v) => !v);
                              if (showCustomPrice) setCustomPrice("");
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 hover:text-white cursor-pointer"
                          >
                            <SlidersHorizontal size={11} />
                            {showCustomPrice ? "Tarif auto" : "Tarif manual"}
                          </button>
                        </div>

                        <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                          {selectedRoom.pricing.nightly_breakdown.map((nb) => (
                            <div
                              key={nb.date}
                              className="flex items-center justify-between text-[12px] text-sky-100/85 tabular-nums"
                            >
                              <span>{formatRoDayShort(nb.date)}</span>
                              <span className="font-bold">{money(nb.price_per_night)}</span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11.5px] text-sky-200/75 tabular-nums">
                          <span>Subtotal + TVA (19%)</span>
                          <span>
                            {money(selectedRoom.pricing.subtotal)} + {money(selectedRoom.pricing.taxes)}
                          </span>
                        </div>

                        {showCustomPrice && (
                          <input
                            type="number"
                            min={1}
                            step="0.01"
                            value={customPrice}
                            onChange={(e) => setCustomPrice(e.target.value)}
                            placeholder={`Sumă manuală (ex. ${realTotalPrice})`}
                            className="w-full rounded-xl border border-sky-300/35 bg-white/10 px-3 py-2 text-[13px] font-bold text-white outline-none focus:border-sky-300 placeholder:text-sky-200/50"
                          />
                        )}
                      </div>

                      <div className="flex items-baseline justify-between pt-2 border-t border-white/15">
                        <div>
                          <span className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-sky-200/70">
                            Total de plată
                          </span>
                          <span className="text-[10.5px] text-sky-200/60">
                            {activePayment.status === "paid" ? "Încasat la recepție" : "Plată la plecare"}
                          </span>
                        </div>
                        <span className="text-[26px] font-black tracking-tight text-white tabular-nums">
                          {money(displayTotal)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 space-y-2">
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

              {/* ═══════════════════ STEP 3: DIGITAL CHECK-IN PASS ═══════════════════ */}
              {step === "done" && created && (
                <div className="flex-1 overflow-y-auto p-6 sm:p-8 flex flex-col justify-between bg-[#f5f8fc]">
                  <div className="max-w-3xl mx-auto w-full space-y-5">
                    <div className="rounded-3xl bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] p-6 sm:p-7 text-white shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 ring-1 ring-emerald-300/35 text-emerald-300">
                            <CheckCircle2 size={26} />
                          </span>
                          <div>
                            <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                              Camera este ocupată în sistem
                            </span>
                            <h3 className="text-[22px] sm:text-[25px] font-extrabold leading-tight">
                              {created.guest_name}
                            </h3>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(created.booking_code, "Cod rezervare")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 hover:bg-white/20 px-3.5 py-2 font-mono text-[13px] font-bold text-white transition cursor-pointer"
                        >
                          #{created.booking_code}
                          <Copy size={13} />
                        </button>
                      </div>

                      <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-7 rounded-2xl bg-white/[0.07] border border-white/12 p-5 grid grid-cols-2 gap-4">
                          <div>
                            <span className="block text-[10px] uppercase text-sky-200/65">Cameră</span>
                            <span className="mt-0.5 block text-[14px] font-bold">
                              {created.room?.title || "Cameră"}
                            </span>
                            <span className="text-[12px] font-semibold text-sky-300">
                              {created.room_unit?.unit_number
                                ? `Unitatea ${created.room_unit.unit_number}`
                                : "Alocare automată"}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase text-sky-200/65">Perioadă</span>
                            <span className="mt-0.5 block text-[13.5px] font-bold">
                              {formatRoShortDate(created.check_in)}
                            </span>
                            <span className="text-[12px] text-sky-200/80">
                              → {formatRoShortDate(created.check_out)}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase text-sky-200/65">Total</span>
                            <span className="mt-0.5 block text-[17px] font-black tabular-nums">
                              {money(created.total_price)}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase text-sky-200/65">Status plată</span>
                            <span
                              className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                created.payment_status === "paid"
                                  ? "bg-emerald-400/20 text-emerald-200"
                                  : "bg-sky-400/20 text-sky-200"
                              }`}
                            >
                              {created.payment_status === "paid" ? "Încasat la recepție" : "Plată la plecare"}
                            </span>
                          </div>
                        </div>

                        <div className="md:col-span-5 rounded-2xl bg-gradient-to-br from-[#0284c7]/30 to-[#0f2950]/80 border border-sky-300/30 p-5 flex flex-col justify-between">
                          {created.access_pin ? (
                            <>
                              <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-200">
                                  <KeyRound size={13} /> Smart Lock PIN
                                </span>
                                <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                                  ACTIV
                                </span>
                              </div>
                              <div className="my-3.5 flex items-center justify-between gap-1.5">
                                {created.access_pin.split("").map((digit, i) => (
                                  <span
                                    key={i}
                                    className="flex h-11 w-9 items-center justify-center rounded-xl bg-white/15 border border-white/25 font-mono text-[21px] font-black text-white"
                                  >
                                    {digit}
                                  </span>
                                ))}
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] text-sky-100/75">
                                  PIN + <strong>#</strong> pe clanță
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(created.access_pin || "", "PIN Smart Lock")}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[11.5px] font-extrabold text-[#081c3b] hover:bg-sky-50 cursor-pointer"
                                >
                                  <Copy size={12} /> Copiază
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="my-auto space-y-1.5">
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase text-sky-200">
                                <Clock size={13} /> Check-in la sosire
                              </span>
                              <p className="text-[13px] font-semibold text-white">
                                Rezervarea este confirmată și camera e blocată în calendar.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white border border-slate-200/80 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-slate-600">
                        <ShieldCheck size={16} className="text-[#0284c7]" />
                        Fără cont web · Gestiune exclusivă recepție
                      </span>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={resetForNew}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[12.5px] font-bold text-[#081c3b] hover:border-[#0284c7] cursor-pointer"
                        >
                          <Plus size={14} /> Rezervare nouă
                        </button>
                        <button
                          type="button"
                          disabled={downloadingPdf}
                          onClick={() => void handleDownloadPdf()}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#eef6ff] border border-[#cce3f9] px-4 py-2.5 text-[12.5px] font-extrabold text-[#0f2950] hover:border-[#0284c7] disabled:opacity-50 cursor-pointer"
                        >
                          <FileText size={14} className="text-[#0284c7]" />
                          {downloadingPdf ? "Se generează PDF..." : "Descarcă Factură PDF"}
                        </button>
                        <button
                          type="button"
                          onClick={handleClose}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-5 py-2.5 text-[12.5px] font-extrabold text-white cursor-pointer"
                        >
                          Gata
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL-SCREEN CLIENT PRESENTATION LIGHTBOX */}
      <WalkInRoomShowcase
        room={showcaseRoom}
        checkIn={checkIn}
        checkOut={checkOut}
        nights={nightsCount}
        ratePlan={ratePlan}
        ratePlans={ratePlans}
        onSelectRatePlan={(code) => setRatePlan(code)}
        onChooseRoom={(room) => handlePickRoom(room)}
        onClose={() => setShowcaseRoomId(null)}
      />
    </>,
    document.body,
  );
}
