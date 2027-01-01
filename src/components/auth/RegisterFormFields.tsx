import { type RefObject } from "react";
import { Link } from "react-router-dom";
import { User, Mail, Lock, Eye, EyeOff, CircleAlert as AlertCircle, CircleCheck as CheckCircle2, ArrowRight } from "lucide-react";
import PhoneInput from "react-phone-number-input/max";
import "react-phone-number-input/style.css";
import CustomCountrySelect from "../CustomCountrySelect";
import PasswordRequirements from "./PasswordRequirements";
import { FieldError } from "../feedback";

interface RegisterFormFieldsProps {
  formData: { first_name: string; last_name: string; email: string; phone: string; password: string };
  acceptedTerms: boolean;
  onAcceptedTermsChange: (checked: boolean) => void;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  fieldValidity: Record<string, boolean>;
  passwordRules: { length: boolean; lowercase: boolean; uppercase: boolean; number: boolean; symbol: boolean };
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  passwordFocused: boolean;
  setPasswordFocused: (f: boolean) => void;
  phoneWrapRef: RefObject<HTMLDivElement | null>;
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  handlePhoneChange: (val: string | undefined) => void;
  handlePhoneBlur: () => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  isLoading: boolean;
}

export default function RegisterFormFields({
  formData,
  acceptedTerms,
  onAcceptedTermsChange,
  errors,
  touched,
  fieldValidity,
  passwordRules,
  showPassword,
  setShowPassword,
  passwordFocused,
  setPasswordFocused,
  phoneWrapRef,
  handleChange,
  handleBlur,
  handlePhoneChange,
  handlePhoneBlur,
  handleSubmit,
  isLoading,
}: RegisterFormFieldsProps) {
  const inputBase =
    "w-full h-[52px] pl-12 pr-11 border rounded-2xl text-[15px] font-medium text-[#1b3d6d] placeholder:text-slate-400 placeholder:font-normal bg-[#f7fafd] outline-none transition-all duration-200 focus:border-[#0284c7] focus:bg-white focus:ring-4 focus:ring-[#0284c7]/12";

  const isFieldValidClean = (name: string) => Boolean(fieldValidity[name] && !errors[name]);

  const getInputClass = (name: string) => {
    if (touched[name] && errors[name]) return `${inputBase} border-rose-500 bg-rose-50/40`;
    if (touched[name] && isFieldValidClean(name)) return `${inputBase} border-emerald-500 bg-emerald-50/30`;
    return `${inputBase} border-slate-200/95`;
  };

  const getIconClass = (name: string) => {
    if (touched[name] && errors[name]) return "text-rose-500";
    if (touched[name] && isFieldValidClean(name)) return "text-emerald-500";
    return "text-slate-400";
  };

  const getPhoneGroupClass = () => {
    if (touched.phone && errors.phone) return "border-rose-500 bg-rose-50/40 [&_.PhoneInputCountry]:border-r-rose-300";
    if (touched.phone && isFieldValidClean("phone")) return "border-emerald-500 bg-emerald-50/30 [&_.PhoneInputCountry]:border-r-emerald-300";
    return "border-slate-200 [&_.PhoneInputCountry]:border-r-slate-200";
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <div className="relative">
            <User className={`absolute left-[18px] top-1/2 -translate-y-1/2 transition-colors duration-300 ${getIconClass("first_name")}`} size={18} strokeWidth={1.5} />
            <input type="text" name="first_name" placeholder="Prenume" value={formData.first_name} onChange={handleChange} onBlur={handleBlur} className={getInputClass("first_name")} />
            {touched.first_name && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none animate-[fadeIn_0.2s_ease-in-out]">
                {isFieldValidClean("first_name") ? <CheckCircle2 size={17} strokeWidth={2} className="text-emerald-500" /> : <AlertCircle size={17} strokeWidth={2} className="text-rose-500" />}
              </span>
            )}
          </div>
          {errors.first_name && touched.first_name && <FieldError message={errors.first_name} className="mt-0.5 pl-0.5" />}
        </div>

        <div className="flex flex-col gap-1">
          <div className="relative">
            <User className={`absolute left-[18px] top-1/2 -translate-y-1/2 transition-colors duration-300 ${getIconClass("last_name")}`} size={18} strokeWidth={1.5} />
            <input type="text" name="last_name" placeholder="Nume" value={formData.last_name} onChange={handleChange} onBlur={handleBlur} className={getInputClass("last_name")} />
            {touched.last_name && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none">
                {isFieldValidClean("last_name") ? <CheckCircle2 size={17} strokeWidth={2} className="text-emerald-500" /> : <AlertCircle size={17} strokeWidth={2} className="text-rose-500" />}
              </span>
            )}
          </div>
          {errors.last_name && touched.last_name && <FieldError message={errors.last_name} className="mt-0.5 pl-0.5" />}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="relative">
          <Mail className={`absolute left-[18px] top-1/2 -translate-y-1/2 transition-colors duration-300 ${getIconClass("email")}`} size={18} strokeWidth={1.5} />
          <input type="email" name="email" placeholder="Adresa de email" value={formData.email} onChange={handleChange} onBlur={handleBlur} className={getInputClass("email")} />
          {touched.email && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none">
              {isFieldValidClean("email") ? <CheckCircle2 size={17} strokeWidth={2} className="text-emerald-500" /> : <AlertCircle size={17} strokeWidth={2} className="text-rose-500" />}
            </span>
          )}
        </div>
        {errors.email && touched.email && <FieldError message={errors.email} className="mt-0.5 pl-0.5" />}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="register-phone" className="text-[12px] font-semibold text-[#0f2950] pl-0.5">
          Număr de telefon <span className="text-rose-500">*</span>
        </label>
        <div
          ref={phoneWrapRef}
          className={`relative flex items-stretch overflow-hidden p-0! bg-[#f7fafd] rounded-2xl border h-[52px] transition-all focus-within:border-[#0284c7] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#0284c7]/12 ${getPhoneGroupClass()} [&_.PhoneInput]:flex [&_.PhoneInput]:items-center [&_.PhoneInput]:w-full [&_.PhoneInput]:flex-1 [&_.PhoneInputCountry]:flex [&_.PhoneInputCountry]:items-center [&_.PhoneInputCountry]:m-0 [&_.PhoneInputCountry]:h-full [&_.PhoneInputCountry]:relative [&_.PhoneInputCountry]:border-r [&_.PhoneInputInput]:border-none [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:py-3.5 [&_.PhoneInputInput]:pr-11 [&_.PhoneInputInput]:pl-3.5 [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:text-[15px] [&_.PhoneInputInput]:font-medium [&_.PhoneInputInput]:text-[#1b3d6d] [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:placeholder:text-slate-400 [&_.PhoneInputInput]:placeholder:font-normal`}
        >
          <PhoneInput
            international
            defaultCountry="RO"
            value={formData.phone}
            onChange={handlePhoneChange}
            onBlur={handlePhoneBlur}
            placeholder="Număr de telefon *"
            numberInputProps={{
              id: "register-phone",
              name: "phone",
              autoComplete: "tel-national",
              required: true,
              "aria-required": true,
            }}
            countrySelectComponent={CustomCountrySelect}
            focusInputOnCountrySelection={false}
          />
          {touched.phone && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none z-10">
              {isFieldValidClean("phone") ? <CheckCircle2 size={17} strokeWidth={2} className="text-emerald-500" /> : <AlertCircle size={17} strokeWidth={2} className="text-rose-500" />}
            </span>
          )}
        </div>
        {errors.phone && touched.phone && <FieldError message={errors.phone} className="mt-0.5 pl-0.5" />}
      </div>

      <div className="flex flex-col gap-1">
        <div className="relative">
          <Lock className={`absolute left-[18px] top-1/2 -translate-y-1/2 transition-colors duration-300 ${getIconClass("password")}`} size={18} strokeWidth={1.5} />
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Creează o parolă"
            value={formData.password}
            onChange={handleChange}
            onFocus={() => setPasswordFocused(true)}
            onBlur={handleBlur}
            className={getInputClass("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label="Arată/Ascunde parola"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-transparent border-none p-1 text-[#8595aa] cursor-pointer flex items-center justify-center transition-colors duration-200 hover:text-[#1e4d8c]"
          >
            {showPassword ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
          </button>
        </div>
        {errors.password && touched.password && (
          <FieldError message={errors.password} className="mt-0.5 pl-0.5" />
        )}
        {(passwordFocused || formData.password.length > 0) && (
          <PasswordRequirements passwordRules={passwordRules} />
        )}
      </div>

      <div className="flex flex-col gap-1 my-1">
        <label
          className={`flex items-start gap-3 text-[13px] leading-relaxed cursor-pointer rounded-xl px-2.5 py-2 transition-colors ${
            touched.terms && errors.terms
              ? "bg-rose-50/60 border border-rose-300 text-slate-700"
              : "text-slate-500 border border-transparent"
          }`}
        >
          <input
            type="checkbox"
            name="terms"
            checked={acceptedTerms}
            onChange={(e) => onAcceptedTermsChange(e.target.checked)}
            aria-invalid={Boolean(touched.terms && errors.terms)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#0284c7] cursor-pointer"
          />
          <span>
            Sunt de acord cu <Link to="/termeni-si-conditii" className="font-bold text-[#0f2950] hover:text-[#0284c7] underline">Termenii și condițiile</Link> și am luat cunoștință de <Link to="/confidentialitate" className="font-bold text-[#0f2950] hover:text-[#0284c7] underline">Politica de confidențialitate</Link> și <Link to="/gdpr" className="font-bold text-[#0f2950] hover:text-[#0284c7] underline">Drepturile GDPR</Link>.
          </span>
        </label>
        {errors.terms && touched.terms && (
          <FieldError message={errors.terms} className="mt-0.5 pl-0.5" />
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="group flex items-center justify-center gap-2.5 w-full h-[54px] bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] text-white rounded-2xl text-[15px] font-bold tracking-[0.01em] border-none shadow-[0_14px_30px_-12px_rgba(2,132,199,0.55)] transition-all duration-200 hover:not-disabled:from-[#133466] hover:not-disabled:to-[#0ea5e9] disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer"
      >
        {isLoading ? "Se creează contul..." : "Înregistrează-te"}
        {!isLoading && <ArrowRight size={18} strokeWidth={2.2} className="text-sky-200 transition-transform duration-200 group-hover:translate-x-0.5" />}
      </button>
    </form>
  );
}
