import { Send, CheckCircle2 } from "lucide-react";

interface GdprDsarFormProps {
  reqType: string;
  setReqType: (v: string) => void;
  bookingRef: string;
  setBookingRef: (v: string) => void;
  fullName: string;
  setFullName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  details: string;
  setDetails: (v: string) => void;
  submittedCode: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

export default function GdprDsarForm({
  reqType,
  setReqType,
  bookingRef,
  setBookingRef,
  fullName,
  setFullName,
  email,
  setEmail,
  details,
  setDetails,
  submittedCode,
  onSubmit,
}: GdprDsarFormProps) {
  return (
    <div>
      <p className="mb-3">
        Folosiți formularul de mai jos pentru a transmite o solicitare oficială către Responsabilul cu Protecția
        Datelor (DPO). Termenul legal de soluționare este de maximum 30 de zile calendaristice conform{" "}
        <strong>Art. 12 alin. (3) GDPR</strong>.
      </p>

      {submittedCode && (
        <div className="mb-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-900 flex items-start gap-2.5">
          <CheckCircle2 size={18} className="shrink-0 text-emerald-600 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <strong>Cerere înregistrată cu numărul #{submittedCode}</strong>. Confirmarea a fost preluată de
            departamentul DPO (privacy@hotelradu.ro). Veți primi răspunsul oficial pe adresa de e-mail indicată.
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} className="rounded-2xl border border-[#dce6f2] bg-[#f8fbff] p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
              Tipul dreptului exercitat <span className="text-[#0284c7]">*</span>
            </label>
            <select
              value={reqType}
              onChange={(e) => setReqType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13.5px] font-medium text-[#0f2950] outline-none focus:border-[#0284c7] focus:ring-4 focus:ring-sky-500/12"
            >
              <option value="access">Art. 15 — Dreptul de acces la datele personale</option>
              <option value="rectification">Art. 16 — Dreptul la rectificarea datelor</option>
              <option value="erasure">Art. 17 — Ștergerea datelor („Dreptul de a fi uitat”)</option>
              <option value="portability">Art. 20 — Portabilitatea datelor</option>
              <option value="objection">Art. 21 — Opoziție / Retragere consimțământ marketing</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
              Cod Rezervare #BK (opțional)
            </label>
            <input
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value.toUpperCase())}
              placeholder="ex: BK-88412"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13.5px] font-mono text-[#0f2950] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:ring-4 focus:ring-sky-500/12"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
              Nume și Prenume <span className="text-[#0284c7]">*</span>
            </label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="ex: Alexandru Ionescu"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13.5px] text-[#0f2950] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:ring-4 focus:ring-sky-500/12"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
              Adresă de E-mail <span className="text-[#0284c7]">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nume@exemplu.ro"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13.5px] text-[#0f2950] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:ring-4 focus:ring-sky-500/12"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
            Detalii suplimentare privind cererea
          </label>
          <textarea
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Descrieți pe scurt solicitarea dumneavoastră..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13.5px] text-[#0f2950] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:ring-4 focus:ring-sky-500/12 resize-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] hover:brightness-110 text-white px-5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] transition cursor-pointer shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)]"
          >
            <Send size={14} className="text-sky-200" />
            Trimite cererea oficială GDPR
          </button>
        </div>
      </form>
    </div>
  );
}
