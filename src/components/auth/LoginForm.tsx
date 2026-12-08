import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

interface LoginFormProps {
  formData: { email: string; password: string };
  setFormData: React.Dispatch<React.SetStateAction<{ email: string; password: string }>>;
  isLoading: boolean;
  showPassword: boolean;
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  onForgotPasswordClick: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
}

export default function LoginForm({
  formData,
  setFormData,
  isLoading,
  showPassword,
  setShowPassword,
  onForgotPasswordClick,
  onSubmit,
}: LoginFormProps) {
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="relative">
        <Mail
          className="absolute left-[18px] top-1/2 -translate-y-1/2 text-[#8595aa]"
          size={18}
          strokeWidth={1.5}
        />
        <input
          type="email"
          placeholder="Adresa de email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full pl-[48px] pr-[44px] py-3.5 border border-slate-200 rounded-xl font-sans text-[14.5px] text-[#081c3b] placeholder:text-slate-400 bg-[#f8fafc] outline-none transition-all duration-200 focus:border-[#081c3b] focus:bg-white focus:ring-2 focus:ring-[#081c3b]/10"
        />
      </div>

      <div className="relative">
        <Lock
          className="absolute left-[18px] top-1/2 -translate-y-1/2 text-[#8595aa]"
          size={18}
          strokeWidth={1.5}
        />
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Parola"
          required
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          className="w-full pl-[48px] pr-[44px] py-3.5 border border-slate-200 rounded-xl font-sans text-[14.5px] text-[#081c3b] placeholder:text-slate-400 bg-[#f8fafc] outline-none transition-all duration-200 focus:border-[#081c3b] focus:bg-white focus:ring-2 focus:ring-[#081c3b]/10"
        />
        <button
          type="button"
          onClick={() => setShowPassword((v) => !v)}
          aria-label={showPassword ? "Ascunde parola" : "Arată parola"}
          className="absolute right-[14px] top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#081c3b] transition-colors cursor-pointer"
        >
          {showPassword ? <EyeOff size={18} strokeWidth={1.6} /> : <Eye size={18} strokeWidth={1.6} />}
        </button>
      </div>

      <div className="flex items-center justify-between text-[13.5px] -mt-1 mb-2">
        <button
          type="button"
          onClick={onForgotPasswordClick}
          className="bg-transparent border-none p-0 font-inherit text-[#081c3b] font-semibold cursor-pointer hover:text-[#9c7624] transition-colors duration-200"
        >
          Ai uitat parola?
        </button>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="group flex items-center justify-center gap-2.5 w-full py-4 bg-[#081c3b] text-white rounded-xl text-[13px] font-bold tracking-[0.08em] uppercase shadow-[0_14px_30px_-12px_rgba(8,28,59,0.4)] transition-all duration-200 hover:not-disabled:bg-[#143c7a] disabled:bg-slate-400 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer"
      >
        {isLoading ? "Se încarcă..." : "Intră în cont"}
        {!isLoading && <ArrowRight size={17} strokeWidth={2} className="text-[#e2be70] transition-transform duration-200 group-hover:translate-x-0.5" />}
      </button>
    </form>
  );
}
