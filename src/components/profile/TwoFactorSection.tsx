import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import { Alert, Banner } from "../feedback";
import OtpCodeBoxes from "../auth/OtpCodeBoxes";

type Status = {
  enabled: boolean;
  required: boolean;
  recovery_codes_left: number;
  has_password?: boolean;
};
type Setup = { secret: string; otpauth_uri: string; qr: string };

const fieldCls =
  "w-full px-4 py-3 rounded-xl border border-slate-200/90 bg-white text-[13.5px] text-[#0f2950] outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15";
const primaryCls =
  "inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#0284c7] hover:brightness-110 px-5 py-2.5 text-[13px] font-semibold text-white border-0 cursor-pointer transition disabled:opacity-50";
const quietCls =
  "inline-flex items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f5f8fc] hover:bg-[#eef6ff] px-5 py-2.5 text-[13px] font-semibold text-[#081c3b] cursor-pointer transition disabled:opacity-50";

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
      const res = await apiFetch<{ recovery_codes: string[] }>("/auth/2fa/enable", {
        method: "POST",
        body: JSON.stringify({ code: code.trim() }),
      });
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
        body: JSON.stringify({ password: status?.has_password === false ? "" : password, code: code.trim() }),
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
        className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_22px_54px_-26px_rgba(19,52,102,0.16)] border border-slate-200/85 animate-pulse"
      >
        <div className="h-5 w-52 rounded-lg bg-slate-200 mb-3" />
        <div className="h-4 w-80 max-w-full rounded bg-slate-100 mb-5" />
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
          message={statusError || "Nu am putut verifica starea autentificării în doi pași."}
          action={{ label: "Încearcă din nou", onClick: () => void load() }}
        />
      </section>
    );
  }

  return (
    <section
      aria-label="Autentificare în doi pași"
      className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_20px_50px_-28px_rgba(8,28,59,0.14)] border border-[#dce6f2]"
    >
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100 mb-5">
        <div className="flex items-start gap-3.5 min-w-0">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              status.enabled
                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                : "border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]"
            }`}
          >
            {status.enabled ? (
              <ShieldCheck className="w-5 h-5" />
            ) : (
              <ShieldAlert className="w-5 h-5" />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0284c7] m-0 mb-0.5">
              Protecție suplimentară
            </p>
            <h2 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[#081c3b] leading-tight m-0">
              Autentificare în doi pași
            </h2>
            <p className="text-[13.5px] text-slate-500 mt-1 leading-relaxed m-0">
              {status.enabled
                ? `Activă. Mai ai ${status.recovery_codes_left} coduri de rezervă.`
                : "La fiecare autentificare ți se cere și un cod de 6 cifre din aplicația de pe telefon (Google Authenticator, Authy, 1Password)."}
            </p>
            {status.required && !status.enabled && (
              <Banner
                variant="warning"
                title="Activare necesară pentru administrare"
                message="Contul tău de administrare trebuie să o activeze ca să poți folosi cheile secrete și setările serverului."
                className="mt-3"
              />
            )}
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${
            status.enabled
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-slate-200 bg-[#f5f8fc] text-slate-600"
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
            <ul className="grid grid-cols-2 gap-2 list-none p-3 mt-1 mb-0 rounded-xl bg-white border border-amber-200/80 font-mono text-[13.5px] text-[#0f2950]">
              {recovery.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          }
        />
      )}

      {!status.enabled && !setup && (
        <button type="button" onClick={start} disabled={busy} className={primaryCls}>
          Activează
        </button>
      )}

      {setup && (
        <form onSubmit={confirm} className="grid gap-4 sm:grid-cols-[auto_1fr] items-start">
          <img src={setup.qr} alt="Cod QR pentru aplicația de autentificare" width={168} height={168} className="rounded-xl border border-slate-200" />
          <div className="space-y-3">
            <p className="text-[13px] text-slate-600 m-0">
              Scanează codul în aplicație sau introdu manual cheia{" "}
              <span className="font-mono font-bold text-[#0f2950] break-all">{setup.secret}</span>, apoi scrie codul generat.
            </p>
            <div className="max-w-sm">
              <OtpCodeBoxes
                label="Cod din aplicație"
                value={code}
                onChange={setCode}
                disabled={busy}
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={busy || code.trim().length < 6} className={primaryCls}>
                Confirmă și activează
              </button>
              <button type="button" onClick={() => setSetup(null)} className={quietCls}>
                Renunță
              </button>
            </div>
          </div>
        </form>
      )}

      {status.enabled && !disabling && (
        <button type="button" onClick={() => setDisabling(true)} className={quietCls}>
          Dezactivează
        </button>
      )}

      {status.enabled && disabling && (
        <form onSubmit={turnOff} className="space-y-3.5">
          <p className="text-[12.5px] text-slate-500 m-0">
            Introdu {status.has_password === false ? "" : "parola contului și "}un cod nou din aplicația de autentificare (dacă tocmai l-ai folosit la login, așteaptă următorul cod de 30s) sau un cod de rezervă.
          </p>
          <div className={`grid gap-3 ${status.has_password === false ? "grid-cols-1 max-w-sm" : "sm:grid-cols-2"}`}>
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
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className={primaryCls}>
              Dezactivează
            </button>
            <button type="button" onClick={() => setDisabling(false)} className={quietCls}>
              Renunță
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
