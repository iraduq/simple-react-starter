import { useState, useRef } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { isValidPhoneNumber } from "react-phone-number-input/max";
import { API_URL } from "../lib/config";
import { clearAuthSession, markAuthSession } from "../lib/session";
import { fetchSession, notifySessionChange } from "../lib/auth";
import { humanizeError, parseRetryAfter } from "../lib/errorMessages";
import { useToast } from "../components/Toast";
import { Banner } from "../components/feedback";
import GoogleAuthButton from "../components/GoogleAuthButton";
import AuthHeroPane from "../components/auth/AuthHeroPane";
import RegisterFormFields from "../components/auth/RegisterFormFields";
import TwoFactorStep from "../components/auth/TwoFactorStep";

const nameRegex = /^[A-Za-zĂăÂâÎîȘșȚț\s-]+$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEACTIVATED_MSG =
  "Contul tău a fost dezactivat. Nu te poți autentifica momentan — te rugăm să contactezi echipa Hotel Radu pentru reactivare.";

const resolvePostLoginRoute = (role?: string | null) => {
  const r = (role || "").toLowerCase().trim();
  if (["admin", "menajera", "manajera", "intretinere", "receptionist", "bucatar"].includes(r)) {
    return "/admin";
  }
  return "/profile";
};

const resolveSafeNext = (nextParam: string | null): string | null => {
  if (!nextParam) return null;
  const trimmed = nextParam.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed === "/login" || trimmed === "/register") {
    return null;
  }
  return trimmed;
};

const getPasswordRules = (password: string) => ({
  length: password.length >= 8 && password.length <= 64,
  lowercase: /[a-z]/.test(password),
  uppercase: /[A-Z]/.test(password),
  number: /[0-9]/.test(password),
  symbol: /[^A-Za-z0-9]/.test(password),
});

