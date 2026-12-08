import {
  AlertCircle,
  ArrowRight,
  Clock,
  KeyRound,
  RefreshCw,
} from "lucide-react";

interface CheckInFormProps {
  notes: string;
  setNotes: (notes: string) => void;
  submitting: boolean;
  checkinError: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

export default function CheckInForm({
  notes,
  setNotes,
  submitting,
  checkinError,
  onSubmit,
}: CheckInFormProps) {
  return (
    <form onSubmit={onSubmit} className="mt-7 pt-6 border-t border-slate-100">
      <div className="rounded-2xl border border-sky-200/85 bg-gradient-to-r from-sky-50/90 via-white to-sky-50/50 p-5 mb-6">
        <div className="flex items-start gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0284c7] to-[#0ea5e9] text-white shadow-[0_8px_18px_-6px_rgba(2,132,199,0.55)]">
            <Clock size={18} />
          </span>
          <div>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-bold text-[#0f2950] m-0">
              Pregătit pentru Self Check-in
            </h4>
            <p className="text-[13px] text-slate-500 mt-1 leading-relaxed m-0">
              Confirmă sosirea pentru a genera instant codul digital PIN pe care
              îl vei folosi la clanța inteligentă Smart Lock a camerei tale.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 mb-2">
            Mențiuni la sosire / Ora estimată (opțional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex: Sosire în jurul orei 16:30, doresc loc de parcare"
            className="w-full rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-[13.5px] text-[#0f2950] placeholder:text-slate-400 outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="group w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] py-3.5 px-6 text-[13px] font-bold tracking-wide text-white shadow-[0_16px_34px_-12px_rgba(2,132,199,0.55)] transition-all disabled:opacity-50 cursor-pointer border-none"
        >
          {submitting ? (
            <>
              <RefreshCw size={16} className="animate-spin text-sky-200" />
              <span>Generare Cod PIN…</span>
            </>
          ) : (
            <>
              <KeyRound size={16} className="text-sky-200" />
              <span>Finalizează check-in-ul & Generează PIN</span>
              <ArrowRight
                size={15}
                className="text-sky-200 transition-transform group-hover:translate-x-0.5"
              />
            </>
          )}
        </button>

        {checkinError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-900 flex items-start gap-2.5">
            <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
            <span>{checkinError}</span>
          </div>
        )}
      </div>
    </form>
  );
}
