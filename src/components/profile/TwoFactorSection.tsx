import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import { Alert, Banner } from "../feedback";
import OtpCodeBoxes from "../auth/OtpCodeBoxes";
import ProfileSpotlightCard from "./ProfileSpotlightCard";

type Status = {
  enabled: boolean;
  required: boolean;
  recovery_codes_left: number;
  has_password?: boolean;
};
type Setup = { secret: string; otpauth_uri: string; qr: string };

const fieldCls =
  "w-full rounded-xl border border-[#cde0f3] bg-[#fbfdff] px-4 py-3 text-[13.5px] font-medium text-[#081c3b] outline-none transition focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-[#0284c7]/15";
const primaryCls =
  "inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border-0 bg-[#081c3b] px-5 text-[13px] font-semibold text-white shadow-[0_10px_20px_-10px_rgba(8,28,59,0.5)] transition-colors hover:bg-[#0284c7] disabled:opacity-50";
const quietCls =
  "inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-[#c7dcf2] bg-white px-5 text-[13px] font-semibold text-[#081c3b] transition-colors hover:border-[#0284c7] hover:bg-[#f0f7ff] disabled:opacity-50";

/** Autentificare în doi pași: activare cu aplicație (QR), coduri de rezervă, dezactivare. */
export default function TwoFactorSection() {
  const { toast } = useToast();
  const [status, setStatus] = useState<Status | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [disabling, setDisabling] = useState(false);
  const [recovery, setRecovery] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoadingStatus(true);
    setStatusError(null);
    try {
      const data = await apiFetch<Status>("/auth/2fa/status");
      setStatus(data);
    } catch (err: unknown) {
      setStatus(null);
      setStatusError(humanizeError(err, "profile").message);
    } finally {
      setLoadingStatus(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (action: () => Promise<void>, fallback: string) => {
    setBusy(true);
    try {
      await action();
    } catch (err: unknown) {
      toast(humanizeError(err, "profile").message || fallback, "error");
    } finally {
      setBusy(false);
    }
  };

  const start = () =>
    run(async () => {
      setSetup(await apiFetch<Setup>("/auth/2fa/setup", { method: "POST" }));
      setCode("");
    }, "Nu am putut porni configurarea.");

  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    return run(async () => {
      const res = await apiFetch<{ recovery_codes: string[] }>(
        "/auth/2fa/enable",
        {
          method: "POST",
          body: JSON.stringify({ code: code.trim() }),
        },
      );
      setRecovery(res.recovery_codes);
      setSetup(null);
      setCode("");
      await load();
      toast("Autentificarea în doi pași este activă.", "success");
    }, "Cod invalid sau expirat.");
  };

  const turnOff = (e: React.FormEvent) => {
    e.preventDefault();
    return run(async () => {
      await apiFetch("/auth/2fa/disable", {
        method: "POST",
        body: JSON.stringify({
          password: status?.has_password === false ? "" : password,
          code: code.trim(),
        }),
      });
      setDisabling(false);
      setPassword("");
      setCode("");
      await load();
      toast(
        "Autentificarea în doi pași a fost dezactivată. Poți șterge acum manual intrarea Hotel Radu din Google Authenticator.",
        "success",
        { title: "2FA dezactivat", duration: 6500 },
      );
    }, "Parola sau codul nu sunt corecte.");
  };

  if (loadingStatus) {
    return (
      <section
        aria-label="Autentificare în doi pași"
        role="status"
        className="animate-pulse rounded-[30px] border border-[#c7dbf0] bg-white p-6 sm:p-8"
      >
        <div className="mb-3 h-5 w-52 rounded-lg bg-slate-200" />
        <div className="mb-5 h-4 w-80 max-w-full rounded bg-slate-100" />
        <div className="h-10 w-32 rounded-xl bg-slate-200" />
      </section>
    );
  }

  if (statusError || !status) {
    return (
      <section aria-label="Autentificare în doi pași">
        <Banner
          variant="error"
          title="Autentificare în doi pași (2FA)"
          message={
            statusError ||
            "Nu am putut verifica starea autentificării în doi pași."
          }
          action={{ label: "Încearcă din nou", onClick: () => void load() }}
        />
      </section>
    );
  }

  return (
    <section aria-label="Autentificare în doi pași">
      <ProfileSpotlightCard>
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#e4edf8] pb-5">
          <div className="flex min-w-0 items-start gap-3.5">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                status.enabled
                  ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                  : "border-[#c4daf1] bg-[#eef6ff] text-[#0284c7]"
              }`}
            >
              {status.enabled ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <ShieldAlert className="h-5 w-5" />
              )}
            </span>
            <div className="min-w-0">
              <p className="m-0 mb-0.5 text-xs font-bold text-[#0369a1]">
                Protecție suplimentară TOTP
              </p>
              <h2 className="m-0 text-[22px] font-bold leading-tight tracking-[-0.025em] text-[#081c3b] sm:text-[25px]">
                Autentificare în doi pași
              </h2>
              <p className="m-0 mt-1 text-[13.5px] leading-relaxed text-slate-600">
                {status.enabled
                  ? `Activă. Mai ai ${status.recovery_codes_left} coduri de rezervă.`
                  : "La fiecare autentificare ți se cere și un cod de 6 cifre din aplicația de pe telefon (Google Authenticator, Authy, 1Password)."}
              </p>
            </div>
          </div>
          <span
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${
              status.enabled
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-[#d4e4f5] bg-[#f4f9ff] text-slate-600"
            }`}
          >
            {status.enabled ? "Activă" : "Inactivă"}
          </span>
        </div>

        {recovery && (
          <Alert
            variant="warning"
            badgeText="Coduri unice"
            title="Salvează codurile de rezervă acum"
            message="Păstrează-le într-un loc sigur — nu le vei mai putea vedea după ce închizi această casetă."
            className="mb-4"
            action={{
              label: "Copiază toate codurile",
              onClick: () => {
                void navigator.clipboard?.writeText(recovery.join("\n"));
                toast("Codurile de rezervă au fost copiate.", "success", {
                  title: "Coduri copiate",
                });
              },
            }}
            secondaryAction={{
              label: "Le-am salvat",
              onClick: () => setRecovery(null),
            }}
            extra={
              <ul className="mt-1 mb-0 grid list-none grid-cols-2 gap-2 rounded-xl border border-[#c7dcf2] bg-white p-3 font-mono text-[13.5px] text-[#0f2950]">
                {recovery.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            }
          />
        )}

        {!status.enabled && !setup && (
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#c7dcf2] bg-[#f4f9ff] p-4.5 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="m-0 text-[13.5px] font-bold text-[#081c3b]">
                {status.required
                  ? "Activare necesară pentru administrare"
                  : "Configurează autentificarea în doi pași"}
              </p>
              <p className="m-0 mt-0.5 text-[12.5px] leading-relaxed text-slate-600">
                {status.required
                  ? "Contul tău de administrare necesită 2FA activ pentru a accesa cheile secrete și setările serverului."
                  : "Protejează contul cu coduri temporare de 6 cifre generate pe telefonul tău."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void start()}
              disabled={busy}
              className={`${primaryCls} shrink-0`}
            >
              Activează
            </button>
          </div>
        )}

        {setup && (
          <form
            onSubmit={confirm}
            className="grid items-start gap-5 rounded-2xl border border-[#d6e6f6] bg-[#f6faff] p-4.5 sm:grid-cols-[auto_1fr]"
          >
            <img
              src={setup.qr}
              alt="Cod QR pentru aplicația de autentificare"
              width={168}
              height={168}
              className="rounded-2xl border border-[#c7dcf2] bg-white p-2 shadow-2xs"
            />
            <div className="space-y-3">
              <p className="m-0 text-[13px] leading-relaxed text-slate-600">
                Scanează codul în aplicație sau introdu manual cheia{" "}
                <span className="rounded-md bg-white px-2 py-0.5 font-mono font-bold break-all text-[#081c3b] ring-1 ring-[#c7dcf2]">
                  {setup.secret}
                </span>
                , apoi scrie codul generat.
              </p>
              <div className="max-w-sm">
                <OtpCodeBoxes
                  label="Cod din aplicație"
                  value={code}
                  onChange={setCode}
                  disabled={busy}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={busy || code.trim().length < 6}
                  className={primaryCls}
                >
                  Confirmă și activează
                </button>
                <button
                  type="button"
                  onClick={() => setSetup(null)}
                  className={quietCls}
                >
                  Renunță
                </button>
              </div>
            </div>
          </form>
        )}

        {status.enabled && !disabling && (
          <div>
            <button
              type="button"
              onClick={() => setDisabling(true)}
              className={quietCls}
            >
              Dezactivează
            </button>
          </div>
        )}

        {status.enabled && disabling && (
          <form
            onSubmit={turnOff}
            className="space-y-3.5 rounded-2xl border border-[#d6e6f6] bg-[#f6faff] p-4.5"
          >
            <p className="m-0 text-[12.5px] text-slate-600">
              Introdu{" "}
              {status.has_password === false ? "" : "parola contului și "}un cod
              nou din aplicația de autentificare (dacă tocmai l-ai folosit la
              autentificare, așteaptă următorul cod de 30s) sau un cod de
              rezervă.
            </p>
            <div
              className={`grid gap-3 ${
                status.has_password === false
                  ? "max-w-sm grid-cols-1"
                  : "sm:grid-cols-2"
              }`}
            >
              {status.has_password !== false && (
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Parola ta"
                  aria-label="Parola ta"
                  autoComplete="current-password"
                  className={fieldCls}
                  required
                />
              )}
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Cod din aplicație sau de rezervă"
                aria-label="Cod din aplicație sau de rezervă"
                className={fieldCls}
                required
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={busy} className={primaryCls}>
                Dezactivează
              </button>
              <button
                type="button"
                onClick={() => setDisabling(false)}
                className={quietCls}
              >
                Renunță
              </button>
            </div>
          </form>
        )}
      </ProfileSpotlightCard>
    </section>
  );
}