const isPasswordValueValid = (password: string) =>
  Object.values(getPasswordRules(password)).every(Boolean);

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const phoneWrapRef = useRef<HTMLDivElement>(null);
  const safeNext = resolveSafeNext(searchParams.get("next"));

  const googleLoginInFlight = useRef(false);
  const googleToken = useRef<string | null>(null);
  const [needsCode, setNeedsCode] = useState(false);
  const [totpCode, setTotpCode] = useState("");

  const [formData, setFormData] = useState({ email: "", password: "", first_name: "", last_name: "", phone: "" });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const passwordRules = getPasswordRules(formData.password);
  const isPasswordValid = Object.values(passwordRules).every(Boolean);

  const fieldValidity = {
    first_name:
      formData.first_name.trim().length >= 2 &&
      formData.first_name.trim().length <= 50 &&
      nameRegex.test(formData.first_name),
    last_name:
      formData.last_name.trim().length >= 2 &&
      formData.last_name.trim().length <= 50 &&
      nameRegex.test(formData.last_name),
    email: emailRegex.test(formData.email.trim()),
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
      else if (!emailRegex.test(value.trim())) errorMsg = "Format invalid.";
    } else if (name === "phone") {
      if (!value) errorMsg = "Numărul de telefon este obligatoriu.";
      else if (!isValidPhoneNumber(value)) errorMsg = "Număr de telefon invalid.";
    } else if (name === "password" && !isPasswordValueValid(value)) {
      errorMsg = "Parola trebuie să conțină minim 8 caractere, majuscule, litere mici, cifre și simboluri.";
    }
    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
    return errorMsg === "";
  };

  const validateTerms = (checked: boolean) => {
    const errorMsg = checked
      ? ""
      : "Trebuie să accepți Termenii și condițiile și Politica de confidențialitate.";
    setErrors((prev) => ({ ...prev, terms: errorMsg }));
    return checked;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    validateField(name, value);
    if (name === "password") setPasswordFocused(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (serverError) setServerError("");
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) validateField(name, value);
  };

  const handlePhoneChange = (value: string | undefined) => {
    const phoneVal = value || "";
    if (serverError) setServerError("");
    setFormData((prev) => ({ ...prev, phone: phoneVal }));
    if (touched.phone) validateField("phone", phoneVal);
  };

  const handleAcceptedTermsChange = (checked: boolean) => {
    if (serverError) setServerError("");
    setAcceptedTerms(checked);
    setTouched((prev) => ({ ...prev, terms: true }));
    validateTerms(checked);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    const isFirst = validateField("first_name", formData.first_name);
    const isLast = validateField("last_name", formData.last_name);
    const isMail = validateField("email", formData.email);
    const isPhone = validateField("phone", formData.phone);
    const isPass = validateField("password", formData.password);
    const isTerms = validateTerms(acceptedTerms);
    setTouched({
      first_name: true,
      last_name: true,
      email: true,
      phone: true,
      password: true,
      terms: true,
    });

    if (!(isFirst && isLast && isMail && isPhone && isPass && isTerms)) return;

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...formData,
          email: formData.email.trim(),
          first_name: formData.first_name.trim(),
          last_name: formData.last_name.trim(),
        }),
      });
      const data: unknown = response.headers.get("content-type")?.includes("application/json")
        ? await response.json()
        : null;
      if (response.ok) {
        navigate("/verify-email", {
          state: { email: formData.email.trim(), next: safeNext },
        });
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

  const rejectedCode = (data: unknown): "required" | "invalid" | null => {
    const code =
      data && typeof data === "object" && "code" in data
        ? (data as { code?: string }).code
        : undefined;
    if (code === "two_factor_required") return "required";
    if (code === "invalid_two_factor_code") return "invalid";
    return null;
  };

  const backToRegister = () => {
    setNeedsCode(false);
    setTotpCode("");
    setServerError("");
    googleToken.current = null;
  };

  const handleGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    if (googleLoginInFlight.current) return;
    googleLoginInFlight.current = true;
    setServerError("");
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id_token: credentialResponse.credential,
          ...(needsCode ? { totp_code: totpCode.trim() } : {}),
        }),
      });
      const data: unknown = res.headers.get("content-type")?.includes("application/json")
        ? await res.json().catch(() => null)
        : null;
      if (res.ok) {
        const record = data && typeof data === "object" ? (data as Record<string, unknown>) : null;
        const nestedUser =
          record?.user && typeof record.user === "object"
            ? (record.user as Record<string, unknown>)
            : null;
        const userRole =
          (typeof record?.role === "string" ? record.role : undefined) ||
          (typeof nestedUser?.role === "string" ? nestedUser.role : undefined);
        const isActive = record?.is_active ?? nestedUser?.is_active ?? true;
        if (isActive === false) {
          clearAuthSession();
          notifySessionChange();
          setServerError(DEACTIVATED_MSG);
          return;
        }
        markAuthSession();
        const session = await fetchSession(true);
        notifySessionChange();
        navigate(safeNext ?? resolvePostLoginRoute(session?.role || userRole));
        return;
      }
      const why = rejectedCode(data);
      if (why) {
        googleToken.current = credentialResponse.credential ?? null;
        setNeedsCode(true);
        if (why === "invalid") {
          setServerError("Cod invalid sau expirat. Încearcă din nou.");
        }
        return;
      }
      const msg = humanizeError(
        { status: res.status, body: data, retryAfter: parseRetryAfter(res.headers.get("Retry-After")) },
        "register",
      ).message;
      setServerError(msg);
      toast(msg, "error");
    } catch (err: unknown) {
      const msg = humanizeError(err, "register").message;
      setServerError(msg);
      toast(msg, "error");
    } finally {
      setIsLoading(false);
      googleLoginInFlight.current = false;
    }
  };

  const submitTwoFactorCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (googleToken.current) {
      void handleGoogleSuccess({ credential: googleToken.current });
    }
  };

  return (
    <div className="isolate flex flex-col min-[900px]:flex-row min-h-screen bg-white font-sans relative">
      <AuthHeroPane title="Creează-ți cont" subtitle="Cu un cont rezervi mai repede și primești tarifele pentru clienții fideli." />
      <div className="flex-1 flex items-center justify-center px-4 pt-5 pb-10 min-[900px]:px-10 min-[900px]:py-12 relative z-10 w-full">
        <div className="w-full max-w-[520px] max-[899px]:bg-white/95 max-[899px]:backdrop-blur-md max-[899px]:p-7 max-[899px]:rounded-[28px] max-[899px]:shadow-[0_24px_60px_rgba(8,28,59,0.4)] max-[899px]:border max-[899px]:border-slate-200 max-[500px]:p-5">
          <Link to="/" className="flex flex-col items-center gap-1.5 mb-8 no-underline group" aria-label="Hotel Radu">
            <span className="text-[11px] tracking-[0.34em] leading-none text-[#0284c7]">★ ★ ★</span>
            <span className="text-[21px] font-semibold leading-none tracking-[0.22em] uppercase text-[#1b3d6d] transition-opacity group-hover:opacity-80">
              HOTEL RADU
            </span>
            <span className="text-[10.5px] font-semibold tracking-[0.26em] uppercase text-slate-400">
              EFORIE NORD
            </span>
          </Link>
          <div className="text-center mb-7">
            <h1 className="text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#163a6b] mb-2 leading-tight">Creează cont</h1>
            <p className="text-slate-500 text-[15px] leading-relaxed m-0">Completează detaliile de mai jos pentru a te înregistra.</p>
          </div>
          {serverError && (
            <Banner
              variant="error"
              title="Verifică datele introduse"
              message={serverError}
              className="mb-5"
            />
          )}
          {needsCode ? (
            <TwoFactorStep
              code={totpCode}
              setCode={setTotpCode}
              isLoading={isLoading}
              onSubmit={submitTwoFactorCode}
              onBack={backToRegister}
            />
          ) : (
            <>
              <GoogleAuthButton onSuccess={handleGoogleSuccess} onError={() => toast("Eroare la conectarea cu Google", "error")} text="signup_with" />
              <div className="flex items-center text-center my-6 text-slate-400 text-[11.5px] font-bold tracking-[0.16em] before:content-[''] before:flex-1 before:border-b before:border-slate-200 after:content-[''] after:flex-1 after:border-b after:border-slate-200">
                <span className="px-4">SAU CU EMAIL</span>
              </div>
              <RegisterFormFields
                formData={formData}
                acceptedTerms={acceptedTerms}
                onAcceptedTermsChange={handleAcceptedTermsChange}
                errors={errors}
                touched={touched}
                fieldValidity={fieldValidity}
                passwordRules={passwordRules}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                passwordFocused={passwordFocused}
                setPasswordFocused={setPasswordFocused}
                phoneWrapRef={phoneWrapRef}
                handleChange={handleChange}
                handleBlur={handleBlur}
                handlePhoneChange={handlePhoneChange}
                handlePhoneBlur={() => {
                  setTouched((p) => ({ ...p, phone: true }));
                  validateField("phone", formData.phone);
                }}
                handleSubmit={handleSubmit}
                isLoading={isLoading}
              />
              <p className="text-center mt-8 text-[14.5px] text-slate-500">
                Ai deja un cont? <Link to="/login" className="text-[#0284c7] font-bold no-underline hover:text-[#0f2950] transition-colors duration-150">Autentifică-te</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
