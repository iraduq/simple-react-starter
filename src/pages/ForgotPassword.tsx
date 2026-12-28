import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { forgotPassword, resetPassword } from "../services/authService";
import { httpErrorMessage } from "../services/apiClient";
import { ApiError } from "../lib/api";
import { useToast } from "../components/Toast";
import { Banner } from "../components/feedback";
import AuthHeroPane from "../components/auth/AuthHeroPane";

const RATE_LIMIT_MSG = "Prea multe încercări. Cere un cod nou mai târziu.";
const ALLOWED_PASSWORD_CHARS = /^[A-Za-z0-9@$!%*?&]*$/;

function isRateLimited(err: unknown): boolean {
  if (err instanceof ApiError && err.status === 429) return true;
  if (err && typeof err === "object") {
    const rec = err as { status?: unknown; response?: { status?: unknown } };
    if (rec.status === 429 || rec.response?.status === 429) return true;
  }
  return false;
}

const inputBaseCls =
  "w-full rounded-xl border border-slate-200/90 bg-[#f8fafc] py-3.5 text-[14.5px] text-[#081c3b] placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-[#0284c7]/15";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const initialEmail =
    typeof (location.state as { email?: unknown } | null)?.email === "string"
      ? (location.state as { email: string }).email
      : "";

  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const cleanedCode = code.replace(/\D/g, "").slice(0, 6);
  const hasTypedPassword = newPassword.length > 0;
  const hasTypedConfirm = confirmPassword.length > 0;
  const hasUnsupportedChars =
    hasTypedPassword && !ALLOWED_PASSWORD_CHARS.test(newPassword);

  const passwordRules = [
    {
      key: "length",
      label: "8–64 caractere",
      met: newPassword.length >= 8 && newPassword.length <= 64,
    },
    {
      key: "lowercase",
      label: "O literă mică (a–z)",
      met: /[a-z]/.test(newPassword),
    },
    {
      key: "uppercase",
      label: "O literă mare (A–Z)",
      met: /[A-Z]/.test(newPassword),
    },
    {
      key: "number",
      label: "Cel puțin o cifră (0–9)",
      met: /\d/.test(newPassword),
    },
    {
      key: "symbol",
      label: "Un simbol (@ $ ! % * ? &)",
      met: /[@$!%*?&]/.test(newPassword),
    },
    {
      key: "allowed",
      label: "Fără spații sau caractere nepermise",
      met: hasTypedPassword && !hasUnsupportedChars,
      error: hasUnsupportedChars,
    },
  ];

  const coreMetCount = passwordRules.slice(0, 5).filter((r) => r.met).length;
  const passwordsMatch =
    hasTypedPassword && hasTypedConfirm && newPassword === confirmPassword;
  const isResetFormValid =
    cleanedCode.length === 6 &&
    passwordRules.every((r) => r.met) &&
    passwordsMatch;

  const strengthMeta = !hasTypedPassword
    ? {
        label: "Introdu parola nouă",
        badgeCls: "bg-slate-100 text-slate-500 border-slate-200",
        barCls: "bg-slate-200",
      }
    : hasUnsupportedChars
      ? {
          label: "Caractere nepermise",
          badgeCls: "bg-rose-50 text-rose-700 border-rose-200",
          barCls: "bg-rose-500",
        }
      : coreMetCount <= 2
        ? {
            label: "Parolă slabă",
            badgeCls: "bg-rose-50 text-rose-700 border-rose-200",
            barCls: "bg-rose-500",
          }
        : coreMetCount <= 4
          ? {
              label: "Aproape gata",
              badgeCls: "bg-amber-50 text-amber-700 border-amber-200",
              barCls: "bg-amber-500",
            }
          : {
              label: "Parolă puternică",
              badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200",
              barCls: "bg-emerald-500",
            };

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    setError(null);
    setInfoMessage(null);
    setLoading(true);
    try {
      await forgotPassword(trimmedEmail);
      setStep("reset");
      setInfoMessage(
        "Dacă adresa există în sistem, am trimis un cod din 6 cifre pe email. Introdu-l mai jos împreună cu parola nouă.",
      );
    } catch (err) {
      if (isRateLimited(err)) {
        setError(RATE_LIMIT_MSG);
      } else {
        setError(
          httpErrorMessage(err, "Nu am putut trimite codul de resetare."),
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || resending) return;

    setError(null);
    setInfoMessage(null);
    setResending(true);
    try {
      await forgotPassword(trimmedEmail);
      setInfoMessage("Am retrimis un cod nou din 6 cifre pe adresa ta de email.");
      toast("Codul de resetare a fost retrimis pe email.", "info");
    } catch (err) {
      if (isRateLimited(err)) {
        setError(RATE_LIMIT_MSG);
      } else {
        setError(
          httpErrorMessage(err, "Nu am putut retrimite codul de resetare."),
        );
      }
    } finally {
      setResending(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (cleanedCode.length !== 6) {
      setError("Introdu codul complet din 6 cifre primit pe email.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Parolele introduse nu coincid.");
      return;
    }
    if (!passwordRules.every((r) => r.met)) {
      setError("Parola nouă nu îndeplinește toate cerințele de securitate.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email.trim(), cleanedCode, newPassword);
      toast(
        "Parola a fost schimbată cu succes! Te poți autentifica acum.",
        "success",
      );
      navigate("/login", { replace: true });
    } catch (err) {
      if (isRateLimited(err)) {
        setError(RATE_LIMIT_MSG);
      } else {
        setError(
          httpErrorMessage(
            err,
            "Codul este invalid sau expirat. Verifică codul și încearcă din nou.",
          ),
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-sans relative">
      <AuthHeroPane
        title="Recuperează accesul la contul tău."
        subtitle="Primești un cod securizat din 6 cifre pe adresa de email și îți setezi o parolă nouă în câteva secunde."
      />

      <div className="flex-1 flex items-center justify-center px-5 py-10 relative z-10 w-full min-h-screen min-[900px]:min-h-0">
        <div className="w-full max-w-[440px] max-[899px]:bg-white/95 max-[899px]:backdrop-blur-sm max-[899px]:p-8 max-[899px]:rounded-3xl max-[899px]:shadow-[0_24px_60px_rgba(8,28,59,0.35)] max-[899px]:border max-[899px]:border-slate-200 max-[500px]:p-6">
          <Link
            to="/"
            className="flex flex-col items-center gap-1.5 mb-7 no-underline group"
            aria-label="Hotel Radu"
          >
            <div className="flex items-center gap-1 text-[#0284c7]">
              {[0, 1, 2].map((i) => (
                <svg key={i} width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                </svg>
              ))}
            </div>
            <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[21px] font-semibold leading-none tracking-[0.22em] uppercase text-[#1b3d6d] transition-opacity group-hover:opacity-80">
              HOTEL RADU
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.26em] uppercase text-slate-400">
              EFORIE NORD
            </span>
          </Link>

          {/* Step Indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold border transition-colors ${
                step === "request"
                  ? "bg-sky-50 text-[#0369a1] border-sky-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}
            >
              {step === "reset" ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <span>1</span>
              )}
              <span>Email</span>
            </span>
            <span className="h-[1.5px] w-6 bg-slate-200 rounded-full" />
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold border transition-colors ${
                step === "reset"
                  ? "bg-sky-50 text-[#0369a1] border-sky-200"
                  : "bg-slate-50 text-slate-400 border-slate-200"
              }`}
            >
              <span>2</span>
              <span>Cod și parolă nouă</span>
            </span>
          </div>

          <div className="text-center mb-6">
            <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] text-[#163a6b] mb-1.5 leading-tight">
              Resetare parolă
            </h1>
            <p className="text-slate-500 text-[14px] m-0 leading-relaxed">
              {step === "request"
                ? "Introdu adresa de email a contului și îți trimitem un cod din 6 cifre."
                : "Introdu codul primit pe email și alege o parolă nouă sigură."}
            </p>
          </div>

          {infoMessage && (
            <Banner
              variant="info"
              icon={Mail}
              title="Cod trimis pe email"
              message={infoMessage}
              className="mb-4"
            />
          )}

          {error && (
            <Banner
              variant="error"
              title="Nu am putut continua"
              message={error}
              className="mb-4"
            />
          )}

          {step === "request" ? (
            <form onSubmit={handleRequestCode} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  Adresa de email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={17}
                  />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nume@exemplu.ro"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${inputBaseCls} pl-11 pr-4`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-5 py-3.5 text-[13px] font-bold tracking-[0.06em] uppercase text-white shadow-[0_14px_30px_-12px_rgba(2,132,199,0.5)] transition-all disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer border-none"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Se trimite...</span>
                  </>
                ) : (
                  <>
                    <span>Trimite codul</span>
                    <ArrowRight
                      size={16}
                      className="text-sky-200 transition-transform group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              {/* Target email summary */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/85 bg-slate-50/80 px-3.5 py-2.5 text-[12.5px]">
                <span className="truncate font-semibold text-[#0f2950]">
                  {email.trim()}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resending}
                    className="inline-flex items-center gap-1 bg-transparent border-none p-0 text-[12px] font-bold text-[#0284c7] hover:text-[#0f2950] disabled:opacity-50 cursor-pointer transition-colors"
                  >
                    <RefreshCw
                      size={12}
                      className={resending ? "animate-spin" : ""}
                    />
                    <span>Retrimite</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("request");
                      setCode("");
                      setError(null);
                      setInfoMessage(null);
                    }}
                    className="bg-transparent border-none p-0 text-[12px] font-semibold text-slate-500 hover:text-[#0f2950] cursor-pointer transition-colors"
                  >
                    Schimbă
                  </button>
                </div>
              </div>

              {/* 6-digit OTP code */}
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  Cod din 6 cifre
                </label>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#0284c7]"
                    size={17}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    placeholder="000000"
                    value={cleanedCode}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    className={`${inputBaseCls} pl-11 pr-4 font-mono text-[18px] font-bold tracking-[0.35em]`}
                  />
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  Parolă nouă
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={17}
                  />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    placeholder="Ex: HotelRadu2026!"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`${inputBaseCls} pl-11 pr-11 ${
                      hasUnsupportedChars
                        ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15"
                        : hasTypedPassword && coreMetCount === 5
                          ? "border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/15"
                          : ""
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    aria-label={
                      showNewPassword
                        ? "Ascunde parola nouă"
                        : "Arată parola nouă"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none p-1 text-slate-400 hover:text-[#0f2950] cursor-pointer transition-colors"
                  >
                    {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  Confirmă parola
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    size={17}
                  />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    placeholder="Repetă parola nouă"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`${inputBaseCls} pl-11 pr-11 ${
                      hasTypedConfirm
                        ? passwordsMatch
                          ? "border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/15"
                          : "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15"
                        : ""
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={
                      showConfirmPassword
                        ? "Ascunde confirmarea parolei"
                        : "Arată confirmarea parolei"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none p-1 text-slate-400 hover:text-[#0f2950] cursor-pointer transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {/* Live Password Requirements Panel */}
              <div className="rounded-2xl border border-slate-200/85 bg-slate-50/85 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#0f2950]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0284c7]" />
                    <span>Cerințe parolă</span>
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${strengthMeta.badgeCls}`}
                  >
                    {strengthMeta.label}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1">
                  {[0, 1, 2, 3, 4].map((idx) => {
                    const active = !hasUnsupportedChars && idx < coreMetCount;
                    return (
                      <span
                        key={idx}
                        className={`h-1.5 rounded-full transition-colors duration-300 ${
                          hasUnsupportedChars && idx === 0
                            ? "bg-rose-500"
                            : active
                              ? strengthMeta.barCls
                              : "bg-slate-200"
                        }`}
                      />
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 pt-0.5">
                  {passwordRules.map((rule) => (
                    <div
                      key={rule.key}
                      className={`flex items-center gap-1.5 text-[11.5px] font-medium ${
                        rule.error
                          ? "text-rose-600"
                          : rule.met
                            ? "text-emerald-700"
                            : "text-slate-500"
                      }`}
                    >
                      {rule.error ? (
                        <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      ) : rule.met ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                      )}
                      <span>{rule.label}</span>
                    </div>
                  ))}
                  <div
                    className={`flex items-center gap-1.5 text-[11.5px] font-medium sm:col-span-2 ${
                      !hasTypedConfirm
                        ? "text-slate-500"
                        : passwordsMatch
                          ? "text-emerald-700"
                          : "text-rose-600"
                    }`}
                  >
                    {!hasTypedConfirm ? (
                      <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                    ) : passwordsMatch ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    )}
                    <span>
                      {!hasTypedConfirm
                        ? "Confirmarea să coincidă"
                        : passwordsMatch
                          ? "Parolele coincid"
                          : "Parolele nu coincid"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !isResetFormValid}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-5 py-3.5 text-[13px] font-bold tracking-[0.06em] uppercase text-white shadow-[0_14px_30px_-12px_rgba(2,132,199,0.5)] transition-all disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer border-none"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Se salvează...</span>
                  </>
                ) : (
                  <>
                    <span>Schimbă parola</span>
                    <ArrowRight
                      size={16}
                      className="text-sky-200 transition-transform group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-7 pt-5 border-t border-slate-100 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0f2950] hover:text-[#0284c7] no-underline transition-colors"
            >
              <ArrowLeft size={15} />
              <span>Înapoi la autentificare</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
