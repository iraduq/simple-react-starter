import { useEffect, useRef } from "react";

type Props = {
  code: string;
  setCode: (value: string) => void;
  isLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onBack: () => void;
};

/** Al doilea pas la autentificare: codul din aplicație sau un cod de rezervă. */
export default function TwoFactorStep({ code, setCode, isLoading, onSubmit, onBack }: Props) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" aria-label="Autentificare în doi pași">
      <div>
        <h2 className="m-0 text-[18px] font-semibold text-[#132f57]">Autentificare în doi pași</h2>
        <p className="mt-1.5 mb-0 text-[13.5px] text-slate-500">
          Introdu codul de 6 cifre din aplicația de autentificare sau un cod de rezervă.
        </p>
      </div>
      <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#132f57]">
        Cod de autentificare
        <input
          ref={input}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={16}
          required
          className="h-12 rounded-xl border border-slate-300 px-4 text-[18px] tracking-[0.3em] font-semibold text-[#132f57] outline-none focus:border-[#2f6fd6] focus:shadow-[0_0_0_3px_rgba(47,111,214,0.15)]"
        />
      </label>
      <button
        type="submit"
        disabled={isLoading || code.trim().length < 6}
        className="h-12 rounded-xl border-0 bg-[#132f57] text-[14.5px] font-semibold text-white cursor-pointer disabled:opacity-50"
      >
        {isLoading ? "Se verifică…" : "Confirmă"}
      </button>
      <button type="button" onClick={onBack} className="border-0 bg-transparent text-[13px] text-slate-500 underline cursor-pointer">
        Înapoi la autentificare
      </button>
    </form>
  );
}
