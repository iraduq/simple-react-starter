import { Check, Copy, KeyRound, ShieldCheck, Sparkles } from "lucide-react";
import SmartLockKeypad from "../SmartLockKeypad";

interface DigitalSmartLockCardProps {
  accessPin: string;
  unitNumber: string;
  pinCopied: boolean;
  onCopyPin: (pin: string) => void;
  showKeypadSimulator: boolean;
  onToggleSimulator: () => void;
}

export default function DigitalSmartLockCard({
  accessPin,
  unitNumber,
  pinCopied,
  onCopyPin,
  showKeypadSimulator,
  onToggleSimulator,
}: DigitalSmartLockCardProps) {
  const digits = accessPin.split("");

  return (
    <div className="mt-7 rounded-[24px] border border-sky-400/35 bg-gradient-to-br from-[#061530] via-[#0e2d62] to-[#0264a1] p-6 sm:p-8 text-white shadow-[0_26px_60px_-20px_rgba(8,28,59,0.72)] relative overflow-hidden">
      {/* Illuminated ocean-azure ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 -right-14 w-64 h-64 rounded-full bg-sky-300/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-14 w-56 h-56 rounded-full bg-cyan-400/18 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 700 220"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.15]"
      >
        <path
          d="M-30,175 C180,95 360,210 560,115 C640,78 690,115 730,98"
          stroke="#7dd3fc"
          strokeWidth="1.3"
        />
      </svg>

      <div className="relative z-10">
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/15">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-400/20 border border-sky-300/30 text-sky-200">
              <Sparkles size={14} />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-sky-200">
              Cheie Digitală Activă · Smart Lock
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/18 text-emerald-200 border border-emerald-300/35 px-3 py-1 text-[10.5px] font-bold uppercase tracking-widest">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Activ</span>
          </span>
        </div>

        {/* Illuminated PIN Digits Display */}
        <div className="mt-7 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-sky-200/80 m-0">
            Codul tău PIN de deblocare ușă
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {digits.map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                className="flex h-14 w-11 sm:h-16 sm:w-14 items-center justify-center rounded-2xl border border-white/25 bg-white/12 backdrop-blur-md font-mono text-[30px] sm:text-[36px] font-black text-white shadow-[0_10px_28px_-10px_rgba(2,8,20,0.65)]"
              >
                {ch}
              </span>
            ))}
          </div>

          <p className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] text-sky-100/85 m-0">
            <ShieldCheck size={14} className="text-sky-300 shrink-0" />
            <span>
              Tastează codul urmat de tasta{" "}
              <strong className="text-white">#</strong> pe clanța camerei{" "}
              <strong className="text-white">{unitNumber}</strong>
            </span>
          </p>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onCopyPin(accessPin)}
              className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-sky-50 px-5 py-2.5 text-[12.5px] font-bold text-[#0f2950] shadow-[0_12px_28px_-10px_rgba(2,8,20,0.55)] transition-all cursor-pointer border-none"
            >
              {pinCopied ? (
                <Check size={15} className="text-emerald-600" />
              ) : (
                <Copy size={15} className="text-[#0284c7]" />
              )}
              <span>{pinCopied ? "Cod PIN copiat!" : "Copiază Codul PIN"}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSimulator}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/12 hover:bg-white/20 backdrop-blur-md px-5 py-2.5 text-[12.5px] font-bold text-white transition-all cursor-pointer"
            >
              <KeyRound size={15} className="text-sky-200" />
              <span>
                {showKeypadSimulator
                  ? "Ascunde Simulator"
                  : "Testează Clanța Inteligentă"}
              </span>
            </button>
          </div>
        </div>

        {showKeypadSimulator && (
          <div className="mt-8 pt-7 border-t border-white/15 flex flex-col items-center animate-fadeIn">
            <p className="text-[12.5px] text-sky-200 font-semibold mb-4 text-center m-0">
              Testează codul PIN pe simulatorul digital al clanței:
            </p>
            <SmartLockKeypad
              initialUnitNumber={unitNumber || "101"}
              units={[unitNumber || "101"]}
            />
          </div>
        )}
      </div>
    </div>
  );
}
