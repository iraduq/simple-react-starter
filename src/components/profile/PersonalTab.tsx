import { useEffect, useState } from "react";
import { AlertCircle, Bell, CheckCircle2, Circle, Download, Mail, Phone, ShieldCheck } from "lucide-react";
import { isValidPhoneNumber, parsePhoneNumber } from "react-phone-number-input/max";
import type { SessionUser } from "../../lib/auth";
import { apiFetch } from "../../lib/api";
import { fetchSession, notifySessionChange } from "../../lib/auth";
import { downloadSafeGdprJson } from "../../lib/gdprExport";
import { getSavedCookieConsent } from "../CookieConsentBanner";
import { useToast } from "../Toast";
import { getInitials } from "../../types/profile";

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
  "w-full px-4 py-3 rounded-xl border border-slate-200/90 bg-white text-[13.5px] text-[#0f2950] outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15";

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
  const phoneHasPrefix = /^\+\d{2,}/.test(compactPhone) || /^0\d{2,}/.test(compactPhone);
  const parsedPhone =
    hasTypedPhone && phoneAllowedChars ? parsePhoneNumber(trimmedPhone, "RO") : undefined;
  const isPhoneFormatValid = Boolean(
    hasTypedPhone &&
      phoneAllowedChars &&
      isValidPhoneNumber(trimmedPhone, "RO") &&
      parsedPhone?.number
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
      error: hasTypedPhone && phoneAllowedChars && compactPhone.length >= 2 && !phoneHasPrefix,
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
    ? { label: "Introdu un număr", cls: "bg-slate-100 text-slate-500 border-slate-200", bar: "bg-slate-200" }
    : !phoneAllowedChars
    ? { label: "Caractere nepermise", cls: "bg-rose-50 text-rose-700 border-rose-200", bar: "bg-rose-500" }
    : !isPhoneFormatValid
    ? { label: "Format incomplet", cls: "bg-amber-50 text-amber-700 border-amber-200", bar: "bg-amber-500" }
    : !phoneChanged && savedPhone
    ? { label: `Număr actual (${normalizedPhone})`, cls: "bg-sky-50 text-[#0369a1] border-sky-200", bar: "bg-[#0284c7]" }
    : { label: `Format valid · ${normalizedPhone}`, cls: "bg-emerald-50 text-emerald-700 border-emerald-200", bar: "bg-emerald-500" };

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
        "success"
      );
    } catch (err: any) {
      toast(err?.message || "Nu am putut trimite codul de verificare.", "error");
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
      const updated = await apiFetch<{ phone?: string | null }>("/users/me/phone/verify", {
        method: "POST",
        body: JSON.stringify({
          phone: phoneChallenge.phone,
          code: cleanedCode,
          challenge_token: phoneChallenge.challengeToken,
        }),
      });
      const verifiedPhone = updated?.phone || phoneChallenge.phone;
      setUser({ ...user, phone: verifiedPhone });
      setForm((prev) => ({ ...prev, phone: verifiedPhone }));
      setPhoneChallenge(null);
      setOtpCode("");
      setResendCooldown(0);
      await fetchSession(true);
      notifySessionChange();
      toast("Numărul de telefon a fost verificat și actualizat!", "success");
    } catch (err: any) {
      toast(err?.message || "Codul de verificare este incorect sau expirat.", "error");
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
      toast("Verifică indicatorii numărului de telefon înainte de a continua.", "error");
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
    } catch (err: any) {
      toast(err?.message || "Eroare la salvarea datelor.", "error");
    } finally {
      setSaving(false);
    }
  };

  const fullName =
    [form.first_name, form.last_name].filter(Boolean).join(" ") ||
    user.email.split("@")[0];

  return (
    <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_20px_50px_-28px_rgba(8,28,59,0.14)] border border-[#dce6f2] space-y-6">
      <div className="pb-5 border-b border-slate-100">
        <p className="text-xs font-semibold text-[#0284c7] m-0 mb-1">
          Date personale
        </p>
        <h2 className="tracking-[-0.02em] text-[22px] sm:text-[26px] font-bold text-[#081c3b] leading-tight m-0">
          Profilul tău la Hotel Radu
        </h2>
        <p className="text-[13.5px] text-slate-500 mt-1 leading-relaxed m-0">
          Actualizează datele de contact și fotografia afișată pe contul tău de oaspete.
        </p>
      </div>

      {/* Avatar uploader */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 p-4 sm:p-5 rounded-2xl bg-[#f5f8fc] border border-[#dce6f2]">
        <button
          type="button"
          onClick={onAvatarClick}
          disabled={uploadingAvatar}
          title="Încarcă fotografie de profil"
          className="group relative w-18 h-18 rounded-full p-[3px] bg-gradient-to-br from-[#081c3b] via-[#133466] to-[#0284c7] shrink-0 shadow-sm cursor-pointer border-none transition-transform hover:scale-105 disabled:opacity-60"
        >
          <div className="w-full h-full rounded-full bg-[#081c3b] overflow-hidden flex items-center justify-center text-[22px] font-bold text-white ring-2 ring-white">
            {user.avatar_url ? (
              <img src={user.avatar_url} alt={fullName} className="w-full h-full object-cover" />
            ) : (
              getInitials(fullName)
            )}
          </div>
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-bold text-[#081c3b] m-0">Fotografie de profil</p>
          <p className="text-[12px] text-slate-500 mt-0.5 m-0">
            Orice imagine (JPG, PNG, WebP) — compresată automat în format WebP.
          </p>
          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={onAvatarClick}
              disabled={uploadingAvatar}
              className="inline-flex h-10 items-center px-4 rounded-xl bg-[#081c3b] hover:bg-[#0284c7] text-white text-[13px] font-semibold transition-colors disabled:opacity-50 cursor-pointer border-none"
            >
              {uploadingAvatar ? "Se optimizează…" : user.avatar_url ? "Schimbă fotografia" : "Încarcă fotografie"}
            </button>
            {user.avatar_url && (
              <button
                type="button"
                onClick={onRemoveAvatar}
                disabled={uploadingAvatar}
                className="inline-flex h-10 items-center px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[13px] font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                Șterge
              </button>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1.5">
              Prenume
            </label>
            <input
              type="text"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className={fieldCls}
              placeholder="Ex: Andrei"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1.5">
              Nume de familie
            </label>
            <input
              type="text"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className={fieldCls}
              placeholder="Ex: Popescu"
              required
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-600">
              Număr de telefon
            </label>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0284c7]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verificare prin cod pe email
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => {
                const nextPhone = e.target.value;
                setForm({ ...form, phone: nextPhone });
                if (phoneChallenge && nextPhone.trim() !== phoneChallenge.phone) {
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
                onClick={() => requestPhoneCode(normalizedPhone)}
                disabled={requestingCode || !isPhoneFormatValid}
                className="shrink-0 px-4 h-[46px] rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-[#0369a1] text-[12.5px] font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                {requestingCode ? "Se trimite..." : "Trimite cod pe email"}
              </button>
            )}
          </div>

          {/* Live Phone Validation Indicators */}
          {!phoneChallenge && (
            <div className="rounded-2xl bg-slate-50/85 border border-slate-200/85 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#0284c7]" />
                  <span className="text-[12px] font-bold text-[#0f2950]">
                    Validare număr de telefon
                  </span>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${phoneStatusBadge.cls}`}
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
                          : "bg-slate-200"
                      }`}
                    />
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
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
                      <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    ) : rule.met ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                    )}
                    <span>{rule.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {phoneChallenge && (
            <div className="rounded-2xl bg-sky-50/85 border border-sky-200/90 p-4 sm:p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-sky-200/90 text-[#0284c7] flex items-center justify-center shrink-0 shadow-xs">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold text-[#0f2950] m-0">
                    Confirmă codul trimis pe email
                  </p>
                  <p className="text-[12.5px] text-slate-600 mt-0.5 leading-relaxed m-0">
                    Am trimis un cod de 6 cifre la{" "}
                    <strong className="text-[#0f2950]">{phoneChallenge.maskedEmail}</strong> pentru a
                    actualiza numărul la{" "}
                    <strong className="text-[#0369a1]">{phoneChallenge.phone}</strong>.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleVerifyPhoneCode();
                    }
                  }}
                  placeholder="000000"
                  aria-label="Cod de verificare din 6 cifre"
                  className="sm:w-44 px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-center font-mono text-[18px] font-extrabold tracking-[0.35em] text-[#081c3b] outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20"
                />
                <button
                  type="button"
                  onClick={handleVerifyPhoneCode}
                  disabled={verifyingCode || otpCode.length !== 6}
                  className="px-5 h-[46px] rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] text-white text-[12.5px] font-bold shadow-[0_10px_22px_-10px_rgba(2,132,199,0.55)] transition-all disabled:opacity-50 cursor-pointer border-none"
                >
                  {verifyingCode ? "Se verifică..." : "Confirmă numărul"}
                </button>
                <div className="flex items-center gap-2 sm:ml-auto">
                  <button
                    type="button"
                    onClick={() => requestPhoneCode(phoneChallenge.phone)}
                    disabled={requestingCode || resendCooldown > 0}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0f2950] text-[12px] font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {resendCooldown > 0 ? `Retrimite (${resendCooldown}s)` : "Retrimite codul"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneChallenge(null);
                      setOtpCode("");
                      setForm((prev) => ({ ...prev, phone: savedPhone }));
                    }}
                    className="px-3 py-2 rounded-xl border border-transparent hover:bg-slate-200/60 text-slate-500 text-[12px] font-semibold transition-colors cursor-pointer bg-transparent"
                  >
                    Anulează
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving || requestingCode || (phoneChanged && !isPhoneFormatValid)}
            className="inline-flex h-10 items-center px-5 rounded-xl bg-[#081c3b] hover:bg-[#0284c7] text-white text-[13px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer border-none"
          >
            {saving
              ? "Se salvează..."
              : requestingCode
              ? "Se trimite codul..."
              : phoneChanged && !phoneChallenge
              ? "Trimite cod de confirmare"
              : "Salvează modificările"}
          </button>
        </div>
      </form>

      {/* Preferințe și confidențialitate GDPR */}
      <div className="border-t border-[#eef3f9] pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e2ebf5] bg-[#f8fbff] px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-white text-[#0284c7]">
              <Bell className="h-4 w-4" />
            </span>
            <div>
              <p className="m-0 text-[13.5px] font-semibold text-[#081c3b]">
                Notificări SMS și WhatsApp
              </p>
              <p className="m-0 text-[12px] text-slate-500">
                Confirmări de rezervare, cod PIN Smart Lock și informații de sosire.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setNotificationsEnabled((v) => !v);
              toast("Preferințele de notificare au fost actualizate.", "success");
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

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#e2ebf5] bg-white px-4 py-3.5 sm:flex-row sm:items-center">
          <p className="m-0 text-[12.5px] text-slate-500">
            Datele contului tău sunt protejate conform normelor{" "}
            <strong className="text-[#081c3b]">GDPR</strong>. Poți descărca oricând o copie completă.
          </p>
          <button
            type="button"
            onClick={() => {
              downloadSafeGdprJson(user, {
                filename: "date-personale-gdpr-hotel-radu.json",
                cookiePreferences: getSavedCookieConsent(),
              });
              toast("Datele personale GDPR au fost exportate cu succes.", "success");
            }}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7]/45 hover:bg-[#f5f8fc]"
          >
            <Download className="h-4 w-4 text-[#0284c7]" />
            <span>Export GDPR</span>
          </button>
        </div>
      </div>
    </div>
  );
}
