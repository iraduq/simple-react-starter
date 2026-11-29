import React from "react";
import { BedDouble, CalendarRange, DoorOpen, FileDown, KeyRound, Sparkles, UserCheck } from "lucide-react";
import { Badge, GhostButton, Modal, PrimaryButton, SearchInput, statusTone } from "../ui";
import { OtaChannelLogo } from "../channel-manager/OtaBrandLogos";
import { dateFmt, money, type RoomBooking } from "../../../lib/admin";

export interface EnrichedUnitRow {
  unitId: string;
  unitNumber: string;
  unitStatus: string;
  roomId: string;
  roomTitle: string;
  bookings: RoomBooking[];
}

export function getGuestDisplay(b: RoomBooking): string {
  const full = [b.user?.first_name, b.user?.last_name].filter(Boolean).join(" ");
  return b.guest_name || full || b.user?.email || b.guest_email || "Oaspete Hotel Radu";
}

export function detectTapeChannel(b: RoomBooking): "booking.com" | "airbnb" | "expedia" | "direct" {
  const ch = String((b as any).channel || "").toLowerCase();
  const ref = String((b as any).external_reference || "").toUpperCase();
  if (ch.includes("booking") || ref.startsWith("BKG-")) return "booking.com";
  if (ch.includes("airbnb") || ref.startsWith("AIR-")) return "airbnb";
  if (ch.includes("expedia") || ref.startsWith("EXP-")) return "expedia";
  return "direct";
}

export function getRoomToneBadge(roomTitle: string) {
  const low = roomTitle.toLowerCase();
  if (low.includes("suite") || low.includes("preziden") || low.includes("royal")) return "bg-purple-50 text-purple-800 border-purple-200/90";
  if (low.includes("deluxe") || low.includes("king") || low.includes("executive")) return "bg-amber-50 text-amber-900 border-amber-200/90";
  if (low.includes("family") || low.includes("apartament")) return "bg-emerald-50 text-emerald-800 border-emerald-200/90";
  return "bg-sky-50 text-sky-900 border-sky-200/90";
}

