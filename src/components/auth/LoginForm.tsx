import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

interface LoginFormProps {
  formData: { email: string; password: string };
  setFormData: React.Dispatch<React.SetStateAction<{ email: string; password: string }>>;
  isLoading: boolean;
  showPassword: boolean;
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  onForgotPasswordClick: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onFocusField?: (field: "email" | "password" | null) => void;
}

export default function LoginForm({
  formData,
  setFormData,
  isLoading,
  showPassword,
  setShowPassword,
  onForgotPasswordClick,
  onSubmit,
  onFocusField,
}: LoginFormProps) {
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="space-y-1.5">
        <label
          htmlFor="login-email"
          className="block text-[13px] font-semibold text-slate-600 ml-0.5"
        >
          Adresă de email
        </label>
        <div className="relative">
          <Mail
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={19}
            strokeWidth={1.7}
          />
          <input
            id="login-email"
            type="email"
            placeholder="Adresa de email"
            required
            value={formData.email}
            onFocus={() => onFocusField?.("email")}
            onBlur={() => onFocusField?.(null)}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full h-[54px] pl-12 pr-4 border border-slate-200/95 rounded-2xl text-[15.5px] font-medium text-[#1b3d6d] placeholder:text-slate-400 placeholder:font-normal bg-[#f7fafd] outline-none transition-all duration-200 focus:border-[#0284c7] focus:bg-white focus:ring-4 focus:ring-[#0284c7]/12"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="login-password"
          className="block text-[13px] font-semibold text-slate-600 ml-0.5"
        >
          Parolă
        </label>
        <div className="relative">
          <Lock
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={19}
            strokeWidth={1.7}
          />
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            placeholder="Parola"
            required
            value={formData.password}
            onFocus={() => onFocusField?.("password")}
            onBlur={() => onFocusField?.(null)}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="w-full h-[54px] pl-12 pr-12 border border-slate-200/95 rounded-2xl text-[15.5px] font-medium text-[#1b3d6d] placeholder:text-slate-400 placeholder:font-normal bg-[#f7fafd] outline-none transition-all duration-200 focus:border-[#0284c7] focus:bg-white focus:ring-4 focus:ring-[#0284c7]/12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ascunde parola" : "Arată parola"}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-[#0f2950] transition-colors cursor-pointer bg-transparent border-none"
          >
            {showPassword ? <EyeOff size={19} strokeWidth={1.7} /> : <Eye size={19} strokeWidth={1.7} />}
          </button>
        </div>
        <div className="flex justify-end pt-0.5">
          <button
            type="button"
            onClick={onForgotPasswordClick}
            className="bg-transparent border-none p-0 text-[13.5px] font-bold text-[#0284c7] cursor-pointer hover:text-[#0f2950] transition-colors duration-150"
          >
            Ai uitat parola?
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="group mt-1 flex items-center justify-center gap-2.5 w-full h-[54px] bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] text-white rounded-2xl text-[15px] font-bold tracking-[0.01em] border-none shadow-[0_14px_30px_-12px_rgba(2,132,199,0.55)] transition-all duration-200 hover:not-disabled:from-[#133466] hover:not-disabled:to-[#0ea5e9] disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer"
      >
        {isLoading ? "Se autentifică..." : "Intră în cont"}
        {!isLoading && (
          <ArrowRight
            size={18}
            strokeWidth={2.2}
            className="text-sky-200 transition-transform duration-200 group-hover:translate-x-0.5"
          />
        )}
      </button>
    </form>
  );
}
