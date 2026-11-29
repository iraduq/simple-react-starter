import React from "react";
import { ArrowRight, Building2, Calendar, Check, Sparkles, Users, Wifi } from "lucide-react";
import { OtaChannelLogo } from "./OtaBrandLogos";

export interface SimulatorParityRow {
  room_id: string;
  room_title: string;
  capacity: number;
  direct_price: number;
  booking_price: number;
  airbnb_price: number;
  expedia_price: number;
}

export interface SimulatedBookingInfo {
  booking_id: string;
  booking_code: string;
  channel: string;
  external_reference: string;
  room_title: string;
  unit_number: string;
  guest_name: string;
  check_in: string;
  check_out: string;
  nights: number;
  total_price: number;
  status: string;
}

interface OtaWebhookSimulatorProps {
  selectedChannel: string;
  setSelectedChannel: (ch: string) => void;
  selectedRoomId: string;
  setSelectedRoomId: (id: string) => void;
  guestName: string;
  setGuestName: (g: string) => void;
  checkIn: string;
  setCheckIn: (d: string) => void;
  checkOut: string;
  setCheckOut: (d: string) => void;
  guestsAdults: number;
  setGuestsAdults: (n: number) => void;
  simNights: number;
  simulating: boolean;
  onSimulate: () => void;
  parity: SimulatorParityRow[];
  lastSimulated: SimulatedBookingInfo | null;
  onNavigateToTapeChart?: () => void;
}

const CHANNELS = [
  {
    key: "booking.com",
    name: "Booking.com",
    sub: "OTA #1 Europa",
    markup: "+15%",
    commission: "15%",
    ringActive: "border-[#003580] ring-2 ring-[#003580]/15 bg-[#003580]/[0.03]",
    badgeActive: "bg-[#003580] text-white",
    btnBg: "bg-[#003580] hover:bg-[#00265c] shadow-[0_10px_28px_-6px_rgba(0,53,128,0.45)]",
  },
  {
    key: "airbnb",
    name: "Airbnb",
    sub: "Sejururi & Vacanțe",
    markup: "+18%",
    commission: "14%",
    ringActive: "border-[#FF385C] ring-2 ring-[#FF385C]/15 bg-[#FF385C]/[0.03]",
    badgeActive: "bg-[#FF385C] text-white",
    btnBg: "bg-[#FF385C] hover:bg-[#e02749] shadow-[0_10px_28px_-6px_rgba(255,56,92,0.45)]",
  },
  {
    key: "expedia",
    name: "Expedia",
    sub: "Global Partner",
    markup: "+18%",
    commission: "18%",
    ringActive: "border-[#0A1931] ring-2 ring-[#FFC72C]/35 bg-[#FFC72C]/[0.06]",
    badgeActive: "bg-[#0A1931] text-[#FFC72C]",
    btnBg: "bg-[#0A1931] hover:bg-[#132a4f] shadow-[0_10px_28px_-6px_rgba(10,25,49,0.4)]",
  },
] as const;

