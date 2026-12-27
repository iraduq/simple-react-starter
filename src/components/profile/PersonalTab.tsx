import { useEffect, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Bell,
  Camera,
  CheckCircle2,
  Circle,
  Download,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { isValidPhoneNumber, parsePhoneNumber } from "react-phone-number-input/max";
import type { SessionUser } from "../../lib/auth";
import { apiFetch } from "../../lib/api";
import { fetchSession, notifySessionChange } from "../../lib/auth";
import { downloadSafeGdprJson } from "../../lib/gdprExport";
import { getSavedCookieConsent } from "../CookieConsentBanner";
import { useToast } from "../Toast";
import { getInitials } from "../../types/profile";
import ProfileSpotlightCard from "./ProfileSpotlightCard";

interface PersonalTabProps {
  user: NonNullable<SessionUser>;
  setUser: (u: SessionUser) => void;
  onAvatarClick: () => void;
  onRemoveAvatar: () => void;
  uploadingAvatar: boolean;
}

interface PhoneChallenge {
  phone: string;
  challengeToken: string;
  maskedEmail: string;
}

const fieldCls =
  "w-full rounded-xl border border-[#cde0f3] bg-[#fbfdff] px-4 py-3 text-[13.5px] font-medium text-[#081c3b] outline-none transition focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-[#0284c7]/15";

export default function PersonalTab({
  user,
  setUser,
  onAvatarClick,
  onRemoveAvatar,
  uploadingAvatar,
}: PersonalTabProps) {
  const { toast } = useToast();
  const savedPhone = (user.phone || "").trim();
  const [form, setForm] = useState({
    first_name: user.first_name || "",
    last_name: user.last_name || "",
    phone: savedPhone,
  });
  const [saving, setSaving] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Email OTP verification state for phone number updates
  const [phoneChallenge, setPhoneChallenge] = useState<PhoneChallenge | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [requestingCode, setRequestingCode] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    setForm((prev) => ({
      first_name: prev.first_name || user.first_name || "",
      last_name: prev.last_name || user.last_name || "",
      phone: phoneChallenge ? prev.phone : prev.phone || (user.phone || ""),
    }));
  }, [user.first_name, user.last_name, user.phone, phoneChallenge]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const trimmedPhone = form.phone.trim();
  const hasTypedPhone = trimmedPhone.length > 0;
  const phoneAllowedChars = /^[\d+\s()-]+$/.test(trimmedPhone);
  const compactPhone = trimmedPhone.replace(/[\s()-]/g, "");
  const phoneHasPrefix =
    /^\+\d{2,}/.test(compactPhone) || /^0\d{2,}/.test(compactPhone);
  const parsedPhone =
    hasTypedPhone && phoneAllowedChars
      ? parsePhoneNumber(trimmedPhone, "RO")
      : undefined;
  const isPhoneFormatValid = Boolean(
    hasTypedPhone &&
      phoneAllowedChars &&
      isValidPhoneNumber(trimmedPhone, "RO") &&
      parsedPhone?.number,
  );
  const normalizedPhone = parsedPhone?.number || trimmedPhone;

  const phoneChanged = Boolean(trimmedPhone) && normalizedPhone !== savedPhone;
  const nameChanged =
    form.first_name.trim() !== (user.first_name || "").trim() ||
    form.last_name.trim() !== (user.last_name || "").trim();

  const phoneRules = [
    {
      key: "chars",
      label: "Doar cifre și prefix + (fără litere)",
      met: hasTypedPhone && phoneAllowedChars,
      error: hasTypedPhone && !phoneAllowedChars,
    },
    {
      key: "prefix",
      label: "Prefix internațional (+40…) sau 07…",
      met: hasTypedPhone && phoneHasPrefix,
      error:
        hasTypedPhone &&
        phoneAllowedChars &&
        compactPhone.length >= 2 &&
        !phoneHasPrefix,
    },
    {
      key: "telecom",
      label: "Număr valid (ex: +40721342256 sau 0721342256)",
      met: isPhoneFormatValid,
      error: hasTypedPhone && compactPhone.length >= 10 && !isPhoneFormatValid,
    },
    {
      key: "diff",
      label: savedPhone
        ? "Diferit de numărul salvat în cont"
        : "Necesită confirmare prin cod pe email",
      met: savedPhone ? phoneChanged : isPhoneFormatValid,
      error: Boolean(savedPhone && isPhoneFormatValid && !phoneChanged),
    },
  ];

  const phoneCoreMet = phoneRules.slice(0, 3).filter((r) => r.met).length;
  const phoneStatusBadge = !hasTypedPhone
    ? {
        label: "Introdu un număr",
        cls: "bg-slate-100 text-slate-500 border-slate-200",
        bar: "bg-slate-200",
      }
    : !phoneAllowedChars
      ? {
          label: "Caractere nepermise",
          cls: "bg-rose-50 text-rose-700 border-rose-200",
          bar: "bg-rose-500",
        }
      : !isPhoneFormatValid
        ? {
            label: "Format în curs de completare",
            cls: "bg-[#eef6ff] text-[#0369a1] border-[#bfd7f0]",
            bar: "bg-[#38bdf8]",
          }
        : !phoneChanged && savedPhone
          ? {
              label: `Număr actual (${normalizedPhone})`,
              cls: "bg-[#eef6ff] text-[#0369a1] border-[#bfd7f0]",
              bar: "bg-[#0284c7]",
            }
          : {
              label: `Format valid · ${normalizedPhone}`,
              cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
              bar: "bg-emerald-500",
            };

  const requestPhoneCode = async (targetPhone: string) => {
    const cleaned = targetPhone.trim();
    if (!cleaned) {
      toast("Introdu un număr de telefon valid.", "error");
      return;
    }
    setRequestingCode(true);
    try {
      const res = await apiFetch<{
        message: string;
        challenge_token: string;
        phone: string;
        masked_email: string;
      }>("/users/me/phone/request-code", {
        method: "POST",
        body: JSON.stringify({ phone: cleaned }),
      });
      setPhoneChallenge({
        phone: res.phone,
        challengeToken: res.challenge_token,
        maskedEmail: res.masked_email || user.email,
      });
      setForm((prev) => ({ ...prev, phone: res.phone }));
      setOtpCode("");
      setResendCooldown(30);
      toast(
        `Am trimis un cod de verificare pe ${res.masked_email || user.email}.`,
        "success",
      );
    } catch (err: unknown) {
      toast(
        err instanceof Error
          ? err.message
          : "Nu am putut trimite codul de verificare.",
        "error",
      );
    } finally {
      setRequestingCode(false);
    }
  };

  const handleVerifyPhoneCode = async () => {
    if (!phoneChallenge) return;
    const cleanedCode = otpCode.replace(/\D/g, "");
    if (cleanedCode.length !== 6) {
      toast("Introdu codul complet din 6 cifre primit pe email.", "error");
      return;
    }
    setVerifyingCode(true);
    try {
      const updated = await apiFetch<{ phone?: string | null }>(
        "/users/me/phone/verify",
        {
          method: "POST",
          body: JSON.stringify({
            phone: phoneChallenge.phone,
            code: cleanedCode,
            challenge_token: phoneChallenge.challengeToken,
          }),
        },
      );
      const verifiedPhone = updated?.phone || phoneChallenge.phone;
      setUser({ ...user, phone: verifiedPhone });
      setForm((prev) => ({ ...prev, phone: verifiedPhone }));
      setPhoneChallenge(null);
      setOtpCode("");
      setResendCooldown(0);
      await fetchSession(true);
      notifySessionChange();
      toast("Numărul de telefon a fost verificat și actualizat!", "success");
    } catch (err: unknown) {
      toast(
        err instanceof Error
          ? err.message
          : "Codul de verificare este incorect sau expirat.",
        "error",
      );
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (phoneChallenge && !nameChanged) {
      await handleVerifyPhoneCode();
      return;
    }

    if (phoneChanged && !isPhoneFormatValid) {
      toast(
        "Verifică indicatorii numărului de telefon înainte de a continua.",
        "error",
      );
      return;
    }

    if (!nameChanged && phoneChanged) {
      await requestPhoneCode(normalizedPhone);
      return;
    }

    setSaving(true);
    try {
      if (nameChanged || !phoneChanged) {
        await apiFetch("/users/me", {
          method: "PATCH",
          body: JSON.stringify({
            first_name: form.first_name.trim(),
            last_name: form.last_name.trim(),
          }),
        });
        setUser({
          ...user,
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
        });
        await fetchSession(true);
        notifySessionChange();
        if (!phoneChanged) {
          toast("Datele profilului au fost salvate!", "success");
        }
      }

      if (phoneChanged) {
        await requestPhoneCode(normalizedPhone);
      }
    } catch (err: unknown) {
      toast(
        err instanceof Error ? err.message : "Eroare la salvarea datelor.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const fullName =
    [form.first_name, form.last_name].filter(Boolean).join(" ") ||
    user.email.split("@")[0];

  // Live 5-factor profile completeness telemetry
  const completedFactors = [
    Boolean(form.first_name.trim()),
    Boolean(form.last_name.trim()),
    Boolean(user.email),
    Boolean(savedPhone),
    Boolean(user.avatar_url),
  ].filter(Boolean).length;
  const completenessPct = Math.round((completedFactors / 5) * 100);
  const compR = 25;
  const compCirc = 2 * Math.PI * compR;
  const compOffset = compCirc * (1 - completenessPct / 100);

  return (
    <ProfileSpotlightCard>
      <div className="space-y-6">
        {/* Top Architectural Header with Live Completeness Ring */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#e4edf8] pb-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 inline-flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                02 //
              </span>
              <span className="text-xs font-bold text-[#0369a1]">
                Identitate și date personale
              </span>
            </div>
            <h2 className="m-0 text-[24px] font-bold leading-tight tracking-[-0.025em] text-[#081c3b] sm:text-[28px]">
              Profilul tău la Hotel Radu
            </h2>
            <p className="m-0 mt-1 text-[14px] leading-relaxed text-slate-600">
              Actualizează datele folosite pe facturi, la recepție și în
              comunicările privind sejurul.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 self-start rounded-2xl border border-[#d6e6f6] bg-[#f5f9ff] px-4 py-2.5 sm:self-auto">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg viewBox="0 0 58 58" className="h-14 w-14 -rotate-90" aria-hidden="true">
                <circle
                  cx="29"
                  cy="29"
                  r={compR}
                  fill="none"
                  stroke="#dbe8f6"
                  strokeWidth="4"
                />
                <circle
                  cx="29"
                  cy="29"
                  r={compR}
                  fill="none"
                  stroke={completenessPct === 100 ? "#10b981" : "#0284c7"}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={compCirc}
                  strokeDashoffset={compOffset}
                />
              </svg>
              <span className="absolute font-mono text-[11px] font-bold text-[#081c3b] tabular-nums">
                {completenessPct}%
              </span>
            </div>
            <div>
              <span className="block text-[12px] font-bold text-[#081c3b]">
                Profil completat
              </span>
              <span className="block text-[11px] text-slate-500">
                {completedFactors} din 5 câmpuri active
              </span>
            </div>
          </div>
        </div>

        {/* Orbital Avatar & Verified Email Studio */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#d7e6f6] bg-gradient-to-r from-[#f4f9ff] via-white to-[#f4f9ff] p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onAvatarClick}
              disabled={uploadingAvatar}
              title="Încarcă fotografie de profil"
              className="group relative h-[76px] w-[76px] shrink-0 cursor-pointer rounded-full border-none bg-gradient-to-br from-[#38bdf8] via-[#0284c7] to-[#081c3b] p-[3px] shadow-[0_12px_28px_-10px_rgba(2,132,199,0.5)] transition-transform hover:scale-105 disabled:opacity-60"
            >
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#081c3b] text-[22px] font-bold text-white ring-2 ring-white">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(fullName)
                )}
              </div>
              <span className="absolute right-0 bottom-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#0284c7] text-white">
                <Camera className="h-3 w-3" />
              </span>
            </button>

            <div className="min-w-0">
              <p className="m-0 text-[15px] font-bold text-[#081c3b]">
                Fotografie de profil
              </p>
              <p className="m-0 mt-0.5 text-[12.5px] text-slate-500">
                JPG, PNG sau WebP — optimizată automat în format WebP de înaltă
                claritate.
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#c7dcf2] bg-[#eef6ff] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#081c3b]">
                <BadgeCheck className="h-3.5 w-3.5 text-[#0284c7]" />
                <span className="truncate">{user.email}</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onAvatarClick}
              disabled={uploadingAvatar}
              className="inline-flex h-10 cursor-pointer items-center rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white shadow-[0_10px_20px_-10px_rgba(8,28,59,0.5)] transition-colors hover:bg-[#0284c7] disabled:opacity-50"
            >
              {uploadingAvatar
                ? "Se optimizează…"
                : user.avatar_url
                  ? "Schimbă fotografia"
                  : "Încarcă fotografie"}
            </button>
            {user.avatar_url && (
              <button
                type="button"
                onClick={onRemoveAvatar}
                disabled={uploadingAvatar}
                className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-rose-200 bg-rose-50 px-4 text-[13px] font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
              >
                Șterge
              </button>
            )}
          </div>
        </div>

        {/* Personal Details Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#081c3b]">
                Prenume
              </label>
              <input
                type="text"
                value={form.first_name}
                onChange={(e) =>
                  setForm({ ...form, first_name: e.target.value })
                }
                className={fieldCls}
                placeholder="Ex: Andrei"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#081c3b]">
                Nume de familie
              </label>
              <input
                type="text"
                value={form.last_name}
                onChange={(e) =>
                  setForm({ ...form, last_name: e.target.value })
                }
                className={fieldCls}
                placeholder="Ex: Popescu"
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#081c3b]">
                Număr de telefon
              </label>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0284c7]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verificare securizată prin cod pe email
              </span>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => {
                  const nextPhone = e.target.value;
                  setForm({ ...form, phone: nextPhone });
                  if (
                    phoneChallenge &&
                    nextPhone.trim() !== phoneChallenge.phone
                  ) {
                    setPhoneChallenge(null);
                    setOtpCode("");
                  }
                }}
                className={`${fieldCls} ${
                  hasTypedPhone && !phoneAllowedChars
                    ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/15"
                    : isPhoneFormatValid
                      ? "border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/15"
                      : ""
                }`}
                placeholder="+40 721 342 256"
              />
              {phoneChanged && !phoneChallenge && (
                <button
                  type="button"
                  onClick={() => void requestPhoneCode(normalizedPhone)}
                  disabled={requestingCode || !isPhoneFormatValid}
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#bfd7f0] bg-[#eef6ff] px-4 text-[13px] font-semibold text-[#081c3b] transition-colors hover:border-[#0284c7] hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Mail className="h-4 w-4 text-[#0284c7]" />
                  <span>
                    {requestingCode ? "Se trimite…" : "Trimite cod pe email"}
                  </span>
                </button>
              )}
            </div>

            {/* Live Phone Validation Telemetry */}
            {!phoneChallenge && (
              <div className="space-y-3 rounded-2xl border border-[#dae7f6] bg-[#f6faff] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[#0284c7]" />
                    <span className="text-[12px] font-bold text-[#081c3b]">
                      Validare număr de telefon
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${phoneStatusBadge.cls}`}
                  >
                    {phoneStatusBadge.label}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {[0, 1, 2].map((step) => {
                    const active = phoneAllowedChars && step < phoneCoreMet;
                    return (
                      <span
                        key={step}
                        className={`h-1.5 rounded-full transition-colors duration-300 ${
                          hasTypedPhone && !phoneAllowedChars && step === 0
                            ? "bg-rose-500"
                            : active
                              ? phoneStatusBadge.bar
                              : "bg-[#dce8f5]"
                        }`}
                      />
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
                  {phoneRules.map((rule) => (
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
                </div>
              </div>
            )}

            {phoneChallenge && (
              <div className="space-y-4 rounded-2xl border border-[#b9d6f2] bg-[#eef6ff]/80 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#c5ddf4] bg-white text-[#0284c7] shadow-2xs">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="m-0 text-[13.5px] font-bold text-[#081c3b]">
                      Confirmă codul trimis pe email
                    </p>
                    <p className="m-0 mt-0.5 text-[12.5px] leading-relaxed text-slate-600">
                      Am trimis un cod din 6 cifre la{" "}
                      <strong className="text-[#081c3b]">
                        {phoneChallenge.maskedEmail}
                      </strong>{" "}
                      pentru actualizarea numărului la{" "}
                      <strong className="text-[#0369a1]">
                        {phoneChallenge.phone}
                      </strong>
                      .
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) =>
                      setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void handleVerifyPhoneCode();
                      }
                    }}
                    placeholder="000000"
                    aria-label="Cod de verificare din 6 cifre"
                    className="h-10 rounded-xl border border-[#bdd8f2] bg-white px-4 text-center font-mono text-[17px] font-extrabold tracking-[0.32em] text-[#081c3b] outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 sm:w-44"
                  />
                  <button
                    type="button"
                    onClick={() => void handleVerifyPhoneCode()}
                    disabled={verifyingCode || otpCode.length !== 6}
                    className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border-none bg-[#081c3b] px-5 text-[13px] font-semibold text-white transition hover:bg-[#0284c7] disabled:opacity-50"
                  >
                    {verifyingCode ? "Se verifică…" : "Confirmă numărul"}
                  </button>
                  <div className="flex items-center gap-2 sm:ml-auto">
                    <button
                      type="button"
                      onClick={() =>
                        void requestPhoneCode(phoneChallenge.phone)
                      }
                      disabled={requestingCode || resendCooldown > 0}
                      className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-[#c7dcf2] bg-white px-3.5 text-[12.5px] font-semibold text-[#081c3b] transition hover:bg-[#f5f9ff] disabled:opacity-50"
                    >
                      {resendCooldown > 0
                        ? `Retrimite (${resendCooldown}s)`
                        : "Retrimite codul"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneChallenge(null);
                        setOtpCode("");
                        setForm((prev) => ({ ...prev, phone: savedPhone }));
                      }}
                      className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-transparent bg-transparent px-3 text-[12.5px] font-semibold text-slate-500 transition hover:bg-white/70"
                    >
                      Anulează
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={
                saving || requestingCode || (phoneChanged && !isPhoneFormatValid)
              }
              className="inline-flex h-10 cursor-pointer items-center rounded-xl border-none bg-[#081c3b] px-5 text-[13px] font-semibold text-white shadow-[0_12px_24px_-10px_rgba(8,28,59,0.55)] transition-colors hover:bg-[#0284c7] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Se salvează…"
                : requestingCode
                  ? "Se trimite codul…"
                  : phoneChanged && !phoneChallenge
                    ? "Trimite cod de confirmare"
                    : "Salvează modificările"}
            </button>
          </div>
        </form>

        {/* Preferințe și confidențialitate GDPR */}
        <div className="space-y-3.5 border-t border-[#e4edf8] pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dae7f6] bg-[#f6faff] px-4.5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d2e3f5] bg-white text-[#0284c7]">
                <Bell className="h-4 w-4" />
              </span>
              <div>
                <p className="m-0 text-[13.5px] font-bold text-[#081c3b]">
                  Notificări SMS și WhatsApp
                </p>
                <p className="m-0 text-[12px] text-slate-500">
                  Confirmări de rezervare, cod PIN Smart Lock și informații de
                  sosire.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setNotificationsEnabled((v) => !v);
                toast(
                  "Preferințele de notificare au fost actualizate.",
                  "success",
                );
              }}
              aria-label="Comută notificări"
              className={`h-6 w-11 shrink-0 cursor-pointer rounded-full border-none p-0.5 transition-colors ${
                notificationsEnabled ? "bg-[#0284c7]" : "bg-slate-300"
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  notificationsEnabled ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#dae7f6] bg-white px-4.5 py-3.5 sm:flex-row sm:items-center">
            <p className="m-0 text-[12.5px] text-slate-600">
              Datele contului tău sunt protejate conform normelor{" "}
              <strong className="text-[#081c3b]">GDPR</strong>. Poți descărca
              oricând o copie completă în format JSON.
            </p>
            <button
              type="button"
              onClick={() => {
                downloadSafeGdprJson(user, {
                  filename: "date-personale-gdpr-hotel-radu.json",
                  cookiePreferences: getSavedCookieConsent(),
                });
                toast(
                  "Datele personale GDPR au fost exportate cu succes.",
                  "success",
                );
              }}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#c7dcf2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7] hover:bg-[#f0f7ff]"
            >
              <Download className="h-4 w-4 text-[#0284c7]" />
              <span>Export GDPR</span>
            </button>
          </div>
        </div>
      </div>
    </ProfileSpotlightCard>
  );
}
