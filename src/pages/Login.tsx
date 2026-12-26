import { useEffect, useRef, useState } from "react";
import TwoFactorStep from "../components/auth/TwoFactorStep";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { API_URL } from "../lib/config";
import { fetchSession, notifySessionChange } from "../lib/auth";
import { clearAuthSession, markAuthSession } from "../lib/session";
import { humanizeError, parseRetryAfter } from "../lib/errorMessages";
import { useToast } from "../components/Toast";
import GoogleAuthButton from "../components/GoogleAuthButton";
import AuthHeroPane from "../components/auth/AuthHeroPane";
import LoginForm from "../components/auth/LoginForm";
import LoginErrorAlert from "../components/auth/LoginErrorAlert";
import LoginSeagullCompanion, { type SeagullMood } from "../components/ui-delight/LoginSeagullCompanion";

const DEACTIVATED_MSG =
  "Contul tău a fost dezactivat. Nu te poți autentifica momentan — te rugăm să contactezi echipa Hotel Radu pentru reactivare.";

const isDeactivated = (status: number, detail?: string) => {
  const d = (detail || "").toLowerCase();
  return status === 403 || /dezactiv|inactiv|deactivat|disabled|suspend|blocat|not active|banned/.test(d);
};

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
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed === "/login") {
    return null;
  }
  return trimmed;
};

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const safeNext = resolveSafeNext(searchParams.get("next"));
  const googleLoginInFlight = useRef(false);
  const googleToken = useRef<string | null>(null);
  const [needsCode, setNeedsCode] = useState(false);
  const [totpCode, setTotpCode] = useState("");

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<"email" | "password" | null>(null);
  const [loginError, setLoginError] = useState<{ message: string; deactivated: boolean } | null>(null);

  const seagullMood: SeagullMood = loginError
    ? "error"
    : focusedField === "password"
      ? showPassword
        ? "peek"
        : "password"
      : focusedField === "email"
        ? "email"
        : "idle";

  useEffect(() => {
    const saved = localStorage.getItem("casaesy_remember_email");
    if (saved) setFormData((f) => ({ ...f, email: saved }));
  }, []);

  const handleAuthFailure = (status: number, body?: unknown, retryAfter?: number) => {
    const detail =
      body && typeof body === "object" && "detail" in body && typeof (body as { detail?: unknown }).detail === "string"
        ? (body as { detail: string }).detail
        : undefined;
    if (isDeactivated(status, detail)) {
      setLoginError({ message: DEACTIVATED_MSG, deactivated: true });
      return;
    }
    const humanized = humanizeError({ status, body, retryAfter }, "login");
    setLoginError({ message: humanized.message, deactivated: false });
  };

  const rejectedCode = (data: unknown): "required" | "invalid" | null => {
    const code = data && typeof data === "object" && "code" in data ? (data as { code?: string }).code : undefined;
    if (code === "two_factor_required") return "required";
    if (code === "invalid_two_factor_code") return "invalid";
    return null;
  };

  const askForCode = (data: unknown): boolean => {
    const why = rejectedCode(data);
    if (!why) return false;
    setNeedsCode(true);
    if (why === "invalid") {
      setLoginError({ message: "Cod invalid sau expirat. Încearcă din nou.", deactivated: false });
    }
    return true;
  };

  const backToPassword = () => {
    setNeedsCode(false);
    setTotpCode("");
    setLoginError(null);
    googleToken.current = null;
  };

  const submitCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (googleToken.current) void handleGoogleSuccess({ credential: googleToken.current });
    else void handleLocalLogin(e);
  };

  const handleLocalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError(null);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ...formData, ...(needsCode ? { totp_code: totpCode.trim() } : {}) }),
      });
      const data = res.headers.get("content-type")?.includes("application/json") ? await res.json() : null;

      if (res.ok) {
        markAuthSession();
        const userRole = data?.role || data?.user?.role;
        const isActive = data?.is_active ?? data?.user?.is_active ?? true;
        if (isActive === false) {
          clearAuthSession();
          notifySessionChange();
          setLoginError({ message: DEACTIVATED_MSG, deactivated: true });
          return;
        }
        const session = await fetchSession(true);
        notifySessionChange();
        navigate(safeNext ?? resolvePostLoginRoute(session?.role || userRole));
      } else {
        if (askForCode(data)) return;
        handleAuthFailure(res.status, data, parseRetryAfter(res.headers.get("Retry-After")));
      }
    } catch (err: unknown) {
      setLoginError({ message: humanizeError(err, "login").message, deactivated: false });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    if (googleLoginInFlight.current) return;
    googleLoginInFlight.current = true;
    setLoginError(null);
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
      const data = res.headers.get("content-type")?.includes("application/json") ? await res.json() : null;
      if (res.ok) {
        markAuthSession();
        const userRole = data?.role || data?.user?.role;
        const isActive = data?.is_active ?? data?.user?.is_active ?? true;
        if (isActive === false) {
          clearAuthSession();
          notifySessionChange();
          setLoginError({ message: DEACTIVATED_MSG, deactivated: true });
          return;
        }
        const session = await fetchSession(true);
        notifySessionChange();
        navigate(safeNext ?? resolvePostLoginRoute(session?.role || userRole));
        return;
      }
      if (rejectedCode(data)) googleToken.current = credentialResponse.credential ?? null;
      if (askForCode(data)) return;
      handleAuthFailure(res.status, data, parseRetryAfter(res.headers.get("Retry-After")));
    } catch (err: unknown) {
      setLoginError({ message: humanizeError(err, "login").message, deactivated: false });
    } finally {
      setIsLoading(false);
      googleLoginInFlight.current = false;
    }
  };

  return (
    <div className="isolate flex flex-col min-[900px]:flex-row min-h-screen bg-white font-sans relative">
      <AuthHeroPane title="Vacanța ta perfectă începe aici." subtitle="Conectează-te pentru a-ți gestiona rezervările, a descoperi oferte exclusive și a planifica următoarea evadare la mare." />
      <div className="flex-1 flex items-center justify-center px-4 pt-5 pb-10 min-[900px]:px-10 min-[900px]:py-12 relative z-10 w-full">
        <div className="w-full max-w-[490px] max-[899px]:bg-white/95 max-[899px]:backdrop-blur-md max-[899px]:p-7 max-[899px]:rounded-[28px] max-[899px]:shadow-[0_24px_60px_rgba(8,28,59,0.4)] max-[899px]:border max-[899px]:border-slate-200 max-[500px]:p-5">
          <Link to="/" className="flex flex-col items-center gap-1.5 mb-5 no-underline group" aria-label="Hotel Radu">
            <span className="text-[11px] tracking-[0.34em] leading-none text-[#0284c7]">★ ★ ★</span>
            <span className="text-[21px] font-semibold leading-none tracking-[0.22em] uppercase text-[#1b3d6d] transition-opacity group-hover:opacity-80">
              HOTEL RADU
            </span>
            <span className="text-[10.5px] font-semibold tracking-[0.26em] uppercase text-slate-400">
              EFORIE NORD
            </span>
          </Link>
          <LoginSeagullCompanion
            mood={seagullMood}
            lookProgress={Math.min(1, formData.email.length / 26)}
          />
          <div className="text-center mb-7">
            <h1 className="text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#163a6b] mb-2 leading-tight">Autentificare</h1>
            <p className="text-slate-500 text-[15px] leading-relaxed m-0">Mă bucur să te revăd! Introdu detaliile contului tău.</p>
          </div>
          {loginError && <LoginErrorAlert loginError={loginError} />}
          {needsCode ? (
            <TwoFactorStep code={totpCode} setCode={setTotpCode} isLoading={isLoading} onSubmit={submitCode} onBack={backToPassword} />
          ) : (
            <>
          <LoginForm formData={formData} setFormData={setFormData} isLoading={isLoading} showPassword={showPassword} setShowPassword={setShowPassword} onFocusField={setFocusedField} onForgotPasswordClick={() => navigate("/forgot-password", { state: { email: formData.email } })} onSubmit={handleLocalLogin} />
          <div className="flex items-center text-center my-7 text-slate-400 text-[11.5px] font-bold tracking-[0.16em] before:content-[''] before:flex-1 before:border-b before:border-slate-200 after:content-[''] after:flex-1 after:border-b after:border-slate-200">
            <span className="px-4">SAU CONTINUĂ CU</span>
          </div>
          <GoogleAuthButton onSuccess={handleGoogleSuccess} onError={() => toast("Eroare la conectarea cu Google", "error")} text="continue_with" />
          <p className="text-center mt-8 text-[14.5px] text-slate-500">
            Nu ai încă un cont? <Link to="/register" className="text-[#0284c7] font-bold no-underline hover:text-[#0f2950] transition-colors duration-150">Creează unul acum</Link>
          </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