export default function OtaWebhookSimulator({
  selectedChannel,
  setSelectedChannel,
  selectedRoomId,
  setSelectedRoomId,
  guestName,
  setGuestName,
  checkIn,
  setCheckIn,
  checkOut,
  setCheckOut,
  guestsAdults,
  setGuestsAdults,
  simNights,
  simulating,
  onSimulate,
  parity,
  lastSimulated,
  onNavigateToTapeChart,
}: OtaWebhookSimulatorProps) {
  const activeMeta = CHANNELS.find((c) => c.key === selectedChannel) ?? CHANNELS[0];
  const activeRoom = parity.find((r) => String(r.room_id) === String(selectedRoomId)) ?? parity[0];
  const nightlyOtaPrice = activeRoom
    ? selectedChannel === "airbnb"
      ? activeRoom.airbnb_price
      : selectedChannel === "expedia"
        ? activeRoom.expedia_price
        : activeRoom.booking_price
    : 0;
  const estimatedTotal = Math.round(nightlyOtaPrice * Math.max(1, simNights));

  return (
    <div className="rounded-[28px] bg-white border border-slate-200/90 shadow-[0_16px_48px_-12px_rgba(15,23,42,0.08)] overflow-hidden">
      <div className="grid grid-cols-1 xl:grid-cols-12">
        {/* STÂNGA (5/12): Pipeline Vizual + Carduri Brand OTA cu Logo-uri */}
        <div className="xl:col-span-5 p-7 sm:p-8 flex flex-col justify-between border-b xl:border-b-0 xl:border-r border-slate-100 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:18px_18px]">
          <div className="bg-white/90 backdrop-blur-[2px] rounded-2xl p-1">
            {/* Pipeline Live Indicator */}
            <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-3.5 py-2 shadow-2xs mb-5">
              <OtaChannelLogo channel={selectedChannel} size={26} />
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="h-0.5 w-8 bg-gradient-to-r from-emerald-500 to-[#0d2c5c] rounded-full" />
                <Wifi size={12} className="text-emerald-600" />
                <span className="h-0.5 w-8 bg-gradient-to-r from-[#0d2c5c] to-[#c69a3f] rounded-full" />
              </div>
              <span className="rounded-lg bg-[#0d2c5c] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#e6b85c]">
                PMS Hotel Radu
              </span>
            </div>

            <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] sm:text-[26px] font-extrabold text-slate-900 tracking-tight leading-snug">
              Simulare rezervare externă
            </h3>
            <p className="mt-2 text-[13.5px] text-slate-500 leading-relaxed">
              Selectează o platformă globală pentru a trimite un webhook instant: sistemul alocă automat prima cameră liberă și actualizează live diagrama de ocupare.
            </p>

            {/* Cele 3 Carduri cu Logo Oficial Booking, Airbnb, Expedia */}
            <div className="mt-6 space-y-2.5">
              {CHANNELS.map((ch) => {
                const isSel = selectedChannel === ch.key;
                return (
                  <button
                    key={ch.key}
                    type="button"
                    onClick={() => setSelectedChannel(ch.key)}
                    className={`w-full flex items-center justify-between gap-3.5 p-3.5 rounded-2xl border transition-all cursor-pointer text-left ${
                      isSel
                        ? ch.ringActive
                        : "border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-2xs"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <OtaChannelLogo channel={ch.key} size={42} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900">
                            {ch.name}
                          </span>
                          <span className="text-[10.5px] font-semibold text-slate-400">
                            · {ch.sub}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Comision {ch.commission} · Adaos aplicat{" "}
                          <strong className="text-emerald-700">{ch.markup}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider ${
                          isSel ? ch.badgeActive : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {isSel ? "Activ" : ch.markup}
                      </span>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                          isSel
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "border-slate-200 bg-white text-transparent"
                        }`}
                      >
                        <Check size={13} strokeWidth={3} />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* DREAPTA (7/12): Configurator Parametri & Calcul Live Tarif OTA */}
        <div className="xl:col-span-7 p-7 sm:p-8 bg-white flex flex-col justify-between space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <OtaChannelLogo channel={selectedChannel} size={38} />
              <div>
                <div className="flex items-center gap-2">
                  <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-base font-extrabold text-slate-900">
                    Parametri rezervare {activeMeta.name}
                  </span>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                    Webhook Live
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Alocare automată fără suprapuneri în diagrama PMS
                </p>
              </div>
            </div>

            {estimatedTotal > 0 && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-2 text-right tabular-nums">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                  Total estimat ({Math.max(1, simNights)} {simNights === 1 ? "noapte" : "nopți"})
                </span>
                <span className="text-lg font-extrabold text-slate-900">
                  {estimatedTotal} RON{" "}
                  <span className="text-xs font-bold text-emerald-600">({activeMeta.markup})</span>
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 focus-within:bg-white focus-within:border-slate-900 transition">
              <label className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                <Building2 size={13} className="text-slate-500" />
                Cameră țintă
              </label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full bg-transparent text-slate-900 text-sm font-bold outline-none cursor-pointer"
              >
                <option value="">Alocare automată (prima cameră liberă)</option>
                {parity.map((r) => (
                  <option key={r.room_id} value={r.room_id}>
                    {r.room_title} ({r.direct_price} RON/noapte)
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 focus-within:bg-white focus-within:border-slate-900 transition">
              <label className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                <Sparkles size={13} className="text-amber-500" />
                Oaspete internațional de test
              </label>
              <select
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full bg-transparent text-slate-900 text-sm font-bold outline-none cursor-pointer"
              >
                <option value="Hans Müller (Germania)">🇩🇪 Hans Müller (Germania)</option>
                <option value="Sophie Laurent (Franța)">🇫🇷 Sophie Laurent (Franța)</option>
                <option value="John Smith (Marea Britanie)">🇬🇧 John Smith (Marea Britanie)</option>
                <option value="Matteo Rossi (Italia)">🇮🇹 Matteo Rossi (Italia)</option>
                <option value="Alexander Lindqvist (Suedia)">🇸🇪 Alexander Lindqvist (Suedia)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 focus-within:bg-white focus-within:border-slate-900 transition">
              <label className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                <Calendar size={13} className="text-slate-500" />
                Check-in
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => {
                  const val = e.target.value;
                  setCheckIn(val);
                  if (val && (!checkOut || checkOut <= val)) {
                    const next = new Date(val + "T00:00:00");
                    next.setDate(next.getDate() + 1);
                    setCheckOut(next.toISOString().slice(0, 10));
                  }
                }}
                className="w-full bg-transparent text-slate-900 text-sm font-bold outline-none tabular-nums"
              />
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 focus-within:bg-white focus-within:border-slate-900 transition">
              <label className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                <Calendar size={13} className="text-slate-500" />
                Check-out ({simNights} {simNights === 1 ? "noapte" : "nopți"})
              </label>
              <input
                type="date"
                value={checkOut}
                min={checkIn || undefined}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full bg-transparent text-slate-900 text-sm font-bold outline-none tabular-nums"
              />
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 focus-within:bg-white focus-within:border-slate-900 transition">
              <label className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                <Users size={13} className="text-slate-500" />
                Număr oaspeți
              </label>
              <select
                value={guestsAdults}
                onChange={(e) => setGuestsAdults(Number(e.target.value))}
                className="w-full bg-transparent text-slate-900 text-sm font-bold outline-none cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "adult" : "adulți"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={simulating}
            onClick={onSimulate}
            className={`w-full h-13 rounded-2xl text-white font-extrabold text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-3 transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer group ${activeMeta.btnBg}`}
          >
            <OtaChannelLogo channel={selectedChannel} size={24} />
            <span>
              {simulating
                ? "Se transmite rezervarea în PMS..."
                : `Trimite rezervare de test prin ${activeMeta.name}`}
            </span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {lastSimulated && (
        <div className="px-7 py-4 border-t border-emerald-200/80 bg-emerald-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <OtaChannelLogo channel={lastSimulated.channel} size={36} />
            <div>
              <p className="font-extrabold text-sm text-slate-900">
                Rezervare importată instant: #{lastSimulated.booking_code} · Ref. {lastSimulated.external_reference}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                {lastSimulated.guest_name} · {lastSimulated.room_title} (Camera {lastSimulated.unit_number}) · {lastSimulated.nights} nopți ·{" "}
                <strong className="text-emerald-700">{lastSimulated.total_price} RON</strong>
              </p>
            </div>
          </div>

          {onNavigateToTapeChart && (
            <button
              type="button"
              onClick={onNavigateToTapeChart}
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold hover:bg-slate-800 transition shrink-0 flex items-center gap-1.5 cursor-pointer"
            >
              <span>Vezi în Tape Chart</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
