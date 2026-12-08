import { type RefObject } from "react";
import { ArrowRight } from "lucide-react";

interface VerifyEmailFormProps {
  code: string[];
  inputRefs: RefObject<(HTMLInputElement | null)[]>;
  isLoading: boolean;
  isResending: boolean;
  resendCooldown: number;
  onCodeChange: (index: number, val: string) => void;
  onKeyDown: (index: number, e: React.KeyboardEvent) => void;
  onPaste: (e: React.ClipboardEvent) => void;
  onSubmit: (e: React.FormEvent) => void;
  onResend: () => void;
}

export default function VerifyEmailForm({
  code,
  inputRefs,
  isLoading,
  isResending,
  resendCooldown,
  onCodeChange,
  onKeyDown,
  onPaste,
  onSubmit,
  onResend,
}: VerifyEmailFormProps) {
  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <div className="flex justify-between gap-2" onPaste={onPaste}>
          {code.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                if (inputRefs.current) inputRefs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => onCodeChange(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              disabled={isLoading}
              className="w-12 h-14 text-center text-xl font-extrabold tabular-nums border border-slate-200 rounded-xl bg-[#f8fafc] text-[#081c3b] outline-none transition-all duration-200 focus:border-[#081c3b] focus:bg-white focus:ring-2 focus:ring-[#081c3b]/10 disabled:opacity-60"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={isLoading || code.some((d) => d === "")}
          className="group flex items-center justify-center gap-2.5 w-full py-4 bg-[#081c3b] text-white rounded-xl text-[13px] font-bold tracking-[0.08em] uppercase shadow-[0_14px_30px_-12px_rgba(8,28,59,0.4)] transition-all duration-200 hover:not-disabled:bg-[#143c7a] disabled:bg-slate-400 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer"
        >
          {isLoading ? "Se verifică..." : "Verifică codul"}
          {!isLoading && <ArrowRight size={17} strokeWidth={2} className="text-[#e2be70] transition-transform duration-200 group-hover:translate-x-0.5" />}
        </button>
      </form>

      <div className="text-center mt-7">
        <p className="text-[13.5px] text-slate-600 m-0">
          Nu ai primit codul?{" "}
          <button
            type="button"
            onClick={onResend}
            disabled={isResending || resendCooldown > 0}
            className="bg-transparent border-none p-0 font-inherit text-[#081c3b] font-semibold cursor-pointer hover:text-[#9c7624] transition-colors duration-200 disabled:text-slate-400 disabled:cursor-not-allowed"
          >
            {isResending
              ? "Se trimite..."
              : resendCooldown > 0
                ? `Retrimite în ${resendCooldown}s`
                : "Retrimite codul"}
          </button>
        </p>
      </div>
    </>
  );
}
