import { useEffect, useState } from "react";
import { Check, Gauge, Pause, Play } from "lucide-react";
import HotelSceneLottie from "../HotelSceneLottie";
import { ORDER_TRACKER_SCENES } from "../sceneLottieData";

const STEP_MS = 6500;

export default function OrderTrackerDemo({ defaultSpeed = 3.5 }: { defaultSpeed?: number }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [speed, setSpeed] = useState(defaultSpeed);

  useEffect(() => {
    setSpeed(defaultSpeed);
  }, [defaultSpeed]);

  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % ORDER_TRACKER_SCENES.length), STEP_MS);
    return () => clearInterval(timer);
  }, [auto]);

  const current = ORDER_TRACKER_SCENES[active];
  const progress = (active / (ORDER_TRACKER_SCENES.length - 1)) * 100;

  return (
    <div className="rounded-[28px] border border-[#fed7aa] bg-gradient-to-br from-[#fff7ed] via-[#fffbeb] to-[#f0fdf4] p-5 sm:p-8 shadow-[0_18px_50px_rgba(234,88,12,0.08)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ea580c]">
            Urmărirea comenzii în loop non-stop
          </p>
          <h3 className="mt-1 font-['Cormorant_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#2d1b4e]">
            Comanda ta #ORD-7783
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-full border border-[#fdba74] bg-white px-3.5 py-1.5 text-xs font-bold text-[#2d1b4e] shadow-2xs">
            <Gauge size={14} className="text-[#ff5a5f]" />
            <span>speed={`{${speed}}`}</span>
            <input
              type="range"
              min={1}
              max={7}
              step={0.5}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-20 accent-[#ff5a5f] cursor-pointer"
            />
          </label>
          <button
            type="button"
            onClick={() => setAuto((v) => !v)}
            className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#ff5a5f] hover:bg-[#e11d48] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white transition cursor-pointer shadow-xs"
          >
            {auto ? <Pause size={13} /> : <Play size={13} />}
            {auto ? "Pauză pași" : "Auto pași"}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] items-center">
        <div className="rounded-2xl overflow-hidden border-2 border-white shadow-[0_12px_32px_rgba(45,27,78,0.08)] bg-white">
          <HotelSceneLottie id={current.id} speed={speed} loop />
        </div>

        <div>
          <div className="relative h-2 rounded-full bg-[#ffedd5] overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#ff5a5f] via-[#f59e0b] to-[#10b981] transition-[width] duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
          <ol className="mt-5 space-y-2.5">
            {ORDER_TRACKER_SCENES.map((s, i) => {
              const done = i < active;
              const isActive = i === active;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActive(i);
                      setAuto(false);
                    }}
                    className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition cursor-pointer ${
                      isActive
                        ? "border-[#ff5a5f] bg-white shadow-sm"
                        : "border-[#fed7aa]/70 bg-white/60 hover:bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isActive
                          ? "bg-[#ff5a5f] text-white"
                          : done
                            ? "bg-[#10b981] text-white"
                            : "bg-[#ffedd5] text-[#9a3412]"
                      }`}
                    >
                      {done ? <Check size={15} /> : s.step}
                    </span>
                    <span className={`text-sm font-bold ${isActive ? "text-[#2d1b4e]" : "text-[#64748b]"}`}>
                      {s.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
