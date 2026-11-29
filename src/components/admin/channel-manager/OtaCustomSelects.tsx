import React, { useEffect, useRef, useState } from "react";
import { Building2, Check, ChevronDown, Minus, Plus, Sparkles, Users } from "lucide-react";
import type { SimulatorParityRow } from "./OtaWebhookSimulator";

export const GUEST_PRESETS = [
  { value: "Hans Müller (Germania)", name: "Hans Müller", country: "Germania", flag: "https://flagcdn.com/w40/de.png" },
  { value: "Sophie Laurent (Franța)", name: "Sophie Laurent", country: "Franța", flag: "https://flagcdn.com/w40/fr.png" },
  { value: "John Smith (Marea Britanie)", name: "John Smith", country: "Marea Britanie", flag: "https://flagcdn.com/w40/gb.png" },
  { value: "Matteo Rossi (Italia)", name: "Matteo Rossi", country: "Italia", flag: "https://flagcdn.com/w40/it.png" },
  { value: "Alexander Lindqvist (Suedia)", name: "Alexander Lindqvist", country: "Suedia", flag: "https://flagcdn.com/w40/se.png" },
] as const;

export function RoomTargetSelect({
  value,
  onChange,
  parity,
}: {
  value: string;
  onChange: (id: string) => void;
  parity: SimulatorParityRow[];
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

  const selectedRoom = parity.find((r) => String(r.room_id) === String(value));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
          open
            ? "border-slate-900 bg-white ring-4 ring-slate-900/5 shadow-sm"
            : "border-slate-200/90 bg-white hover:border-slate-300 shadow-2xs"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Building2 size={18} />
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Cameră țintă
            </span>
            <span className="block text-sm font-extrabold text-slate-900 truncate mt-0.5">
              {selectedRoom ? selectedRoom.room_title : "Alocare automată (prima liberă)"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectedRoom && (
            <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700 tabular-nums">
              {selectedRoom.direct_price} RON
            </span>
          )}
          <div className={`w-7 h-7 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-500 transition-transform ${open ? "rotate-180 bg-slate-900 text-white border-slate-900" : ""}`}>
            <ChevronDown size={14} />
          </div>
        </div>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-2xl bg-white border border-slate-200 shadow-[0_20px_48px_-12px_rgba(15,23,42,0.18)] p-1.5 max-h-64 overflow-y-auto space-y-1">
          <button
            type="button"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
              !value ? "bg-slate-900 text-white" : "hover:bg-slate-50 text-slate-800"
            }`}
          >
            <div>
              <div className="text-xs font-extrabold">Alocare automată (prima cameră liberă)</div>
              <div className={`text-[11px] ${!value ? "text-slate-300" : "text-slate-400"}`}>
                Selectează automat prima unitate disponibilă fără suprapuneri
              </div>
            </div>
            {!value && <Check size={14} className="text-emerald-400 shrink-0" />}
          </button>

          {parity.map((r) => {
            const isSel = String(r.room_id) === String(value);
            return (
              <button
                key={r.room_id}
                type="button"
                onClick={() => {
                  onChange(String(r.room_id));
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
                  isSel ? "bg-slate-900 text-white" : "hover:bg-slate-50 text-slate-800"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">{r.room_title}</div>
                  <div className={`text-[11px] ${isSel ? "text-slate-300" : "text-slate-400"}`}>
                    Capacitate max. {r.capacity} oaspeți
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums ${isSel ? "bg-white/15 text-white" : "bg-slate-100 text-slate-700"}`}>
                    {r.direct_price} RON/noapte
                  </span>
                  {isSel && <Check size={14} className="text-emerald-400" />}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function GuestPresetSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (g: string) => void;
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

  const current = GUEST_PRESETS.find((g) => g.value === value) ?? GUEST_PRESETS[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
          open
            ? "border-slate-900 bg-white ring-4 ring-slate-900/5 shadow-sm"
            : "border-slate-200/90 bg-white hover:border-slate-300 shadow-2xs"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/70 flex items-center justify-center shrink-0 overflow-hidden">
            <img src={current.flag} alt={current.country} className="w-6 h-4 object-cover rounded-[3px] shadow-2xs" />
          </div>
          <div className="min-w-0">
            <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              <Sparkles size={11} className="text-amber-500" />
              Oaspete internațional
            </span>
            <span className="block text-sm font-extrabold text-slate-900 truncate mt-0.5">
              {current.name} <span className="font-semibold text-slate-400">· {current.country}</span>
            </span>
          </div>
        </div>

        <div className={`w-7 h-7 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-500 shrink-0 transition-transform ${open ? "rotate-180 bg-slate-900 text-white border-slate-900" : ""}`}>
          <ChevronDown size={14} />
        </div>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-2xl bg-white border border-slate-200 shadow-[0_20px_48px_-12px_rgba(15,23,42,0.18)] p-1.5 space-y-1">
          {GUEST_PRESETS.map((g) => {
            const isSel = g.value === value;
            return (
              <button
                key={g.value}
                type="button"
                onClick={() => {
                  onChange(g.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
                  isSel ? "bg-slate-900 text-white" : "hover:bg-slate-50 text-slate-800"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img src={g.flag} alt={g.country} className="w-5 h-3.5 object-cover rounded-[2px] shrink-0" />
                  <span className="text-xs font-extrabold truncate">{g.name}</span>
                  <span className={`text-[11px] ${isSel ? "text-slate-300" : "text-slate-400"}`}>· {g.country}</span>
                </div>
                {isSel && <Check size={14} className="text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function GuestsStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs flex items-center justify-between gap-2">
      <div>
        <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
          <Users size={12} className="text-slate-500" />
          Număr oaspeți
        </span>
        <span className="block text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
          {value} {value === 1 ? "adult" : "adulți"}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={value <= 1}
          onClick={() => onChange(Math.max(1, value - 1))}
          className="w-8 h-8 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-700 transition cursor-pointer"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          disabled={value >= 6}
          onClick={() => onChange(Math.min(6, value + 1))}
          className="w-8 h-8 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-700 transition cursor-pointer"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
