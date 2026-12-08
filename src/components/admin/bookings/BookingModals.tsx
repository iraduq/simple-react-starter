import React, { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Badge, Modal, statusTone } from "../ui";
import { errMsg, get, patch, post, type Room } from "../../../lib/admin";
import { useToast } from "../../Toast";
import BookingEditCalendar from "./BookingEditCalendar";
import type { BookingItem, EditAvailabilityData } from "./bookingTypes";

export function BookingCancelModal({ target, onClose, onSuccess }: { target: BookingItem | null; onClose: () => void; onSuccess: () => Promise<void> }) {
  const { toast } = useToast();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await post(`/bookings/${target.id}/cancel`, { cancellation_reason: reason.trim() || "Anulat de administrator" });
      toast(target.payment_status === "paid" ? "Rezervare anulată și rambursare Stripe procesată." : "Rezervare anulată.", "success");
      setReason(""); onClose(); await onSuccess();
    } catch (e) { toast(errMsg(e), "error"); } finally { setBusy(false); }
  };

  return (
    <Modal open={!!target} title={`Anulare rezervare #${target?.booking_code || (target?.id ? String(target.id).substring(0, 8) : "")}`} onClose={onClose}>
      <div className="space-y-4">
        <label className="block">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Motiv anulare (opțional)</span>
          <textarea value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} placeholder="ex: solicitare client..." className="w-full mt-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500/60 min-h-[100px]" />
        </label>
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 cursor-pointer">Renunță</button>
          <button type="button" disabled={busy} onClick={() => void submit()} className="rounded-xl bg-rose-700 hover:bg-rose-800 px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-50 cursor-pointer">{busy ? "Se anulează..." : "Confirmă anularea"}</button>
        </div>
      </div>
    </Modal>
  );
}

