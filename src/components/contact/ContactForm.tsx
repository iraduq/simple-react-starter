import { Send, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";

interface ContactFormProps {
  form: { nume: string; email: string; telefon: string; mesaj: string };
  loading: boolean;
  status: "idle" | "sent" | "error";
  errorMessage: string;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function ContactForm({
  form,
  loading,
  status,
  errorMessage,
  onChange,
  onSubmit,
}: ContactFormProps) {
  return (
    <div className="lg:col-span-7 order-1 lg:order-2">
      <form
        onSubmit={onSubmit}
        className="relative bg-white/95 backdrop-blur-sm rounded-[28px] shadow-[0_24px_60px_-24px_rgba(19,52,102,0.18)] border border-slate-200/90 overflow-hidden"
      >
        {/* Top vibrant coastal header banner */}
        <div
          className="relative px-6 sm:px-10 pt-8 pb-7 text-white overflow-hidden"
          style={{
            background:
              "radial-gradient(240px 150px at 94% 0%, rgba(125,211,252,0.24), transparent 72%), linear-gradient(135deg, #081c3b 0%, #12386e 60%, #026cac 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-6 top-6 w-24 h-24 rounded-full border border-sky-200/20"
          />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 mb-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
              <p className="text-[10.5px] font-bold tracking-[0.22em] uppercase text-[#7dd3fc] m-0">
                Recepție · Hotel Radu
              </p>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[1.65rem] sm:text-[2rem] text-white font-extrabold tracking-[-0.03em] leading-tight mb-1.5 m-0">
              Trimite-ne un mesaj
            </h2>
            <p className="text-[14px] text-white/75 font-light leading-relaxed max-w-[520px] m-0">
              Completează formularul de mai jos și echipa noastră te va contacta
              în cel mai scurt timp.
            </p>
          </div>
        </div>

        {/* Form body */}
        <div className="p-6 sm:p-10 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
            <div>
              <label
                htmlFor="contact-nume"
                className="block text-[11px] font-bold tracking-[0.14em] uppercase text-slate-600 mb-2"
              >
                Nume complet <span className="text-[#0284c7]">*</span>
              </label>
              <input
                id="contact-nume"
                required
                name="nume"
                value={form.nume}
                onChange={onChange}
                placeholder="Ex: Andrei Popescu"
                disabled={loading}
                className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-[#f8fafc] text-[14.5px] text-[#081c3b] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-sky-500/15 transition-all duration-200 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="contact-telefon"
                className="block text-[11px] font-bold tracking-[0.14em] uppercase text-slate-600 mb-2"
              >
                Telefon
              </label>
              <input
                id="contact-telefon"
                name="telefon"
                type="tel"
                value={form.telefon}
                onChange={onChange}
                placeholder="+40 721 234 567"
                disabled={loading}
                className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-[#f8fafc] text-[14.5px] text-[#081c3b] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-sky-500/15 transition-all duration-200 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="mb-5">
            <label
              htmlFor="contact-email"
              className="block text-[11px] font-bold tracking-[0.14em] uppercase text-slate-600 mb-2"
            >
              Adresa de email <span className="text-[#0284c7]">*</span>
            </label>
            <input
              id="contact-email"
              required
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              placeholder="nume@exemplu.ro"
              disabled={loading}
              className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-[#f8fafc] text-[14.5px] text-[#081c3b] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-sky-500/15 transition-all duration-200 disabled:opacity-60"
            />
          </div>

          <div className="mb-7">
            <label
              htmlFor="contact-mesaj"
              className="block text-[11px] font-bold tracking-[0.14em] uppercase text-slate-600 mb-2"
            >
              Mesajul tău <span className="text-[#0284c7]">*</span>
            </label>
            <textarea
              id="contact-mesaj"
              required
              name="mesaj"
              value={form.mesaj}
              onChange={onChange}
              rows={5}
              disabled={loading}
              placeholder="Spune-ne perioada dorită, întrebarea sau detaliile sejurului tău..."
              className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-[#f8fafc] text-[14.5px] text-[#081c3b] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0284c7] focus:ring-2 focus:ring-sky-500/15 transition-all duration-200 resize-none disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group w-full inline-flex items-center justify-center gap-2.5 text-white border-none rounded-2xl px-7 py-4 text-[13px] font-bold tracking-[0.06em] uppercase transition-all duration-200 hover:brightness-110 active:scale-[0.99] shadow-[0_14px_30px_-10px_rgba(2,132,199,0.5)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            style={{
              background:
                "linear-gradient(135deg, #0b2247 0%, #15407d 56%, #0284c7 100%)",
            }}
          >
            <Send
              size={15}
              className="text-sky-200 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
            <span>
              {loading
                ? "Se trimite…"
                : status === "sent"
                  ? "Mesaj trimis ✓"
                  : "Trimite mesajul"}
            </span>
          </button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-slate-400 text-center m-0">
            <ShieldCheck size={14} className="text-[#0284c7] shrink-0" />
            <span>
              Datele tale sunt folosite exclusiv pentru a-ți răspunde solicitării.
            </span>
          </p>

          {status === "sent" && (
            <div className="mt-5 p-4 bg-emerald-50 border border-emerald-200/90 rounded-2xl flex items-start gap-3">
              <CheckCircle2
                size={18}
                className="text-emerald-700 shrink-0 mt-0.5"
              />
              <p className="text-[13.5px] text-emerald-800 font-medium leading-relaxed m-0">
                Mulțumim! Mesajul tău a ajuns la recepție și îți vom răspunde în
                cel mai scurt timp.
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="mt-5 p-4 bg-rose-50 border border-rose-200/90 rounded-2xl flex items-start gap-3">
              <AlertCircle
                size={18}
                className="text-rose-700 shrink-0 mt-0.5"
              />
              <p className="text-[13.5px] text-rose-800 font-medium leading-relaxed m-0">
                {errorMessage}
              </p>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
