import { useEffect, useId, useRef, useState } from "react";

interface OtpCodeBoxesProps {
  label: string;
  value: string;
  onChange: (digits: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  length?: number;
  required?: boolean;
}

/**
 * 6 casete individuale pentru codul 2FA (cu separator 3-3), susținute de un singur input
 * transparent suprapus — astfel paste, autofill mobil (one-time-code) și tastatura merg impecabil.
 */
export default function OtpCodeBoxes({
  label,
  value,
  onChange,
  disabled = false,
  autoFocus = false,
  length = 6,
  required = true,
}: OtpCodeBoxesProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const digits = value.replace(/\D/g, "").slice(0, length);
  const activeIdx = focused ? Math.min(digits.length, length - 1) : -1;

  const renderSlot = (i: number) => {
    const ch = digits[i] ?? "";
    const isActive = activeIdx === i;
    const isFilled = ch !== "";
    return (
      <div
        key={i}
        aria-hidden="true"
        className={`relative flex h-13 sm:h-14 items-center justify-center rounded-2xl border text-[21px] sm:text-[23px] font-extrabold tabular-nums transition-all duration-150 select-none ${
          isActive
            ? "border-[#0284c7] bg-white text-[#0f2950] ring-4 ring-sky-500/15 shadow-[0_10px_22px_-12px_rgba(2,132,199,0.5)]"
            : isFilled
              ? "border-sky-300/90 bg-sky-50/45 text-[#0f2950] shadow-[0_4px_12px_-8px_rgba(15,41,80,0.2)]"
              : "border-slate-200/90 bg-[#f8fafc] text-slate-400"
        } ${disabled ? "opacity-60" : ""}`}
      >
        {ch || (
          isActive ? (
            <span className="h-6 w-[2px] rounded-full bg-[#0284c7] animate-pulse" />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
          )
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-500 text-center"
      >
        {label}
      </label>

      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={length}
          required={required}
          disabled={disabled}
          value={digits}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
          className="absolute inset-0 z-10 h-full w-full cursor-text border-0 bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
        />

        <div className="grid grid-cols-[1fr_1fr_1fr_auto_1fr_1fr_1fr] items-center gap-1.5 sm:gap-2">
          {renderSlot(0)}
          {renderSlot(1)}
          {renderSlot(2)}
          <span
            aria-hidden="true"
            className="px-0.5 text-[16px] font-bold text-slate-300 select-none"
          >
            –
          </span>
          {renderSlot(3)}
          {renderSlot(4)}
          {renderSlot(5)}
        </div>
      </div>
    </div>
  );
}