export function TapeChartKpiHeader(props: {
  unitCount: number;
  monthLabel: string;
  activeBookingsCount: number;
  avgOccupancy: number;
  monthRevenue: number;
  distinctRooms: Array<[string, string]>;
  roomFilter: string;
  setRoomFilter: (id: string) => void;
  search: string;
  setSearch: (q: string) => void;
}) {
  const { unitCount, monthLabel, activeBookingsCount, avgOccupancy, monthRevenue, distinctRooms, roomFilter, setRoomFilter, search, setSearch } = props;

  return (
    <div className="space-y-4 mb-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-sky-200/90 bg-gradient-to-br from-sky-50/90 via-white to-blue-50/50 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-800">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500" /> Unități afișate
            </span>
            <p className="mt-2 text-2xl font-extrabold text-sky-950 tabular-nums">{unitCount} <span className="text-xs font-bold text-sky-700">camere fizice</span></p>
            <p className="text-xs font-medium text-sky-700/80 mt-0.5">Alocare automată fără suprapuneri</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(14,165,233,0.45)] shrink-0"><DoorOpen size={22} /></div>
        </div>

        <div className="rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/50 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Sejururi în {monthLabel}
            </span>
            <p className="mt-2 text-2xl font-extrabold text-emerald-950 tabular-nums">{activeBookingsCount} <span className="text-xs font-bold text-emerald-700">rezervări</span></p>
            <p className="text-xs font-medium text-emerald-700/80 mt-0.5">Direct + Booking.com & Airbnb</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(16,185,129,0.45)] shrink-0"><CalendarRange size={22} /></div>
        </div>

        <div className="rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/50 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
              <Sparkles size={11} className="text-amber-600" /> Grad mediu ocupare
            </span>
            <p className="mt-2 text-2xl font-extrabold text-amber-950 tabular-nums">{avgOccupancy}%</p>
            <p className="text-xs font-medium text-amber-700/80 mt-0.5">Calculat pe zilele lunii {monthLabel}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(245,158,11,0.45)] shrink-0"><Sparkles size={22} /></div>
        </div>

        <div className="rounded-2xl border border-indigo-200/90 bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/50 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-800">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" /> Valoare sejururi lună
            </span>
            <p className="mt-2 text-2xl font-extrabold text-indigo-950 tabular-nums">{money(monthRevenue)}</p>
            <p className="text-xs font-medium text-indigo-700/80 mt-0.5">Venit cumulat pe diagrama curentă</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(79,70,229,0.45)] shrink-0"><BedDouble size={22} /></div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRoomFilter("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer ${
              roomFilter === "all" ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:bg-blue-50/60"
            }`}
          >
            Toate tipurile de camere
          </button>
          {distinctRooms.map(([rId, rTitle]) => (
            <button
              key={rId}
              type="button"
              onClick={() => setRoomFilter(rId)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                roomFilter === rId ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : `${getRoomToneBadge(rTitle)} hover:opacity-85`
              }`}
            >
              {rTitle}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="hidden xl:flex items-center gap-2 text-[11px] font-extrabold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-indigo-800"><span className="w-2 h-2 rounded-full bg-indigo-600" /> Direct</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-[#003580]"><OtaChannelLogo channel="booking.com" size={14} /> Booking</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-1 text-[#FF385C]"><OtaChannelLogo channel="airbnb" size={14} /> Airbnb</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-amber-800"><span className="w-2 h-2 rounded-full bg-amber-500" /> În așteptare</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-emerald-800"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Check-in</span>
          </div>
          <div className="w-64">
            <SearchInput value={search} onChange={setSearch} placeholder="Caută oaspete, #BK sau cameră..." />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TapeBookingDetailsModal(props: {
  selectedBooking: { booking: RoomBooking; roomTitle: string; unitNumber: string } | null;
  onClose: () => void;
  downloadingPdf: boolean;
  onDownloadPdf: () => void;
}) {
  const { selectedBooking, onClose, downloadingPdf, onDownloadPdf } = props;
  if (!selectedBooking) return null;
  const ch = detectTapeChannel(selectedBooking.booking);

  return (
    <Modal
      open={Boolean(selectedBooking)}
      onClose={onClose}
      title={`Rezervare ${selectedBooking.booking.booking_code || `#${selectedBooking.booking.id}`}`}
      subtitle={`${selectedBooking.unitNumber} • ${selectedBooking.roomTitle}`}
      footer={
        <>
          <GhostButton onClick={onClose}>Închide</GhostButton>
          <PrimaryButton disabled={downloadingPdf} onClick={onDownloadPdf}>
            <FileDown className="w-4 h-4" />
            {downloadingPdf ? "Se generează PDF..." : "Descarcă factură PDF"}
          </PrimaryButton>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/90">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Oaspete titular</div>
          <div className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5 mt-1"><UserCheck className="w-4 h-4 text-blue-600" />{getGuestDisplay(selectedBooking.booking)}</div>
        </div>
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Status sejur</div>
          <div className="mt-1"><Badge tone={statusTone(selectedBooking.booking.status)}>{selectedBooking.booking.status}</Badge></div>
        </div>
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Perioadă Check-in → Check-out</div>
          <div className="font-bold text-xs text-slate-800 mt-1">{dateFmt(selectedBooking.booking.check_in)} → {dateFmt(selectedBooking.booking.check_out)}</div>
        </div>
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Total sejur</div>
          <div className="font-extrabold text-base text-emerald-700 mt-0.5">{money(selectedBooking.booking.total_price)}</div>
        </div>
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Cod acces Smart Lock</div>
          <div className="font-mono font-extrabold text-xs text-slate-900 bg-white px-2.5 py-1 rounded-xl border border-slate-200 flex items-center gap-1.5 mt-1 w-fit"><KeyRound className="w-3.5 h-3.5 text-amber-500" />{selectedBooking.booking.access_pin || "La check-in online"}</div>
        </div>
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Canal distribuție</div>
          <div className="flex items-center gap-2 mt-1">
            {ch !== "direct" && <OtaChannelLogo channel={ch} size={22} />}
            <span className="text-xs font-extrabold text-slate-900">{ch === "direct" ? "Direct · Hotel Radu" : ch.toUpperCase()}</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
