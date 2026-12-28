import React, { useEffect, useRef, useState } from "react";
import { Building2, Calendar, Check, ChevronDown, DoorOpen, Filter, Layers, RotateCcw, Search } from "lucide-react";
import type { Room } from "../../../lib/admin";
import { DATE_PRESET_LABELS, STATUSES, STATUS_LABELS, type DatePreset } from "./bookingTypes";

interface PopoverOption {
  value: string;
  label: string;
  sub?: string;
}

function CustomFilterSelect({ label, icon, value, options, onChange }: {
  label: string;
  icon: React.ReactNode;
  value: string;
  options: PopoverOption[];
  onChange: (val: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full rounded-2xl border p-3 text-left transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
          open ? "border-blue-500/60 bg-white ring-4 ring-blue-500/10 shadow-sm" : "border-slate-200/90 bg-white hover:border-slate-300 shadow-2xs"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${open ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-700"}`}>
            {icon}
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">{label}</span>
            <span className="block text-xs font-extrabold text-slate-900 truncate mt-0.5">{current?.label || "Toate"}</span>
          </div>
        </div>
        <div className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all ${open ? "rotate-180 bg-blue-50 text-blue-600 border-blue-200" : "bg-slate-50 border-slate-200/80 text-slate-500"}`}>
          <ChevronDown size={13} />
        </div>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-2xl bg-white border border-slate-200/90 shadow-[0_24px_48px_-12px_rgba(15,23,42,0.14)] p-2 space-y-1 min-w-[220px]">
          {options.map((opt) => {
            const isSel = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition cursor-pointer border ${
                  isSel ? "bg-blue-50/75 border-blue-200/80 text-slate-900 shadow-2xs" : "bg-white border-transparent hover:bg-slate-50 text-slate-800"
                }`}
              >
                <div className="min-w-0">
                  <div className={`text-xs font-extrabold truncate ${isSel ? "text-blue-950" : "text-slate-800"}`}>{opt.label}</div>
                  {opt.sub && <div className={`text-[10.5px] ${isSel ? "text-blue-700/80" : "text-slate-400"}`}>{opt.sub}</div>}
                </div>
                {isSel && (
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <Check size={11} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function BookingsFilterBar(props: {
  segment: string;
  setSegment: (s: string) => void;
  segmentOptions: PopoverOption[];
  status: string;
  setStatus: (s: string) => void;
  roomId: string;
  setRoomId: (r: string) => void;
  unitId: string;
  setUnitId: (u: string) => void;
  datePreset: DatePreset;
  setDatePreset: (d: DatePreset) => void;
  exactDate: string;
  setExactDate: (d: string) => void;
  email: string;
  setEmail: (q: string) => void;
  rooms: Room[];
  selectedRoomUnits: Array<{ id: string; unit_number: string }>;
  totalFiltered: number;
  onReset: () => void;
}) {
  const {
    segment, setSegment, segmentOptions,
    status, setStatus, roomId, setRoomId, unitId, setUnitId,
    datePreset, setDatePreset, exactDate, setExactDate,
    email, setEmail, rooms, selectedRoomUnits, onReset,
  } = props;

  const statusOptions = STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] || s }));
  const roomOptions: PopoverOption[] = [
    { value: "all", label: "Toate tipurile de camere", sub: "Întreg portofoliul" },
    ...rooms.map((r) => ({
      value: String(r.id),
      label: (r.name as string) || (r as any).title || `Camera #${r.id}`,
      sub: r.capacity ? `Capacitate max. ${r.capacity} oaspeți` : undefined,
    })),
  ];
  const unitOptions: PopoverOption[] = [
    { value: "all", label: `Toate unitățile (${selectedRoomUnits.length})` },
    ...selectedRoomUnits.map((u) => ({ value: u.id, label: `Camera ${u.unit_number}` })),
  ];
  const dateOptions = (Object.keys(DATE_PRESET_LABELS) as DatePreset[]).map((k) => ({
    value: k,
    label: DATE_PRESET_LABELS[k],
  }));

  const hasActiveFilters =
    segment !== "all" ||
    status !== "all" ||
    roomId !== "all" ||
    unitId !== "all" ||
    datePreset !== "all" ||
    Boolean(email.trim());

  const extraFields = (roomId !== "all" ? 1 : 0) + (datePreset === "exact" ? 1 : 0);
  const gridColsClass =
    extraFields >= 2
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : extraFields === 1
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5";

  return (
    <div className="rounded-[24px] bg-white border border-slate-200/90 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.06)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-sm font-extrabold text-[#081c3b]">Filtre avansate și căutare rapidă</span>
          <span className="rounded-full bg-[#eef6ff] border border-[#cde0f3] px-2.5 py-0.5 text-[11px] font-bold text-[#0369a1] tabular-nums">{props.totalFiltered} rezultate</span>
        </div>
        {hasActiveFilters && (
          <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284c7] hover:text-[#081c3b] cursor-pointer">
            <RotateCcw size={12} />
            <span>Resetează filtrele</span>
          </button>
        )}
      </div>

      <div className={`grid ${gridColsClass} gap-3.5 items-stretch`}>
        <div>
          <CustomFilterSelect label="Categorie" icon={<Layers size={16} />} value={segment} options={segmentOptions} onChange={setSegment} />
        </div>
        <div>
          <CustomFilterSelect label="Status rezervare" icon={<Filter size={16} />} value={status} options={statusOptions} onChange={setStatus} />
        </div>
        <div>
          <CustomFilterSelect label="Cameră / Suită" icon={<Building2 size={16} />} value={roomId} options={roomOptions} onChange={(val) => { setRoomId(val); setUnitId("all"); }} />
        </div>
        {roomId !== "all" && (
          <div>
            <CustomFilterSelect label="Unitate fizică" icon={<DoorOpen size={16} />} value={unitId} options={unitOptions} onChange={setUnitId} />
          </div>
        )}
        <div>
          <CustomFilterSelect label="Perioadă sejur" icon={<Calendar size={16} />} value={datePreset} options={dateOptions} onChange={(val) => setDatePreset(val as DatePreset)} />
        </div>
        {datePreset === "exact" && (
          <div className="rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xs focus-within:border-blue-500/60 focus-within:ring-4 focus-within:ring-blue-500/10 transition flex flex-col justify-center">
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Selectează data</span>
            <input type="date" value={exactDate} onChange={(e) => setExactDate(e.target.value)} className="w-full bg-transparent text-slate-900 text-xs font-extrabold outline-none tabular-nums cursor-pointer mt-0.5" />
          </div>
        )}
        <div>
          <div className="h-full rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xs focus-within:border-blue-500/60 focus-within:ring-4 focus-within:ring-blue-500/10 transition flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0"><Search size={16} /></div>
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Căutare rapidă</span>
              <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Cod, nume, email, cameră..." className="w-full bg-transparent text-xs font-extrabold text-slate-900 outline-none placeholder:text-slate-400 placeholder:font-medium mt-0.5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
