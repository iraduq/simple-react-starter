import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, RefreshCw, ShieldCheck } from "lucide-react";

/** Codul rezervării singur nu mai ajunge: cerem numele de familie sau emailul. */
export default function CheckInIdentityForm({
  bookingCode,
  onVerify,
}: {
  bookingCode: string;
  onVerify: (identity: string) => Promise<void>;
}) {
  const [identity, setIdentity] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!identity.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await onVerify(identity.trim());
    } catch (err) {
      setError((err as Error)?.message || "Nu am putut verifica rezervarea.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-[28px] bg-white border border-slate-200/85 shadow-[0_24px_64px_-26px_rgba(19,52,102,0.22)] p-6 sm:p-8 lg:p-10">
      <div className="inline-flex items-center gap-2 mb-3">
        <ShieldCheck size={15} className="text-[#0284c7]" />
        <span className="text-[10.5px] font-bold tracking-[0.2em] uppercase text-[#0369a1]">
          Rezervarea #{bookingCode}
        </span>
      </div>
      <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] sm:text-[28px] font-extrabold tracking-[-0.025em] text-[#0f2950] leading-tight m-0">
        Confirmă că e rezervarea ta
      </h2>
      <p className="mt-2 text-[14px] text-slate-500 max-w-[560px] leading-relaxed m-0">
        Pentru siguranța camerei, introdu numele de familie sau emailul folosit la rezervare.
      </p>

      <form onSubmit={(e) => void submit(e)} className="mt-6 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={identity}
          onChange={(e) => setIdentity(e.target.value)}
          aria-label="Numele de familie sau emailul"
          placeholder="Numele de familie sau emailul"
          autoComplete="family-name"
          maxLength={120}
          required
          className="flex-1 min-w-0 rounded-xl border border-slate-200/90 bg-sky-50/40 px-4 py-3.5 text-[14px] font-bold text-[#0f2950] placeholder:font-normal placeholder:text-slate-400 outline-none transition focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
        />
        <button
          type="submit"
          disabled={busy}
          className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-6 py-3.5 text-[13px] font-bold text-white shadow-[0_14px_30px_-10px_rgba(2,132,199,0.55)] transition-all cursor-pointer border-none shrink-0 disabled:opacity-50"
        >
          <span>Deschide rezervarea</span>
          {busy ? <RefreshCw size={15} className="animate-spin text-sky-200" /> : <ArrowRight size={15} className="text-sky-200" />}
        </button>
      </form>

      {error && (
        <div role="alert" className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-900 flex items-start gap-2.5">
          <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
