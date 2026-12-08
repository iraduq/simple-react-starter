import { useState } from "react";
import { CalendarCheck, Check, Copy, DoorOpen, User, Wifi } from "lucide-react";
import { type CheckInInfo, fmtDate } from "../../types/checkin";
import { useToast } from "../Toast";

interface CheckInDetailsGridProps {
  info: CheckInInfo;
}

export default function CheckInDetailsGrid({ info }: CheckInDetailsGridProps) {
  const { toast } = useToast();
  const [wifiCopied, setWifiCopied] = useState(false);

  const handleCopyWifi = () => {
    navigator.clipboard.writeText("Boutique2026").catch(() => {});
    setWifiCopied(true);
    toast("Parola Wi-Fi a fost copiată!", "success");
    setTimeout(() => setWifiCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[13px]">
      {/* Oaspete Titular */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-sky-100 bg-sky-50/55 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-sky-200/75 text-[#0284c7] shadow-2xs">
          <User size={16} />
        </span>
        <div className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
            Oaspete Titular
          </span>
          <p className="mt-0.5 font-bold text-[#0f2950] text-[14.5px] truncate m-0">
            {info.guest_name || "Oaspete Hotel Radu"}
          </p>
        </div>
      </div>

      {/* Cameră & Unitate */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-sky-100 bg-sky-50/55 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-sky-200/75 text-[#0284c7] shadow-2xs">
          <DoorOpen size={16} />
        </span>
        <div className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
            Cameră alocată
          </span>
          <p className="mt-0.5 font-bold text-[#0f2950] text-[14.5px] truncate m-0">
            {info.room_name} · Cam {info.unit_number || "Alocată"}
          </p>
        </div>
      </div>

      {/* Perioadă Cazare */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-sky-100 bg-sky-50/55 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-sky-200/75 text-[#0284c7] shadow-2xs">
          <CalendarCheck size={16} />
        </span>
        <div className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
            Perioadă cazare
          </span>
          <p className="mt-0.5 font-bold text-[#0f2950] text-[13.5px] m-0">
            {fmtDate(info.check_in)} → {fmtDate(info.check_out)}
          </p>
        </div>
      </div>

      {/* Wi-Fi Oaspeți cu 1-click Copy */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-sky-50/55 p-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-sky-200/75 text-[#0284c7] shadow-2xs">
            <Wifi size={16} />
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
              Wi-Fi Oaspeți 5G
            </span>
            <p className="mt-0.5 font-bold text-[#0f2950] text-[13.5px] truncate m-0">
              HotelRadu_Guest ·{" "}
              <span className="font-mono text-[#0284c7]">Boutique2026</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopyWifi}
          title="Copiază parola Wi-Fi"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-sky-200/80 text-[#0284c7] hover:bg-[#0284c7] hover:text-white transition-colors cursor-pointer"
        >
          {wifiCopied ? <Check size={13.5} /> : <Copy size={13.5} />}
        </button>
      </div>
    </div>
  );
}
