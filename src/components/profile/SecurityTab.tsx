import { useState, useEffect } from "react";
import { CheckCircle2, Circle, AlertCircle, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { type SessionUser } from "../../lib/auth";
import { useToast } from "../Toast";
import type { SessionItem } from "../../types/profile";
import ActiveSessionsSection from "./ActiveSessionsSection";
import TwoFactorSection from "./TwoFactorSection";

const fieldCls =
  "w-full px-4 py-3 pr-11 rounded-xl border border-slate-200/90 bg-white text-[13.5px] text-[#0f2950] outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15";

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
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false });
  const [savingPwd, setSavingPwd] = useState(false);

  const loadSessions = () => {
    setLoadingSessions(true);
    apiFetch<SessionItem[]>("/users/me/sessions")
      .then((d: any) => setSessions(Array.isArray(d) ? d : []))
      .catch(() => setSessions([]))
      .finally(() => setLoadingSessions(false));
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const hasTypedNext = pwd.next.length > 0;
  const hasTypedConfirm = pwd.confirm.length > 0;
  const hasUnsupportedChars = hasTypedNext && !ALLOWED_PASSWORD_CHARS.test(pwd.next);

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
  const passwordsMatch = hasTypedNext && hasTypedConfirm && pwd.next === pwd.confirm;
  const differentFromCurrent = !pwd.current || pwd.next !== pwd.current;
  const allPasswordRulesValid =
    passwordRules.every((r) => r.met) && passwordsMatch && differentFromCurrent && pwd.current.length > 0;

  const strengthMeta = !hasTypedNext
    ? { label: "Introdu parola nouă", badgeCls: "bg-slate-100 text-slate-500 border-slate-200", barCls: "bg-slate-200" }
    : hasUnsupportedChars
    ? { label: "Caractere nepermise", badgeCls: "bg-rose-50 text-rose-700 border-rose-200", barCls: "bg-rose-500" }
    : coreMetCount <= 2
    ? { label: "Parolă slabă", badgeCls: "bg-rose-50 text-rose-700 border-rose-200", barCls: "bg-rose-500" }
    : coreMetCount <= 4
    ? { label: "Aproape gata", badgeCls: "bg-amber-50 text-amber-700 border-amber-200", barCls: "bg-amber-500" }
    : { label: "Parolă puternică", badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200", barCls: "bg-emerald-500" };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allPasswordRulesValid) {
      if (pwd.next !== pwd.confirm) {
        toast("Parolele noi nu coincid.", "error");
      } else if (!differentFromCurrent) {
        toast("Parola nouă trebuie să fie diferită de parola curentă.", "error");
      } else {
        toast("Completează toate cerințele de securitate pentru parola nouă.", "error");
      }
      return;
    }
    setSavingPwd(true);
    try {
      await apiFetch("/users/me", {
        method: "PATCH",
        body: JSON.stringify({ current_password: pwd.current, new_password: pwd.next }),
      });
      toast("Parola a fost actualizată cu succes!", "success");
      setPwd({ current: "", next: "", confirm: "" });
    } catch (err: any) {
      toast(err?.message || "Eroare la schimbarea parolei.", "error");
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
      <TwoFactorSection />
      <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_18px_42px_-24px_rgba(8,28,59,0.16)] border border-[#c7dbf0]">
        <div className="pb-5 border-b border-[#e2ebf5] mb-5">
          <p className="text-xs font-bold text-[#0369a1] m-0 mb-1">
            Securitate cont
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="tracking-[-0.02em] text-[24px] sm:text-[28px] font-bold text-[#081c3b] leading-tight m-0">
              Schimbare parolă
            </h2>
            <span
              aria-hidden="true"
              className="hidden md:inline-flex items-center gap-1.5"
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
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
                className="text-[20px] text-[#0f2950] rotate-1"
                style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
              >
                Cont protejat
              </span>
            </span>
          </div>
          <p className="text-[14px] text-slate-600 mt-1 leading-relaxed m-0">
            Folosește o parolă puternică care respectă toți indicatorii de securitate de mai jos.
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">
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
                  onClick={() => setShowPwd((s) => ({ ...s, current: !s.current }))}
                  aria-label={showPwd.current ? "Ascunde parola curentă" : "Arată parola curentă"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0f2950] transition-colors bg-transparent border-none p-1 cursor-pointer"
                >
                  {showPwd.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">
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
                  aria-label={showPwd.next ? "Ascunde parola nouă" : "Arată parola nouă"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0f2950] transition-colors bg-transparent border-none p-1 cursor-pointer"
                >
                  {showPwd.next ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">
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
                  onClick={() => setShowPwd((s) => ({ ...s, confirm: !s.confirm }))}
                  aria-label={showPwd.confirm ? "Ascunde confirmarea" : "Arată confirmarea"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0f2950] transition-colors bg-transparent border-none p-1 cursor-pointer"
                >
                  {showPwd.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Live Password Requirements & Strength Panel */}
          <div className="rounded-2xl bg-slate-50/85 border border-slate-200/85 p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0284c7]" />
                <span className="text-[12px] font-bold text-[#0f2950]">
                  Cerințe pentru parola nouă
                </span>
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${strengthMeta.badgeCls}`}
              >
                {strengthMeta.label}
              </span>
            </div>

            {/* 5-segment progress bar */}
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
                        : "bg-slate-200"
                    }`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2 pt-0.5">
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
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  ) : rule.met ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                  )}
                  <span>{rule.label}</span>
                </div>
              ))}

              {/* Match check */}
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
                    ? "Parolele noi coincid"
                    : "Parolele noi nu coincid"}
                </span>
              </div>

              {/* Different from current check */}
              {pwd.current.length > 0 && hasTypedNext && (
                <div
                  className={`flex items-center gap-2 text-[12px] font-medium transition-colors ${
                    differentFromCurrent ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {differentFromCurrent ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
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
              className="inline-flex h-10 items-center px-5 rounded-xl bg-[#081c3b] hover:bg-[#0284c7] text-white text-[13px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer border-none"
            >
              {savingPwd ? "Se actualizează..." : "Actualizează parola"}
            </button>
          </div>
        </form>
      </div>

      <ActiveSessionsSection
        sessions={sessions}
        loadingSessions={loadingSessions}
        onRevokeSession={handleRevokeSession}
        onRevokeAllOther={handleRevokeAllOther}
      />
    </div>
  );
}
