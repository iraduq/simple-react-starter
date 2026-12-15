import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { isValidPhoneNumber } from "react-phone-number-input/max";
import { AlertCircle } from "lucide-react";
import { API_URL } from "../lib/config";
import { markAuthSession } from "../lib/session";
import { fetchSession, notifySessionChange } from "../lib/auth";
import { humanizeError } from "../lib/errorMessages";
import { useToast } from "../components/Toast";
import GoogleAuthButton from "../components/GoogleAuthButton";
import AuthHeroPane from "../components/auth/AuthHeroPane";
import RegisterFormFields from "../components/auth/RegisterFormFields";

const nameRegex = /^[A-Za-zĂăÂâÎîȘșȚț\s-]+$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const phoneWrapRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({ email: "", password: "", first_name: "", last_name: "", phone: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const passwordRules = {
    length: formData.password.length >= 8 && formData.password.length <= 64,
    lowercase: /[a-z]/.test(formData.password),
    uppercase: /[A-Z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
    symbol: /[^A-Za-z0-9]/.test(formData.password),
  };
  const isPasswordValid = Object.values(passwordRules).every(Boolean);

  const fieldValidity = {
    first_name: formData.first_name.trim().length >= 2 && nameRegex.test(formData.first_name),
    last_name: formData.last_name.trim().length >= 2 && nameRegex.test(formData.last_name),
    email: emailRegex.test(formData.email),
    phone: formData.phone !== "" && isValidPhoneNumber(formData.phone),
    password: isPasswordValid,
  };

  const validateField = (name: string, value: string) => {
    let errorMsg = "";
    if (name === "first_name" || name === "last_name") {
      if (value.trim().length < 2) errorMsg = "Minim 2 caractere.";
      else if (value.trim().length > 50) errorMsg = "Maxim 50 de caractere.";
      else if (!nameRegex.test(value)) errorMsg = "Doar litere, spații sau cratime.";
    } else if (name === "email") {
      if (!value.trim()) errorMsg = "Email-ul este obligatoriu.";
      else if (!emailRegex.test(value)) errorMsg = "Format invalid.";
    } else if (name === "phone") {
      if (!value) errorMsg = "Numărul de telefon este obligatoriu.";
      else if (!isValidPhoneNumber(value)) errorMsg = "Număr de telefon invalid.";
    } else if (name === "password" && !isPasswordValid) {
      errorMsg = "Parola trebuie să conțină majuscule, litere mici, cifre și simboluri.";
    }
    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
    return errorMsg === "";
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    validateField(name, value);
    if (name === "password") setPasswordFocused(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) validateField(name, value);
  };

  const handlePhoneChange = (value: string | undefined) => {
    const phoneVal = value || "";
    setFormData((prev) => ({ ...prev, phone: phoneVal }));
    if (touched.phone) validateField("phone", phoneVal);
  };

  useEffect(() => {
    const wrap = phoneWrapRef.current;
    if (!wrap) return;
    const input = wrap.querySelector("input.PhoneInputInput") as HTMLInputElement | null;
    if (!input) return;
    input.setAttribute("autocomplete", "tel-national");
    input.setAttribute("name", "phone");
    const sync = () => setFormData((prev) => ({ ...prev, phone: input.value }));
    input.addEventListener("input", sync);
    input.addEventListener("change", sync);
    return () => {
      input.removeEventListener("input", sync);
      input.removeEventListener("change", sync);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    const isFirst = validateField("first_name", formData.first_name);
    const isLast = validateField("last_name", formData.last_name);
    const isMail = validateField("email", formData.email);
    const isPhone = validateField("phone", formData.phone);
    setTouched({ first_name: true, last_name: true, email: true, phone: true, password: true });

    if (!(isFirst && isLast && isMail && isPhone && isPasswordValid)) return;

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data: unknown = response.headers.get("content-type")?.includes("application/json") ? await response.json() : null;
      if (response.ok) {
        navigate("/verify-email", { state: { email: formData.email } });
      } else {
        const humanized = humanizeError(
          { status: response.status, body: data },
          "register",
        );
        if (humanized.fieldErrors && Object.keys(humanized.fieldErrors).length > 0) {
          setErrors((prev) => ({ ...prev, ...humanized.fieldErrors }));
          setTouched((prev) => {
            const next = { ...prev };
            for (const key of Object.keys(humanized.fieldErrors ?? {})) {
              next[key] = true;
            }
            return next;
          });
        }
        setServerError(humanized.message);
      }
    } catch (err: unknown) {
      setServerError(humanizeError(err, "register").message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    try {
      const res = await fetch(`${API_URL}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id_token: credentialResponse.credential }),
      });
      if (res.ok) {
        markAuthSession();
        await fetchSession(true);
        notifySessionChange();
        navigate("/profile");
        return;
      }
      const data: unknown = res.headers.get("content-type")?.includes("application/json") ? await res.json().catch(() => null) : null;
      toast(humanizeError({ status: res.status, body: data }, "register").message, "error");
    } catch (err: unknown) {
      toast(humanizeError(err, "register").message, "error");
    }
  };

  return (
    <div className="isolate flex flex-col min-[900px]:flex-row min-h-screen bg-white font-sans relative">
      <AuthHeroPane title="Creează-ți cont" subtitle="Cu un cont rezervi mai repede și primești tarifele pentru clienții fideli." />
      <div className="flex-1 flex items-center justify-center px-4 pt-5 pb-8 min-[900px]:px-5 min-[900px]:py-10 relative z-10 w-full">
        <div className="w-full max-w-[440px] max-[899px]:bg-white/95 max-[899px]:backdrop-blur-sm max-[899px]:p-8 max-[899px]:rounded-3xl max-[899px]:shadow-[0_24px_60px_rgba(8,28,59,0.4)] max-[899px]:border max-[899px]:border-slate-200 max-[500px]:p-5">
          <Link to="/" className="flex flex-col items-center gap-1 mb-7 no-underline group" aria-label="Hotel Radu">
            <span className="text-[10px] tracking-[0.32em] leading-none text-[#c69a3f]">★ ★ ★</span>
            <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-semibold leading-none tracking-[0.22em] uppercase text-[#132f57] transition-opacity group-hover:opacity-80">
              HOTEL RADU
            </span>
            <span className="text-[9.5px] font-medium tracking-[0.28em] uppercase text-slate-400">
              HOTEL · MAMAIA
            </span>
          </Link>
          <div className="text-center mb-6">
            <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[27px] sm:text-[29px] font-semibold tracking-[-0.02em] text-[#132f57] mb-2 leading-tight">Creează cont</h1>
            <p className="text-slate-500 text-[14px] m-0">Completează detaliile pentru a te înregistra.</p>
          </div>
          {serverError && (
            <div className="flex items-center gap-2.5 bg-rose-50 text-rose-700 border border-rose-200 px-4 py-3 rounded-xl text-[13.5px] font-medium mb-5">
              <AlertCircle size={18} className="shrink-0" />
              <span>{serverError}</span>
            </div>
          )}
          <GoogleAuthButton onSuccess={handleGoogleSuccess} onError={() => toast("Eroare la conectarea cu Google", "error")} text="signup_with" />
          <div className="flex items-center text-center my-6 text-slate-400 text-[11px] font-semibold tracking-[0.15em] before:content-[''] before:flex-1 before:border-b before:border-slate-200 after:content-[''] after:flex-1 after:border-b after:border-slate-200">
            <span className="px-4">SAU CU EMAIL</span>
          </div>
          <RegisterFormFields formData={formData} errors={errors} touched={touched} fieldValidity={fieldValidity} passwordRules={passwordRules} showPassword={showPassword} setShowPassword={setShowPassword} passwordFocused={passwordFocused} setPasswordFocused={setPasswordFocused} phoneWrapRef={phoneWrapRef} handleChange={handleChange} handleBlur={handleBlur} handlePhoneChange={handlePhoneChange} handlePhoneBlur={() => { setTouched((p) => ({ ...p, phone: true })); validateField("phone", formData.phone); }} handleSubmit={handleSubmit} isLoading={isLoading} />
          <p className="text-center mt-7 text-sm text-slate-500">
            Ai deja un cont? <Link to="/login" className="text-[#1a3f75] font-semibold no-underline border-b border-transparent hover:text-[#9c7624] hover:border-[#9c7624] transition-colors duration-200">Autentifică-te</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
