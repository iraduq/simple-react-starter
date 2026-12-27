import { useState, useEffect } from "react";
import {
  CheckCircle2,
  Circle,
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  MonitorSmartphone,
  ShieldCheck,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { type SessionUser } from "../../lib/auth";
import { useToast } from "../Toast";
import type { SessionItem } from "../../types/profile";
import ActiveSessionsSection from "./ActiveSessionsSection";
import TwoFactorSection from "./TwoFactorSection";
import ProfileSpotlightCard from "./ProfileSpotlightCard";

const fieldCls =
  "w-full rounded-xl border border-[#cde0f3] bg-[#fbfdff] px-4 py-3 pr-11 text-[13.5px] font-medium text-[#081c3b] outline-none transition focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-[#0284c7]/15";

const ALLOWED_PASSWORD_CHARS = /^[A-Za-z0-9@$!%*?&]*$/;

export default function SecurityTab({
  user: _user,
  onLogout: _onLogout,
}: {
  user: NonNullable<SessionUser>;
  onLogout: () => void;
}) {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const [showPwd, setShowPwd] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<SessionItem[]>("/users/me/sessions")
      .then((d) => {
        if (active) setSessions(Array.isArray(d) ? d : []);
      })
      .catch(() => {
        if (active) setSessions([]);
      })
      .finally(() => {
        if (active) setLoadingSessions(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const hasTypedNext = pwd.next.length > 0;
  const hasTypedConfirm = pwd.confirm.length > 0;
  const hasUnsupportedChars =
    hasTypedNext && !ALLOWED_PASSWORD_CHARS.test(pwd.next);

  const passwordRules = [
    {
      key: "length",
      label: "8–64 caractere",
      met: pwd.next.length >= 8 && pwd.next.length <= 64,
    },
    {
      key: "lowercase",
      label: "O literă mică (a–z)",
      met: /[a-z]/.test(pwd.next),
    },
    {
      key: "uppercase",
      label: "O literă mare (A–Z)",
      met: /[A-Z]/.test(pwd.next),
    },
    {
      key: "number",
      label: "Cel puțin o cifră (0–9)",
      met: /\d/.test(pwd.next),
    },
    {
      key: "symbol",
      label: "Un simbol (@ $ ! % * ? &)",
      met: /[@$!%*?&]/.test(pwd.next),
    },
    {
      key: "allowed",
      label: "Fără spații sau caractere nepermise",
      met: hasTypedNext && !hasUnsupportedChars,
      error: hasUnsupportedChars,
    },
  ];

  const coreMetCount = passwordRules.slice(0, 5).filter((r) => r.met).length;
  const passwordsMatch =
    hasTypedNext && hasTypedConfirm && pwd.next === pwd.confirm;
  const differentFromCurrent = !pwd.current || pwd.next !== pwd.current;
  const allPasswordRulesValid =
    passwordRules.every((r) => r.met) &&
    passwordsMatch &&
    differentFromCurrent &&
    pwd.current.length > 0;

  const strengthMeta = !hasTypedNext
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
              badgeCls: "bg-[#eef6ff] text-[#0369a1] border-[#bfd7f0]",
              barCls: "bg-[#0284c7]",
            }
          : {
              label: "Parolă puternică",
              badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200",
              barCls: "bg-emerald-500",
            };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allPasswordRulesValid) {
      if (pwd.next !== pwd.confirm) {
        toast("Parolele noi nu coincid.", "error");
      } else if (!differentFromCurrent) {
        toast("Parola nouă trebuie să fie diferită de parola curentă.", "error");
      } else {
        toast(
          "Completează toate cerințele de securitate pentru parola nouă.",
          "error",
        );
      }
      return;
    }
    setSavingPwd(true);
    try {
      await apiFetch("/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          current_password: pwd.current,
          new_password: pwd.next,
        }),
      });
      toast("Parola a fost actualizată cu succes!", "success");
      setPwd({ current: "", next: "", confirm: "" });
    } catch (err: unknown) {
      toast(
        err instanceof Error ? err.message : "Eroare la schimbarea parolei.",
        "error",
      );
    } finally {
      setSavingPwd(false);
    }
  };

  const handleRevokeSession = async (id: string) => {
    try {
      await apiFetch(`/users/me/sessions/${id}`, { method: "DELETE" });
      setSessions((cur) => cur.filter((s) => s.id !== id));
      toast("Sesiunea a fost revocată.", "success");
    } catch {
      toast("Eroare la revocarea sesiunii.", "error");
    }
  };

  const handleRevokeAllOther = async () => {
    try {
      await apiFetch("/users/me/sessions", { method: "DELETE" });
      setSessions((cur) => cur.filter((s) => s.is_current));
      toast("Toate celelalte dispozitive au fost deconectate.", "success");
    } catch {
      toast("Eroare la revocarea sesiunilor.", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Dark-Ocean Architectural Security Posture Banner */}
      <div className="relative overflow-hidden rounded-[28px] border border-[#14376b] bg-gradient-to-br from-[#05142c] via-[#081c3b] to-[#0f2d5e] p-6 text-white shadow-[0_24px_54px_-24px_rgba(8,28,59,0.65)] sm:p-7">
        <svg
          aria-hidden="true"
          viewBox="0 0 800 180"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <circle cx="710" cy="90" r="130" stroke="#38bdf8" strokeOpacity="0.35" strokeDasharray="4 6" />
          <circle cx="710" cy="90" r="82" stroke="#7dd3fc" strokeOpacity="0.25" />
          <path d="M-20 140 C 200 75, 420 165, 820 85" stroke="#38bdf8" strokeOpacity="0.35" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-sky-300">
              04 // CENTRU DE SECURITATE
            </span>
            <h2 className="m-0 mt-1 text-[23px] font-bold tracking-[-0.025em] text-white sm:text-[26px]">
              Protecția contului și autentificare
            </h2>
            <p className="m-0 mt-1 max-w-[520px] text-[13.5px] text-sky-100/75">
              Controlează autentificarea în doi pași, complexitatea parolei și
              dispozitivele conectate la contul tău Hotel Radu.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:shrink-0">
            <div className="rounded-2xl border border-white/14 bg-white/[0.07] px-3.5 py-2.5 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-200">
                <Lock className="h-3.5 w-3.5 text-emerald-300" />
                <span>Parolă</span>
              </div>
              <span className="mt-1 block text-[13px] font-bold text-white">
                Criptată
              </span>
            </div>

            <div className="rounded-2xl border border-white/14 bg-white/[0.07] px-3.5 py-2.5 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-200">
                <KeyRound className="h-3.5 w-3.5 text-sky-300" />
                <span>Coduri TOTP</span>
              </div>
              <span className="mt-1 block text-[13px] font-bold text-white">
                2FA disponibil
              </span>
            </div>

            <div className="rounded-2xl border border-white/14 bg-white/[0.07] px-3.5 py-2.5 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-200">
                <MonitorSmartphone className="h-3.5 w-3.5 text-sky-300" />
                <span>Dispozitive</span>
              </div>
              <span className="mt-1 block text-[13px] font-bold text-white tabular-nums">
                {loadingSessions ? "…" : `${sessions.length} active`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Two-Factor Authentication */}
      <TwoFactorSection />

      {/* 2. Password Update Matrix */}
      <ProfileSpotlightCard>
        <div className="mb-5 border-b border-[#e4edf8] pb-5">
          <p className="m-0 mb-1 text-xs font-bold text-[#0369a1]">
            Cheie de acces cont
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="m-0 text-[22px] font-bold leading-tight tracking-[-0.025em] text-[#081c3b] sm:text-[25px]">
              Schimbare parolă
            </h2>
            <span
              aria-hidden="true"
              className="hidden items-center gap-1.5 rounded-full border border-[#d2e4f6] bg-[#f4f9ff] px-3 py-0.5 md:inline-flex"
            >
              <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
                <path
                  d="M10 2.5 L16 5 V10 C16 14, 13.2 16.8, 10 18 C6.8 16.8, 4 14, 4 10 V5 Z"
                  stroke="#0284c7"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M7.5 10.2 L9.3 12 L13 8.2"
                  stroke="#0f2950"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                className="rotate-1 text-[19px] leading-none text-[#0f2950]"
                style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
              >
                Cont protejat
              </span>
            </span>
          </div>
          <p className="m-0 mt-1 text-[13.5px] leading-relaxed text-slate-600">
            Folosește o parolă puternică care respectă toți indicatorii de
            securitate de mai jos.
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#081c3b]">
                Parola curentă
              </label>
              <div className="relative">
                <input
                  type={showPwd.current ? "text" : "password"}
                  value={pwd.current}
                  onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
                  className={fieldCls}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPwd((s) => ({ ...s, current: !s.current }))
                  }
                  aria-label={
                    showPwd.current
                      ? "Ascunde parola curentă"
                      : "Arată parola curentă"
                  }
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border-none bg-transparent p-1 text-slate-400 transition-colors hover:text-[#0f2950]"
                >
                  {showPwd.current ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#081c3b]">
                Parola nouă
              </label>
              <div className="relative">
                <input
                  type={showPwd.next ? "text" : "password"}
                  value={pwd.next}
                  onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
                  className={`${fieldCls} ${
                    hasUnsupportedChars
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15"
                      : hasTypedNext && coreMetCount === 5
                        ? "border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/15"
                        : ""
                  }`}
                  placeholder="Ex: HotelRadu2026!"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => ({ ...s, next: !s.next }))}
                  aria-label={
                    showPwd.next ? "Ascunde parola nouă" : "Arată parola nouă"
                  }
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border-none bg-transparent p-1 text-slate-400 transition-colors hover:text-[#0f2950]"
                >
                  {showPwd.next ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#081c3b]">
                Confirmă parola nouă
              </label>
              <div className="relative">
                <input
                  type={showPwd.confirm ? "text" : "password"}
                  value={pwd.confirm}
                  onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
                  className={`${fieldCls} ${
                    hasTypedConfirm
                      ? passwordsMatch
                        ? "border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/15"
                        : "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15"
                      : ""
                  }`}
                  placeholder="Repetă parola nouă"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowPwd((s) => ({ ...s, confirm: !s.confirm }))
                  }
                  aria-label={
                    showPwd.confirm
                      ? "Ascunde confirmarea"
                      : "Arată confirmarea"
                  }
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border-none bg-transparent p-1 text-slate-400 transition-colors hover:text-[#0f2950]"
                >
                  {showPwd.confirm ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Live Password Strength & Rule Matrix */}
          <div className="space-y-3.5 rounded-2xl border border-[#dae7f6] bg-[#f6faff] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0284c7]" />
                <span className="text-[12px] font-bold text-[#081c3b]">
                  Matrice validare parolă nouă
                </span>
              </div>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${strengthMeta.badgeCls}`}
              >
                {strengthMeta.label}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((step) => {
                const active = !hasUnsupportedChars && step < coreMetCount;
                return (
                  <span
                    key={step}
                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                      hasUnsupportedChars && step === 0
                        ? "bg-rose-500"
                        : active
                          ? strengthMeta.barCls
                          : "bg-[#dce8f5]"
                    }`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-x-4 gap-y-2 pt-0.5 sm:grid-cols-2 lg:grid-cols-3">
              {passwordRules.map((rule) => (
                <div
                  key={rule.key}
                  className={`flex items-center gap-2 text-[12px] font-medium transition-colors ${
                    rule.error
                      ? "text-rose-600"
                      : rule.met
                        ? "text-emerald-700"
                        : "text-slate-500"
                  }`}
                >
                  {rule.error ? (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                  ) : rule.met ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  )}
                  <span>{rule.label}</span>
                </div>
              ))}

              <div
                className={`flex items-center gap-2 text-[12px] font-medium transition-colors ${
                  !hasTypedConfirm
                    ? "text-slate-500"
                    : passwordsMatch
                      ? "text-emerald-700"
                      : "text-rose-600"
                }`}
              >
                {!hasTypedConfirm ? (
                  <Circle className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                ) : passwordsMatch ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                )}
                <span>
                  {!hasTypedConfirm
                    ? "Confirmarea să coincidă"
                    : passwordsMatch
                      ? "Parolele noi coincid"
                      : "Parolele noi nu coincid"}
                </span>
              </div>

              {pwd.current.length > 0 && hasTypedNext && (
                <div
                  className={`flex items-center gap-2 text-[12px] font-medium transition-colors ${
                    differentFromCurrent ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {differentFromCurrent ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                  )}
                  <span>
                    {differentFromCurrent
                      ? "Diferită de parola curentă"
                      : "Trebuie să difere de parola curentă"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingPwd || !allPasswordRulesValid}
              className="inline-flex h-10 cursor-pointer items-center rounded-xl border-none bg-[#081c3b] px-5 text-[13px] font-semibold text-white shadow-[0_12px_24px_-10px_rgba(8,28,59,0.55)] transition-colors hover:bg-[#0284c7] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingPwd ? "Se actualizează…" : "Actualizează parola"}
            </button>
          </div>
        </form>
      </ProfileSpotlightCard>

      {/* 3. Connected Devices Radar */}
      <ActiveSessionsSection
        sessions={sessions}
        loadingSessions={loadingSessions}
        onRevokeSession={handleRevokeSession}
        onRevokeAllOther={handleRevokeAllOther}
      />
    </div>
  );
}
