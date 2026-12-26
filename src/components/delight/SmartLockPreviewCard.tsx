import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Lock, LockOpen, Play, RotateCcw, ShieldCheck } from "lucide-react";
import { MOTION_CONFIG } from "../../lib/motionConfig";

const DEMO_PIN = ["4", "8", "2", "9", "1", "6"] as const;
const KEYPAD_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "✓"] as const;

type LockState = "idle" | "typing" | "unlocked";

export default function SmartLockPreviewCard() {
  const reduced = useReducedMotion();
  const [entered, setEntered] = useState<string[]>([]);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [lockState, setLockState] = useState<LockState>("idle");
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const runDemo = useCallback(() => {
    clearTimers();
    setEntered([]);
    setActiveKey(null);
    setLockState("typing");

    if (reduced) {
      setEntered([...DEMO_PIN]);
      setLockState("unlocked");
      return;
    }

    DEMO_PIN.forEach((digit, idx) => {
      const pressId = window.setTimeout(() => {
        setActiveKey(digit);
        setEntered((prev) => [...prev, digit]);
      }, 220 + idx * 240);

      const releaseId = window.setTimeout(() => {
        setActiveKey(null);
      }, 360 + idx * 240);

      timersRef.current.push(pressId, releaseId);
    });

    const unlockId = window.setTimeout(() => {
      setActiveKey("✓");
      setLockState("unlocked");
    }, 220 + DEMO_PIN.length * 240 + 180);

    const clearConfirmId = window.setTimeout(() => {
      setActiveKey(null);
    }, 220 + DEMO_PIN.length * 240 + 420);

    timersRef.current.push(unlockId, clearConfirmId);
  }, [clearTimers, reduced]);

  const handleManualKey = (key: string) => {
    if (lockState === "typing") return;
    clearTimers();

    if (key === "C") {
      setEntered([]);
      setLockState("idle");
      return;
    }

    if (key === "✓") {
      if (entered.length === 6) {
        setLockState("unlocked");
      } else {
        runDemo();
      }
      return;
    }

    const base = lockState === "unlocked" ? [] : entered;
    if (base.length >= 6) return;
    const next = [...base, key];
    setEntered(next);
    setLockState(next.length === 6 ? "unlocked" : "idle");
  };

  if (!MOTION_CONFIG.smartLockPreview) return null;

  const isUnlocked = lockState === "unlocked";

  return (
    <div className="rounded-[24px] sm:rounded-[26px] border border-slate-200/85 bg-white p-5 sm:p-8 shadow-[0_14px_40px_-24px_rgba(15,41,80,0.14)] overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
        {/* Coloana stângă — explicație editorială curată */}
        <div className="md:col-span-7">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="h-px w-6 bg-[#0284c7]" />
            <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#0369a1]">
              Acces Smart Lock · Fără chei
            </span>
          </div>

          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] sm:text-[23px] font-extrabold text-[#0f2950] leading-[1.2] tracking-[-0.025em] m-0">
            Intri direct în cameră cu codul tău PIN unic
          </h3>

          <p className="mt-3 text-[13.5px] sm:text-[14.5px] leading-[1.68] text-slate-600 m-0">
            În ziua check-in-ului primești codul digital din 6 cifre direct în
            portalul tău de sejur. Valabil strict pe durata vacanței, funcționează
            non-stop — fără carduri pierdute și fără așteptare la recepție.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={runDemo}
              disabled={lockState === "typing"}
              className="inline-flex items-center gap-2 rounded-full bg-[#0f2950] px-4 py-2.5 text-[12.5px] font-bold text-white transition-all duration-200 hover:bg-[#0284c7] disabled:opacity-60 cursor-pointer border-none"
            >
              {isUnlocked ? (
                <>
                  <RotateCcw size={13.5} />
                  <span>Simulează din nou</span>
                </>
              ) : (
                <>
                  <Play size={13} className="fill-current" />
                  <span>Testează accesul PIN</span>
                </>
              )}
            </button>

            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-500">
              <ShieldCheck size={14} className="text-[#0284c7]" />
              Cod generat automat la check-in
            </span>
          </div>
        </div>

        {/* Coloana dreaptă — mini-tastatură Smart Lock interactivă */}
        <div className="md:col-span-5 flex justify-center md:justify-end">
          <div className="w-full max-w-[264px] rounded-[22px] bg-[#081c3b] p-4 sm:p-5 text-white border border-sky-200/15 shadow-[0_20px_42px_-20px_rgba(8,28,59,0.55)]">
            {/* Bara de stare + iconiță lacăt animată */}
            <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                <motion.span
                  animate={
                    isUnlocked
                      ? { backgroundColor: "rgba(16, 185, 129, 0.22)", color: "#6ee7b7" }
                      : { backgroundColor: "rgba(56, 189, 248, 0.16)", color: "#7dd3fc" }
                  }
                  transition={{ duration: 0.25 }}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-xl"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isUnlocked ? (
                      <motion.span
                        key="open"
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.7, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <LockOpen size={15} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="closed"
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.7, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Lock size={15} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.span>
                <div className="min-w-0">
                  <span className="block text-[9.5px] font-bold uppercase tracking-[0.18em] text-sky-200/65">
                    Hotel Radu Lock
                  </span>
                  <span
                    className={`block truncate text-[11.5px] font-semibold ${
                      isUnlocked ? "text-emerald-300" : "text-white/90"
                    }`}
                  >
                    {isUnlocked
                      ? "Ușă descuiată"
                      : lockState === "typing"
                        ? "Se introduce codul..."
                        : "Tastează 6 cifre"}
                  </span>
                </div>
              </div>

              <span
                className={`h-2 w-2 rounded-full shrink-0 transition-colors duration-300 ${
                  isUnlocked
                    ? "bg-emerald-400"
                    : lockState === "typing"
                      ? "bg-sky-400"
                      : "bg-white/25"
                }`}
              />
            </div>

            {/* 6 sloturi PIN */}
            <div className="mt-3.5 grid grid-cols-6 gap-1.5">
              {Array.from({ length: 6 }).map((_, idx) => {
                const digit = entered[idx];
                return (
                  <div
                    key={idx}
                    className={`flex h-9 items-center justify-center rounded-lg border font-mono text-[14px] font-bold transition-all duration-200 ${
                      isUnlocked
                        ? "border-emerald-400/45 bg-emerald-400/12 text-emerald-200"
                        : digit
                          ? "border-sky-400/55 bg-sky-400/15 text-white"
                          : "border-white/10 bg-white/[0.04] text-white/30"
                    }`}
                  >
                    {digit ?? "·"}
                  </div>
                );
              })}
            </div>

            {/* Tastatură minimalistă 3×4 */}
            <div className="mt-3.5 grid grid-cols-3 gap-1.5">
              {KEYPAD_KEYS.map((key) => {
                const isPressed = activeKey === key;
                const isConfirm = key === "✓";
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleManualKey(key)}
                    aria-label={
                      key === "C"
                        ? "Șterge codul"
                        : key === "✓"
                          ? "Confirmă codul"
                          : `Cifra ${key}`
                    }
                    className={`h-9 rounded-lg font-mono text-[13px] font-semibold transition-all duration-150 cursor-pointer border active:scale-95 ${
                      isPressed
                        ? "bg-[#0284c7] border-sky-300 text-white scale-95"
                        : isConfirm
                          ? "bg-sky-500/20 border-sky-400/35 text-sky-200 hover:bg-[#0284c7] hover:text-white"
                          : "bg-white/[0.06] border-white/10 text-white/90 hover:bg-white/[0.13]"
                    }`}
                  >
                    {isConfirm ? (
                      <Check size={14} className="mx-auto" />
                    ) : (
                      key
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
