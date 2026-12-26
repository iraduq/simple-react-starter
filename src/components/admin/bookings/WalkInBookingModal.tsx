import { useMemo, useState } from "react";
import {
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ConciergeBell,
  Copy,
  CreditCard,
  FileText,
  KeyRound,
  Phone,
  Plus,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button, Modal } from "../ui";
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

function diffNights(ci: string, co: string): number {
  if (!ci || !co) return 0;
  const a = new Date(`${ci}T12:00:00Z`).getTime();
  const b = new Date(`${co}T12:00:00Z`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0;
  return Math.round((b - a) / 86_400_000);
}

const RATE_PLANS = [
  { code: "flexible", label: "Flexibil (standard)" },
  { code: "breakfast_included", label: "Cu mic dejun inclus" },
  { code: "non_refundable", label: "Nerambursabil" },
] as const;

const PAYMENT_OPTIONS = [
  {
    key: "pos_card" as const,
    status: "paid" as const,
    label: "Card POS (încasat)",
    sub: "Plătit acum la recepție",
  },
  {
    key: "cash" as const,
    status: "paid" as const,
    label: "Numerar (încasat)",
    sub: "Plătit cash la recepție",
  },
  {
    key: "pay_later" as const,
    status: "unpaid" as const,
    label: "Plată la plecare",
    sub: "Rămâne de achitat la check-out",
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
  const activeRooms = useMemo(
    () =>
      (rooms as RoomWithUnits[]).filter((r) => r.is_active !== false),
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
  const [customPrice, setCustomPrice] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<WalkInCreatedResponse | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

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
      .map((u) => ({
        id: String(u.id),
        unit_number: u.unit_number,
        occupied: overlappingUnitIds.has(String(u.id)),
      }));
  }, [selectedRoom, bookings, checkIn, checkOut]);

  const basePricePerNight = Number(selectedRoom?.base_price ?? selectedRoom?.price ?? 0);
  const estimatedTotal = nightsCount > 0 && basePricePerNight > 0 ? nightsCount * basePricePerNight : 0;
  const maxAdults = Number(selectedRoom?.max_guests_adults || 4);
  const maxChildren = Number(selectedRoom?.max_guests_children ?? 3);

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

    const parsedCustom = customPrice.trim() ? Number(customPrice.replace(",", ".")) : null;
    if (parsedCustom !== null && (!Number.isFinite(parsedCustom) || parsedCustom <= 0)) {
      toast("Tariful manual trebuie să fie un număr pozitiv.", "error");
      return;
    }

    const payOpt = PAYMENT_OPTIONS.find((p) => p.key === paymentMethod) ?? PAYMENT_OPTIONS[0];
    setSubmitting(true);
    try {
      const res = await post<WalkInCreatedResponse>("/bookings/admin/walk-in", {
        room_id: effectiveRoomId,
        room_unit_id: roomUnitId || null,
        check_in: `${checkIn}T15:00:00Z`,
        check_out: `${checkOut}T11:00:00Z`,
        guests_adults: Math.min(Math.max(1, adults), maxAdults),
        guests_children: Math.min(Math.max(0, children), maxChildren),
        rate_plan_code: ratePlan,
        guest_name: guestName.trim(),
        guest_phone: guestPhone.trim() || null,
        guest_email: guestEmail.trim() || null,
        channel,
        payment_status: payOpt.status,
        payment_method: payOpt.key,
        check_in_now: checkInNow,
        custom_total_price: parsedCustom,
        notes: notes.trim() || null,
      });
      setCreated(res);
      toast(
        res.access_pin
          ? `Rezervare #${res.booking_code} creată și check-in activat (PIN generat).`
          : `Rezervare recepție #${res.booking_code} înregistrată.`,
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

  const inpCls =
    "w-full mt-1 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[#0f2950] outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15 placeholder:font-normal placeholder:text-slate-400";
  const lblCls = "text-[10.5px] font-bold uppercase tracking-wider text-slate-500";

  return (
    <Modal
      open={open}
      title={created ? `Rezervare recepție confirmată` : "Rezervare directă la recepție (Walk-in)"}
      subtitle={
        created
          ? `#${created.booking_code} · Înregistrată fără cont online pentru oaspete`
          : "Ocupă imediat camera pe Harta 3D și în calendar, fără să obligi oaspetele să își creeze cont pe site."
      }
      onClose={handleClose}
      width="max-w-3xl"
    >
      {created ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-4 flex items-start gap-3">
            <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-extrabold text-[#0f2950]">
                Camera este acum blocată în sistem pentru {created.guest_name}
              </p>
              <p className="text-[12.5px] text-slate-600 mt-0.5">
                Oaspetele nu are cont pe site și nu are acces la profil, puncte de fidelizare sau portalul de oaspete — gestiunea rămâne exclusiv la recepție.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-slate-200/90 bg-[#f5f8fc] p-4 space-y-2">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                Detalii rezervare
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] text-slate-500">Cod rezervare</span>
                <button
                  type="button"
                  onClick={() => handleCopy(created.booking_code, "Cod rezervare")}
                  className="inline-flex items-center gap-1.5 font-mono text-[13px] font-extrabold text-[#0f2950] hover:text-[#0284c7] cursor-pointer"
                >
                  #{created.booking_code}
                  <Copy size={12} />
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] text-slate-500">Cameră &amp; Unitate</span>
                <span className="text-[13px] font-bold text-[#0f2950] text-right">
                  {created.room?.title || "Cameră"}{" "}
                  {created.room_unit?.unit_number ? `· Cam. ${created.room_unit.unit_number}` : ""}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] text-slate-500">Total &amp; Plată</span>
                <span className="text-[13px] font-extrabold text-[#0f2950]">
                  {money(created.total_price)} ·{" "}
                  <span className={created.payment_status === "paid" ? "text-emerald-700" : "text-amber-700"}>
                    {created.payment_status === "paid" ? "Încasat" : "La plecare"}
                  </span>
                </span>
              </div>
            </div>

            {created.access_pin ? (
              <div className="rounded-2xl border border-[#0284c7]/30 bg-gradient-to-br from-[#081c3b] to-[#133466] p-4 text-white flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-sky-300">
                    <KeyRound size={13} /> PIN Smart Lock activ
                  </span>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                    CHECKED-IN
                  </span>
                </div>
                <div className="my-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[28px] font-black tracking-[0.22em] text-white">
                    {created.access_pin}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(created.access_pin || "", "PIN Smart Lock")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-[12px] font-bold text-white transition cursor-pointer"
                  >
                    <Copy size={13} /> Copiază
                  </button>
                </div>
                <p className="text-[11px] text-sky-200/80">
                  Înmânează acest cod oaspetelui la recepție (tastare PIN urmată de # pe clanță).
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/90 bg-white p-4 flex flex-col justify-center">
                <p className="text-[13px] font-bold text-[#0f2950]">Rezervare confirmată (sosire ulterioară)</p>
                <p className="text-[12px] text-slate-500 mt-1">
                  PIN-ul Smart Lock nu a fost emis încă. Îl poți genera la sosirea oaspetelui direct din tabelul de rezervări sau la check-in.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <Button variant="ghost" onClick={resetForm}>
              <Plus size={14} /> Încă o rezervare recepție
            </Button>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="gold" disabled={downloadingPdf} onClick={() => void handleDownloadPdf()}>
                <FileText size={14} />
                {downloadingPdf ? "Se generează PDF..." : "Descarcă Voucher & Factură PDF"}
              </Button>
              <Button variant="primary" onClick={handleClose}>
                Gata, închide
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Notice banner */}
          <div className="rounded-2xl border border-[#cce3f9] bg-[#eef6ff]/70 px-4 py-3 flex items-start gap-3">
            <ShieldCheck size={18} className="text-[#0284c7] shrink-0 mt-0.5" />
            <p className="text-[12.5px] leading-relaxed text-[#0f2950]">
              <strong className="font-bold">Mod recepție fără cont:</strong> rezervarea se înregistrează pe titularul tehnic de recepție, cu numele real al oaspetelui pe factură, Harta 3D și calendar. Oaspetele <strong>nu</strong> primește cont online și nu poate accesa funcțiile rezervate clienților autentificați.
            </p>
          </div>

          {/* Sursa */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setChannel("walkin")}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px] font-bold transition cursor-pointer ${
                channel === "walkin"
                  ? "border-[#0284c7] bg-[#081c3b] text-white shadow-sm"
                  : "border-slate-200 bg-white text-[#0f2950] hover:border-sky-300"
              }`}
            >
              <ConciergeBell size={15} />
              <span>La recepție (Walk-in)</span>
            </button>
            <button
              type="button"
              onClick={() => setChannel("phone")}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px] font-bold transition cursor-pointer ${
                channel === "phone"
                  ? "border-[#0284c7] bg-[#081c3b] text-white shadow-sm"
                  : "border-slate-200 bg-white text-[#0f2950] hover:border-sky-300"
              }`}
            >
              <Phone size={15} />
              <span>Rezervare telefonică</span>
            </button>
          </div>

          {/* 1. Date oaspete */}
          <div className="rounded-2xl border border-slate-200/80 bg-[#f5f8fc]/70 p-4 space-y-3">
            <div className="flex items-center gap-2 text-[12px] font-extrabold text-[#0f2950]">
              <UserRound size={15} className="text-[#0284c7]" />
              <span>1. Date oaspete (fără creare cont)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className={lblCls}>Nume complet *</span>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="ex. Ion Popescu"
                  maxLength={120}
                  className={inpCls}
                />
              </label>
              <label className="block">
                <span className={lblCls}>Telefon contact</span>
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="ex. 0722 123 456"
                  maxLength={32}
                  className={inpCls}
                />
              </label>
              <label className="block">
                <span className={lblCls}>Email (opțional, doar pt. PDF)</span>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="opțional"
                  maxLength={120}
                  className={inpCls}
                />
              </label>
            </div>
          </div>

          {/* 2. Cameră & Perioadă */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3.5">
            <div className="flex items-center gap-2 text-[12px] font-extrabold text-[#0f2950]">
              <BedDouble size={15} className="text-[#0284c7]" />
              <span>2. Cameră, unitate fizică și perioadă</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className={lblCls}>Tip cameră *</span>
                <select
                  value={effectiveRoomId}
                  onChange={(e) => {
                    setRoomId(e.target.value);
                    setRoomUnitId("");
                  }}
                  className={inpCls}
                >
                  {activeRooms.map((r) => (
                    <option key={String(r.id)} value={String(r.id)}>
                      {r.title || r.name} · {money(r.base_price ?? r.price ?? 0)}/noapte
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className={lblCls}>Număr cameră (unitate)</span>
                <select
                  value={roomUnitId}
                  onChange={(e) => setRoomUnitId(e.target.value)}
                  className={inpCls}
                >
                  <option value="">Alocare automată (prima cameră liberă)</option>
                  {unitsWithStatus.map((u) => (
                    <option key={u.id} value={u.id} disabled={u.occupied}>
                      Camera {u.unit_number} {u.occupied ? "— OCUPATĂ" : "— Liberă"}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="block">
                <span className={lblCls}>Check-in *</span>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => {
                    setCheckIn(e.target.value);
                    if (checkOut && e.target.value >= checkOut) {
                      const next = new Date(`${e.target.value}T12:00:00Z`);
                      next.setDate(next.getDate() + 1);
                      setCheckOut(next.toISOString().slice(0, 10));
                    }
                  }}
                  className={inpCls}
                />
              </label>
              <label className="block">
                <span className={lblCls}>Check-out *</span>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn || undefined}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className={inpCls}
                />
              </label>
              <label className="block">
                <span className={lblCls}>Adulți (max {maxAdults})</span>
                <input
                  type="number"
                  min={1}
                  max={maxAdults}
                  value={adults}
                  onChange={(e) => setAdults(Math.max(1, Number(e.target.value) || 1))}
                  className={inpCls}
                />
              </label>
              <label className="block">
                <span className={lblCls}>Copii (max {maxChildren})</span>
                <input
                  type="number"
                  min={0}
                  max={maxChildren}
                  value={children}
                  onChange={(e) => setChildren(Math.max(0, Number(e.target.value) || 0))}
                  className={inpCls}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className={lblCls}>Plan tarifar</span>
                <select
                  value={ratePlan}
                  onChange={(e) => setRatePlan(e.target.value)}
                  className={inpCls}
                >
                  {RATE_PLANS.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={lblCls}>
                  Tarif manual recepție (opțional · estimat {estimatedTotal > 0 ? money(estimatedTotal) : "auto"})
                </span>
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder={estimatedTotal > 0 ? `Auto (${estimatedTotal} RON)` : "Calcul automat PMS"}
                  className={inpCls}
                />
              </label>
            </div>
          </div>

          {/* 3. Plată & Check-in imediat */}
          <div className="rounded-2xl border border-slate-200/80 bg-[#f5f8fc]/70 p-4 space-y-3.5">
            <div className="flex items-center gap-2 text-[12px] font-extrabold text-[#0f2950]">
              <CreditCard size={15} className="text-[#0284c7]" />
              <span>3. Încasare și check-in imediat</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {PAYMENT_OPTIONS.map((opt) => {
                const active = paymentMethod === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPaymentMethod(opt.key)}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      active
                        ? "border-[#0284c7] bg-white ring-2 ring-[#0284c7]/15"
                        : "border-slate-200/90 bg-white/70 hover:border-sky-300"
                    }`}
                  >
                    <p className="text-[12.5px] font-extrabold text-[#0f2950]">{opt.label}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{opt.sub}</p>
                  </button>
                );
              })}
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-white px-3.5 py-3 cursor-pointer">
              <input
                type="checkbox"
                checked={checkInNow}
                onChange={(e) => setCheckInNow(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0284c7] focus:ring-[#0284c7]"
              />
              <div>
                <p className="text-[13px] font-bold text-[#0f2950]">
                  Efectuează check-in imediat și generează PIN Smart Lock
                </p>
                <p className="text-[11.5px] text-slate-500">
                  Marchează camera ca ocupată (checked-in) pe Harta 3D și afișează pe loc codul PIN din 6 cifre pentru a-l înmâna oaspetelui.
                </p>
              </div>
            </label>

            <label className="block">
              <span className={lblCls}>Observații interne recepție (opțional)</span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={400}
                placeholder="ex. parcare inclusă, pătuț copil, CI verificat la recepție"
                className={inpCls}
              />
            </label>
          </div>

          {/* Footer actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2 text-[12.5px] font-semibold text-slate-600">
              <CalendarDays size={15} className="text-[#0284c7]" />
              <span>
                {nightsCount > 0 ? `${nightsCount} ${nightsCount === 1 ? "noapte" : "nopți"}` : "Selectează datele"}
                {customPrice.trim()
                  ? ` · Total manual: ${money(Number(customPrice.replace(",", ".")) || 0)}`
                  : estimatedTotal > 0
                    ? ` · Estimat: ${money(estimatedTotal)}`
                    : ""}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Button variant="ghost" onClick={handleClose}>
                Renunță
              </Button>
              <Button
                variant="primary"
                disabled={submitting || !guestName.trim() || !effectiveRoomId || nightsCount <= 0}
                onClick={() => void handleSubmit()}
              >
                <ConciergeBell size={14} />
                {submitting ? "Se înregistrează..." : "Înregistrează rezervarea"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
