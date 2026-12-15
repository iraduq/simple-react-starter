import { useState } from "react";
import { ArrowLeft, ArrowRight, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import OtpCodeBoxes from "./OtpCodeBoxes";

type Props = {
  code: string;
  setCode: (value: string) => void;
  isLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onBack: () => void;
};

/** Al doilea pas la autentificare: 6 casete OTP pentru codul din aplicație sau comutator pentru cod de rezervă. */
export default function TwoFactorStep({ code, setCode, isLoading, onSubmit, onBack }: Props) {
  const [useRecovery, setUseRecovery] = useState(false);

  const toggleMode = () => {
    setUseRecovery((prev) => !prev);
    setCode("");
  };

  const canSubmit = useRecovery ? code.trim().length >= 6 : code.replace(/\D/g, "").length === 6;

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-5"
      aria-label="Autentificare în doi pași"
    >
      <div className="rounded-2xl border border-sky-100 bg-gradient-to-b from-sky-50/75 to-white p-4 text-center">
        <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-200/80 bg-white text-[#0284c7] shadow-[0_8px_20px_-10px_rgba(2,132,199,0.45)]">
          {useRecovery ? <KeyRound size={20} strokeWidth={1.9} /> : <ShieldCheck size={20} strokeWidth={1.9} />}
        </div>
        <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] m-0 text-[18px] font-extrabold tracking-[-0.02em] text-[#0f2950]">
          Autentificare în doi pași
        </h2>
        <p className="mt-1 mb-0 text-[13px] leading-relaxed text-slate-500">
          {useRecovery
            ? "Introdu unul dintre codurile de rezervă salvate la activarea 2FA."
            : "Introdu codul din 6 cifre generat de aplicația ta de autentificare."}
        </p>
      </div>

      {useRecovery ? (
        <label className="flex flex-col gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-500">
          Cod de autentificare
          <input
            type="text"
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="ex: aaaaaa-bbbbbb"
            autoComplete="off"
            maxLength={32}
            required
            disabled={isLoading}
            className="h-13 rounded-2xl border border-slate-200 bg-[#f8fafc] px-4 text-center font-mono text-[16px] font-bold tracking-[0.12em] text-[#0f2950] placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 outline-none transition focus:border-[#0284c7] focus:bg-white focus:ring-4 focus:ring-sky-500/15"
          />
        </label>
      ) : (
        <OtpCodeBoxes
          label="Cod de autentificare"
          value={code}
          onChange={setCode}
          disabled={isLoading}
          autoFocus
        />
      )}

      <button
        type="submit"
        disabled={isLoading || !canSubmit}
        className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl border-0 bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] text-[14px] font-bold text-white shadow-[0_14px_28px_-12px_rgba(2,132,199,0.55)] transition-all hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Se verifică…</span>
          </>
        ) : (
          <>
            <span>Confirmă</span>
            <ArrowRight size={16} className="text-sky-200 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </button>

      <div className="flex flex-col items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={toggleMode}
          className="border-0 bg-transparent p-0 text-[12.5px] font-semibold text-[#0284c7] hover:text-[#0f2950] transition-colors cursor-pointer"
        >
          {useRecovery
            ? "Înapoi la codul din 6 cifre"
            : "Folosește un cod de rezervă"}
        </button>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-4 py-2 text-[12.5px] font-semibold text-slate-600 hover:border-sky-300 hover:bg-sky-50/50 hover:text-[#0f2950] transition cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Înapoi la autentificare</span>
        </button>
      </div>
    </form>
  );
}
