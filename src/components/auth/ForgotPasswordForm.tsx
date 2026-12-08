import { Mail, ArrowRight } from "lucide-react";

interface ForgotPasswordFormProps {
  resetEmail: string;
  setResetEmail: (email: string) => void;
  resetMessage: string;
  isLoading: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onBackToLogin: () => void;
}

export default function ForgotPasswordForm({
  resetEmail,
  setResetEmail,
  resetMessage,
  isLoading,
  onSubmit,
  onBackToLogin,
}: ForgotPasswordFormProps) {
  return (
    <>
      <div className="text-center mb-8">
        <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[27px] sm:text-[29px] font-semibold tracking-[-0.02em] text-[#132f57] mb-2 leading-tight">
          Recuperare parolă
        </h1>
        <p className="text-slate-500 text-[14.5px] m-0">
          Introdu adresa de email și îți vom trimite un link de resetare.
        </p>
      </div>

      {resetMessage && (
        <div className="flex items-center gap-2.5 bg-sky-50 text-[#081c3b] border border-sky-200 px-4 py-3 rounded-xl text-[13.5px] font-medium mb-5">
          <span>{resetMessage}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="relative">
          <Mail
            className="absolute left-[18px] top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
            strokeWidth={1.6}
          />
          <input
            type="email"
            placeholder="Adresa de email"
            required
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            className="w-full pl-[48px] pr-[44px] py-3.5 border border-slate-200 rounded-xl font-sans text-[14.5px] text-[#081c3b] placeholder:text-slate-400 bg-[#f8fafc] outline-none transition-all duration-200 focus:border-[#081c3b] focus:bg-white focus:ring-2 focus:ring-[#081c3b]/10"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="group flex items-center justify-center gap-2.5 w-full py-3.5 bg-[#133466] text-white rounded-xl text-[13px] font-semibold tracking-[0.08em] uppercase shadow-[0_12px_28px_-12px_rgba(19,52,102,0.45)] transition-all duration-200 hover:not-disabled:bg-[#1b4685] disabled:bg-slate-400 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer"
        >
          {isLoading ? "Se trimite..." : "Trimite link-ul"}
          {!isLoading && <ArrowRight size={17} strokeWidth={2} className="text-[#e2be70] transition-transform duration-200 group-hover:translate-x-0.5" />}
        </button>
      </form>

      <div className="flex items-center text-center my-7 text-slate-400 text-[11px] font-semibold tracking-[0.15em] before:content-[''] before:flex-1 before:border-b before:border-slate-200 after:content-[''] after:flex-1 after:border-b after:border-slate-200" />

      <p className="text-center mt-8 text-sm text-slate-500">
        Ți-ai amintit parola?{" "}
        <button
          type="button"
          onClick={onBackToLogin}
          className="bg-transparent border-none text-[#1a3f75] hover:text-[#9c7624] font-semibold cursor-pointer text-inherit p-0 underline transition-colors"
        >
          Întoarce-te la autentificare
        </button>
      </p>
    </>
  );
}