export function BookingEditModal({ target, bookings, rooms, onClose, onSuccess }: { target: BookingItem | null; bookings: BookingItem[]; rooms: Room[]; onClose: () => void; onSuccess: () => Promise<void> }) {
  const { toast } = useToast();
  const [form, setForm] = useState({ check_in: "", check_out: "", guests: 1, room_id: "", room_unit_id: "" });
  const [availLoading, setAvailLoading] = useState(false);
  const [availData, setAvailData] = useState<EditAvailabilityData | null>(null);
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [calMonth, setCalMonth] = useState(() => `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`);
  const [pickPhase, setPickPhase] = useState<"start" | "end">("start");

  useEffect(() => {
    if (!target) return;
    setAvailData(null); setRefundOpen(false); setRefundReason("");
    const totalGuests = (target.guests_adults || 0) + (target.guests_children || 0) || target.guests || 1;
    const ci = (target.check_in || "").slice(0, 10);
    if (ci.length >= 7) setCalMonth(ci.slice(0, 7));
    setPickPhase("start");
    setForm({ check_in: ci, check_out: (target.check_out || "").slice(0, 10), guests: Number(totalGuests), room_id: String(target.room_id || ""), room_unit_id: String(target.room_unit_id || "") });
  }, [target]);

  useEffect(() => {
    if (!target || !form.check_in || !form.check_out || form.check_out <= form.check_in) { setAvailData(null); return; }
    let cancelled = false;
    setAvailLoading(true);
    const qs = new URLSearchParams({ check_in: `${form.check_in}T15:00:00Z`, check_out: `${form.check_out}T11:00:00Z`, guests_total: String(Math.max(1, Number(form.guests) || 1)) });
    if (form.room_id) qs.set("room_id", form.room_id);
    if (form.room_unit_id) qs.set("room_unit_id", form.room_unit_id);
    get<EditAvailabilityData>(`/bookings/${target.id}/edit-availability?${qs.toString()}`)
      .then((res) => { if (!cancelled) setAvailData(res); })
      .catch(() => { if (!cancelled) setAvailData(null); })
      .finally(() => { if (!cancelled) setAvailLoading(false); });
    return () => { cancelled = true; };
  }, [target, form]);

  const calendarDays = useMemo(() => {
    if (!target || !calMonth) return [];
    const [y, m] = calMonth.split("-").map(Number);
    if (!y || !m) return [];
    const startOffset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(y, m, 0).getDate();
    const activeForRoom = bookings.filter((b) => String(b.id) !== String(target.id) && String(b.room_id) === (form.room_id || String(target.room_id || "")) && (b.status === "pending" || b.status === "confirmed"));
    const totalUnits = Math.max(1, availData?.available_units?.length || 1);
    const cells: Array<{ dateStr: string | null; dayNum?: number; isOccupied?: boolean }> = Array.from({ length: startOffset }, () => ({ dateStr: null }));
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const isOccupied = form.room_unit_id
        ? activeForRoom.some((b) => String(b.room_unit_id || "") === form.room_unit_id && (b.check_in || "").slice(0, 10) <= dateStr && (b.check_out || "").slice(0, 10) > dateStr)
        : activeForRoom.filter((b) => (b.check_in || "").slice(0, 10) <= dateStr && (b.check_out || "").slice(0, 10) > dateStr).length >= totalUnits;
      cells.push({ dateStr, dayNum: d, isOccupied });
    }
    return cells;
  }, [target, calMonth, form.room_id, form.room_unit_id, availData, bookings]);

  const submitSave = async () => {
    if (!target || !form.check_in || !form.check_out || form.check_in >= form.check_out) return;
    setBusy(true);
    try {
      await patch(`/bookings/${target.id}`, { check_in: form.check_in, check_out: form.check_out, guests_adults: Number(form.guests), room_id: form.room_id || undefined, room_unit_id: form.room_unit_id || undefined });
      toast("Rezervare actualizată cu succes.", "success"); onClose(); await onSuccess();
    } catch (e) { toast(errMsg(e), "error"); } finally { setBusy(false); }
  };

  const submitRefund = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await post(`/bookings/${target.id}/cancel`, { cancellation_reason: refundReason.trim() || "Anulată și rambursată de administrator" });
      toast(target.payment_status === "paid" ? "Rezervare anulată și refund Stripe emis!" : "Rezervare anulată.", "success"); onClose(); await onSuccess();
    } catch (e) { toast(errMsg(e), "error"); } finally { setBusy(false); }
  };

  const inpCls =
    "w-full mt-1 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[#0f2950] outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15";
  const lblCls = "text-[10.5px] font-bold uppercase tracking-wider text-slate-500";

  return (
    <Modal
      open={!!target}
      title={`Editare rezervare #${target?.booking_code || (target?.id ? String(target.id).substring(0, 8) : "")}`}
      subtitle={`${target?.guest_name || "Oaspete"} · ${target?.room_name || "Cameră Hotel Radu"}`}
      width="max-w-5xl xl:max-w-6xl"
      onClose={onClose}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-200/80 bg-sky-50/60 p-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[14.5px] font-extrabold text-[#0f2950]">{target?.guest_name || "Oaspete"}</span>
              {target?.status && <Badge tone={statusTone(target.status)}>{target.status}</Badge>}
            </div>
            <p className="text-xs text-slate-600 mt-0.5 m-0">
              {target?.guest_email || target?.user_email || "Fără email"} · {target?.room_name || "Cameră"}
            </p>
          </div>
          <div className="text-right rounded-xl bg-white border border-sky-200/80 px-4 py-2 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0369a1] block">Total curent</span>
            <span className="text-[16px] font-extrabold text-[#0f2950] tabular-nums">{target?.total_price ?? 0} RON</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-200/85 bg-slate-50/70 p-4 sm:p-5 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block"><span className={lblCls}>Check-in</span><input type="date" value={form.check_in} onChange={(e) => setForm({ ...form, check_in: e.target.value })} className={inpCls} /></label>
                <label className="block"><span className={lblCls}>Check-out</span><input type="date" value={form.check_out} onChange={(e) => setForm({ ...form, check_out: e.target.value })} className={inpCls} /></label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className={lblCls}>Tip cameră</span>
                  <select value={form.room_id} onChange={(e) => setForm({ ...form, room_id: e.target.value, room_unit_id: "" })} className={inpCls}>
                    {(availData?.rooms || rooms.map((r) => ({ id: String(r.id), title: r.title, capacity: r.capacity || 2, free_units: -1 }))).map((r) => <option key={r.id} value={r.id}>{r.title} (max {r.capacity} pers.{r.free_units >= 0 ? ` · ${r.free_units} libere` : ""})</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className={lblCls}>Unitate fizică</span>
                  <select value={form.room_unit_id} onChange={(e) => setForm({ ...form, room_unit_id: e.target.value })} className={inpCls}>
                    <option value="">Alocare automată (prima liberă)</option>
                    {(availData?.available_units || []).map((u) => <option key={u.id} value={u.id} disabled={!u.is_free}>Camera {u.unit_number} {u.is_free ? "— Liberă" : "— Ocupată"}</option>)}
                  </select>
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 items-end">
                <label className="block"><span className={lblCls}>Număr Oaspeți</span><input type="number" min={1} value={form.guests} onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })} className={inpCls} /></label>
                {availData && (
                  <div className="rounded-xl border border-sky-200 bg-sky-50/85 px-3.5 py-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0369a1] block">
                      Preț recalculat ({availData.nights} {availData.nights === 1 ? "noapte" : "nopți"})
                    </span>
                    <span className="text-base font-extrabold text-[#0f2950] tabular-nums">{availData.new_total_price} RON</span>
                  </div>
                )}
              </div>
            </div>
            {refundOpen && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 space-y-2.5">
                <input type="text" placeholder="Motiv anulare / refund..." value={refundReason} onChange={(e) => setRefundReason(e.target.value)} className={inpCls} />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setRefundOpen(false)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold">Înapoi</button>
                  <button type="button" disabled={busy} onClick={() => void submitRefund()} className="rounded-xl bg-rose-700 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer">Confirmă anularea</button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <BookingEditCalendar
              calMonth={calMonth}
              onShiftMonth={(delta) => { const [y, m] = calMonth.split("-").map(Number); const d = new Date(y, m - 1 + delta, 1); setCalMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); }}
              calendarDays={calendarDays}
              checkIn={form.check_in}
              checkOut={form.check_out}
              onDayClick={(dateStr) => {
                if (pickPhase === "start" || !form.check_in || dateStr <= form.check_in) {
                  const next = new Date(`${dateStr}T12:00:00Z`); next.setUTCDate(next.getUTCDate() + 1);
                  setForm((p) => ({ ...p, check_in: dateStr, check_out: next.toISOString().slice(0, 10) })); setPickPhase("end");
                } else { setForm((p) => ({ ...p, check_out: dateStr })); setPickPhase("start"); }
              }}
              availLoading={availLoading}
              availData={availData}
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            {target && !["cancelled", "completed"].includes(String(target.status || "")) && !refundOpen && (
              <button type="button" onClick={() => setRefundOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-extrabold text-rose-700 cursor-pointer"><RotateCcw size={13} /> {target.payment_status === "paid" ? "Anulează și rambursează" : "Anulează rezervarea"}</button>
            )}
          </div>
          <div className="flex gap-2.5">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/50 px-5 py-2.5 text-[12.5px] font-bold text-[#0f2950] transition cursor-pointer">Renunță</button>
            <button type="button" disabled={busy || (availData !== null && !availData.can_save)} onClick={() => void submitSave()} className="rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-6 py-2.5 text-[12.5px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(2,132,199,0.55)] transition disabled:opacity-50 cursor-pointer border-none">{busy ? "Se salvează..." : "Salvează modificările"}</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
