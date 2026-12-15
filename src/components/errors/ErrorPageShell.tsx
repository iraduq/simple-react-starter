import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BedDouble,
  Check,
  Clock,
  Compass,
  Copy,
  CreditCard,
  Home,
  KeyRound,
  Lock,
  Phone,
  RefreshCw,
  Search,
  ServerCrash,
  ShieldAlert,
  Sparkles,
  Sunrise,
  UtensilsCrossed,
} from "lucide-react";

interface ErrorShellProps {
  codeLabel: string;
  title: string;
  message: string;
  icon: ReactNode;
  accent?: "navy" | "error" | "warning" | "info";
  compact?: boolean;
  children?: ReactNode;
  actions?: ReactNode;
}

const ACCENT_ICON_CLS: Record<NonNullable<ErrorShellProps["accent"]>, string> = {
  navy: "bg-[#0f2950] text-sky-200 border-[#133466]",
  error: "bg-rose-50 text-rose-600 border-rose-200",
  warning: "bg-amber-50 text-amber-600 border-amber-200",
  info: "bg-sky-50 text-[#0284c7] border-sky-200",
};

export function ErrorPageShell({
  codeLabel,
  title,
  message,
  icon,
  accent = "info",
  compact = false,
  children,
  actions,
}: ErrorShellProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!compact) {
      headingRef.current?.focus();
    }
  }, [compact]);

  const card = (
    <div
      role="alert"
      className="w-full max-w-xl rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 text-center shadow-[0_22px_60px_-24px_rgba(15,41,80,0.2)]"
    >
      <div
        aria-hidden="true"
        className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border shadow-xs ${ACCENT_ICON_CLS[accent]}`}
      >
        {icon}
      </div>

      <span className="inline-flex items-center rounded-full border border-sky-200/80 bg-[#f5f8fc] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0284c7]">
        {codeLabel}
      </span>

      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-3 text-[24px] sm:text-[30px] font-extrabold tracking-[-0.03em] leading-tight text-[#0f2950] outline-none m-0"
      >
        {title}
      </h1>

      <p className="mx-auto mt-2.5 max-w-md text-[14px] sm:text-[15px] leading-relaxed text-slate-600 m-0">
        {message}
      </p>

      {children && <div className="mt-5">{children}</div>}

      {actions && (
        <div className="mt-6 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5">
          {actions}
        </div>
      )}
    </div>
  );

  if (compact) return card;

  return (
    <div className="min-h-[82vh] w-full bg-[#f5f8fc] flex items-center justify-center px-4 pt-24 pb-16 overflow-x-hidden">
      {card}
    </div>
  );
}

const POPULAR_LINKS = [
  { to: "/camere", label: "Camere", icon: BedDouble },
  { to: "/places", label: "Restaurant și bar", icon: UtensilsCrossed },
  { to: "/facilitati", label: "Facilități", icon: Sparkles },
  { to: "/checkin", label: "Self Check-in", icon: KeyRound },
  { to: "/contact", label: "Contact", icon: Phone },
] as const;

export function NotFoundView({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) {
      navigate("/camere");
      return;
    }
    const lower = cleaned.toLowerCase();
    if (lower.includes("contact") || lower.includes("telefon")) {
      navigate("/contact");
    } else if (lower.includes("check") || lower.includes("pin")) {
      navigate("/checkin");
    } else if (lower.includes("meniu") || lower.includes("bar") || lower.includes("restaurant")) {
      navigate("/places");
    } else if (lower.includes("spa") || lower.includes("piscin") || lower.includes("plaj")) {
      navigate("/facilitati");
    } else {
      navigate(`/camere?q=${encodeURIComponent(cleaned)}`);
    }
  };

  return (
    <ErrorPageShell
      compact={compact}
      codeLabel="Eroare 404 · Hotel Radu"
      title="Pagina nu există"
      message="Linkul accesat nu mai este activ sau adresa a fost scrisă puțin diferit. Te putem conduce imediat spre camere sau către paginile principale."
      icon={<Compass size={30} strokeWidth={1.85} />}
      accent="info"
      actions={
        <>
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-5 py-3 text-[13px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] hover:brightness-110 transition no-underline"
          >
            <Home size={15} />
            Înapoi acasă
          </Link>
          <Link
            to="/camere"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-[13px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-[#f5f8fc] transition no-underline"
          >
            <BedDouble size={15} className="text-[#0284c7]" />
            Vezi camerele
          </Link>
        </>
      }
    >
      <form onSubmit={handleQuickSearch} className="mx-auto max-w-md">
        <label htmlFor="not-found-quick-search" className="sr-only">
          Caută rapid pe site
        </label>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="not-found-quick-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Caută camere, restaurant, check-in…"
              className="w-full rounded-xl border border-slate-200 bg-[#f5f8fc] py-2.5 pl-10 pr-3 text-[13.5px] text-[#0f2950] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-[#0284c7]/15"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-[#0f2950] px-4 py-2.5 text-[12.5px] font-bold text-white hover:bg-[#0284c7] transition cursor-pointer border-none"
          >
            Caută
          </button>
        </div>
      </form>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400 m-0">
          Pagini populare
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {POPULAR_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-[#f5f8fc] px-3 py-1.5 text-[12px] font-semibold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50 transition no-underline"
            >
              <Icon size={13} className="text-[#0284c7]" />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </ErrorPageShell>
  );
}

export function ForbiddenView({
  authenticated = true,
  returnTo,
  compact = false,
}: {
  authenticated?: boolean;
  returnTo?: string;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const target = returnTo || `${location.pathname}${location.search}`;
  const loginHref = `/login?next=${encodeURIComponent(target)}`;

  return (
    <ErrorPageShell
      compact={compact}
      codeLabel="Eroare 403 · Acces restricționat"
      title="Nu ai acces aici"
      message={
        authenticated
          ? "Contul tău nu are permisiunea necesară pentru această secțiune. Dacă ai nevoie de acces, te rugăm să soliciți activarea de la administratorul Hotel Radu sau de la recepție."
          : "Pentru a vedea această pagină este necesar să te autentifici în contul tău Hotel Radu. După conectare vei reveni direct aici."
      }
      icon={<Lock size={28} strokeWidth={1.9} />}
      accent="warning"
      actions={
        authenticated ? (
          <>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-5 py-3 text-[13px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] hover:brightness-110 transition cursor-pointer border-none"
            >
              <ArrowLeft size={15} />
              Înapoi
            </button>
            <Link
              to="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-[13px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-[#f5f8fc] transition no-underline"
            >
              <Phone size={15} className="text-[#0284c7]" />
              Contactează recepția
            </Link>
          </>
        ) : (
          <>
            <Link
              to={loginHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-5 py-3 text-[13px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] hover:brightness-110 transition no-underline"
            >
              <KeyRound size={15} />
              Autentifică-te
            </Link>
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-[13px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-[#f5f8fc] transition no-underline"
            >
              <Home size={15} className="text-[#0284c7]" />
              Înapoi acasă
            </Link>
          </>
        )
      }
    />
  );
}

export function ServerErrorView({
  requestId,
  onRetry,
  compact = false,
}: {
  requestId?: string;
  onRetry?: () => void;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!requestId) return;
    navigator.clipboard?.writeText(requestId).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      },
      () => {},
    );
  };

  return (
    <ErrorPageShell
      compact={compact}
      codeLabel="Eroare 500 · Eroare temporară"
      title="Ceva nu a mers la noi"
      message="Am întâmpinat o problemă tehnică neașteptată. Nu este din vina ta — încearcă din nou, iar dacă situația persistă, comunică recepției codul de referință de mai jos."
      icon={<ServerCrash size={28} strokeWidth={1.85} />}
      accent="error"
      actions={
        <>
          <button
            type="button"
            onClick={onRetry ?? (() => window.location.reload())}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-5 py-3 text-[13px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] hover:brightness-110 transition cursor-pointer border-none"
          >
            <RefreshCw size={15} />
            Încearcă din nou
          </button>
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-[13px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-[#f5f8fc] transition no-underline"
          >
            <Home size={15} className="text-[#0284c7]" />
            Înapoi acasă
          </Link>
        </>
      }
    >
      {requestId && (
        <div className="mx-auto flex max-w-sm items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#f5f8fc] px-3.5 py-2.5 text-left">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Cod de referință recepție
            </span>
            <code className="block truncate text-[13px] font-extrabold text-[#0f2950]">
              {requestId}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:text-[#0284c7] transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={13} className="text-emerald-600" />
                Copiat
              </>
            ) : (
              <>
                <Copy size={13} className="text-[#0284c7]" />
                Copiază codul
              </>
            )}
          </button>
        </div>
      )}
    </ErrorPageShell>
  );
}

export function RateLimitView({
  retryAfterSeconds = 60,
  onRetry,
  compact = false,
}: {
  retryAfterSeconds?: number;
  onRetry?: () => void;
  compact?: boolean;
}) {
  const initial = Math.max(1, Math.round(retryAfterSeconds));
  const [remaining, setRemaining] = useState(initial);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const ready = remaining <= 0;

  return (
    <ErrorPageShell
      compact={compact}
      codeLabel="Eroare 429 · Protecție trafic"
      title="Prea multe încercări"
      message={
        ready
          ? "Poți încerca din nou acum. Îți mulțumim pentru răbdare!"
          : `Pentru siguranța conturilor noastre, am pus o scurtă pauză. Poți relua automat peste ${remaining} ${remaining === 1 ? "secundă" : "secunde"}.`
      }
      icon={<Clock size={28} strokeWidth={1.9} />}
      accent="warning"
      actions={
        <button
          type="button"
          disabled={!ready}
          onClick={onRetry ?? (() => window.location.reload())}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-5 py-3 text-[13px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] hover:brightness-110 transition cursor-pointer border-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw size={15} />
          {ready ? "Încearcă din nou" : `Așteaptă ${remaining}s`}
        </button>
      }
    >
      <div className="mx-auto max-w-xs">
        <div className="h-2 w-full overflow-hidden rounded-full bg-amber-100">
          <div
            className="h-full rounded-full bg-amber-500 transition-[width] duration-500"
            style={{
              width: `${Math.min(100, Math.round(((initial - remaining) / initial) * 100))}%`,
            }}
          />
        </div>
      </div>
    </ErrorPageShell>
  );
}

export function ServerWakingView({
  onRetry,
  autoRetry = true,
  compact = false,
}: {
  onRetry?: () => void;
  autoRetry?: boolean;
  compact?: boolean;
}) {
  const [attempt, setAttempt] = useState(1);
  const [progress, setProgress] = useState(18);
  const [nextDelaySec, setNextDelaySec] = useState(4);

  useEffect(() => {
    if (!autoRetry) return;
    const progressTimer = window.setInterval(() => {
      setProgress((prev) => (prev >= 94 ? 22 : prev + 6));
    }, 600);

    const retryTimer = window.setTimeout(() => {
      setAttempt((a) => a + 1);
      setNextDelaySec((d) => Math.min(20, Math.round(d * 1.6)));
      onRetry?.();
    }, nextDelaySec * 1000);

    return () => {
      window.clearInterval(progressTimer);
      window.clearTimeout(retryTimer);
    };
  }, [autoRetry, nextDelaySec, onRetry]);

  return (
    <ErrorPageShell
      compact={compact}
      codeLabel="Eroare 503 · Pornire server"
      title="Hotelul se trezește, durează câteva secunde"
      message="Serverul nu răspunde momentan deoarece tocmai revine din modul de economisire a energiei. Reîncercăm automat în fundal — nu trebuie să faci nimic."
      icon={<Sunrise size={28} strokeWidth={1.85} />}
      accent="info"
      actions={
        <button
          type="button"
          onClick={() => {
            setAttempt((a) => a + 1);
            if (onRetry) onRetry();
            else window.location.reload();
          }}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-5 py-3 text-[13px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] hover:brightness-110 transition cursor-pointer border-none"
        >
          <RefreshCw size={15} />
          Încearcă acum
        </button>
      }
    >
      <div className="mx-auto max-w-xs space-y-2">
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 w-full overflow-hidden rounded-full bg-sky-100"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0f2950] to-[#0284c7] transition-[width] duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-[12px] font-semibold text-slate-500 m-0 tabular-nums">
          Încercarea #{attempt} · reîncercare automată în {nextDelaySec}s
        </p>
      </div>
    </ErrorPageShell>
  );
}

export function ChunkUpdateView({
  onReload,
  compact = false,
}: {
  onReload?: () => void;
  compact?: boolean;
}) {
  return (
    <ErrorPageShell
      compact={compact}
      codeLabel="Actualizare site · Hotel Radu"
      title="Există o versiune nouă a site-ului"
      message="Am publicat o actualizare recentă cu îmbunătățiri pentru tine. Apasă pe butonul de mai jos pentru a reîncărca pagina în siguranță."
      icon={<Sparkles size={28} strokeWidth={1.85} />}
      accent="info"
      actions={
        <button
          type="button"
          onClick={onReload ?? (() => window.location.reload())}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-5 py-3 text-[13px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] hover:brightness-110 transition cursor-pointer border-none"
        >
          <RefreshCw size={15} />
          Reîncarcă
        </button>
      }
    />
  );
}

export function PaymentIssueView({
  reason = "cancelled",
  compact = false,
}: {
  reason?: "cancelled" | "failed";
  compact?: boolean;
}) {
  const isFailed = reason === "failed";

  return (
    <ErrorPageShell
      compact={compact}
      codeLabel={isFailed ? "Plată neconfirmată" : "Plată anulată"}
      title={
        isFailed
          ? "Plata nu a putut fi finalizată"
          : "Ai anulat plata prin Stripe"
      }
      message={
        isFailed
          ? "Banca nu a autorizat tranzacția și nu a fost retrasă nicio sumă de pe card. Poți reîncerca plata cu un alt card sau poți alege alte date."
          : "Nu a fost retrasă nicio sumă de pe cardul tău. Poți reveni oricând la camere pentru a finaliza rezervarea sau poți contacta recepția."
      }
      icon={<CreditCard size={28} strokeWidth={1.85} />}
      accent={isFailed ? "error" : "warning"}
      actions={
        <>
          <Link
            to="/camere"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-5 py-3 text-[13px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] hover:brightness-110 transition no-underline"
          >
            <BedDouble size={15} />
            Înapoi la camere
          </Link>
          <Link
            to="/rezervarile-mele"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-[13px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-[#f5f8fc] transition no-underline"
          >
            Rezervările mele
          </Link>
          <Link
            to="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-[13px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-[#f5f8fc] transition no-underline"
          >
            <Phone size={14} className="text-[#0284c7]" />
            Contactează recepția
          </Link>
        </>
      }
    >
      <div className="mx-auto max-w-md rounded-xl border border-slate-200/80 bg-[#f5f8fc] p-3.5 text-left text-[12.5px] text-slate-600 space-y-1">
        <p className="font-bold text-[#0f2950] m-0">Ce poți face acum:</p>
        <p className="m-0">1. Verifică limita plăților online și datele cardului tău.</p>
        <p className="m-0">2. Încearcă din nou rezervarea direct din pagina camerei.</p>
        <p className="m-0">3. Pentru rezervări telefonice, recepția îți răspunde non-stop.</p>
      </div>
    </ErrorPageShell>
  );
}

export function SectionErrorCard({
  sectionName,
  onRetry,
}: {
  sectionName?: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200/90 bg-white p-6 text-center shadow-[0_12px_32px_-18px_rgba(15,41,80,0.16)]"
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600"
      >
        <ShieldAlert size={22} />
      </div>
      <h3 className="text-[17px] font-extrabold text-[#0f2950] m-0">
        Nu am putut afișa {sectionName || "această secțiune"}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-[13px] leading-relaxed text-slate-600 m-0">
        A apărut o eroare locală, însă restul aplicației funcționează normal.
      </p>
      <div className="mt-4">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-sm hover:brightness-110 transition cursor-pointer border-none"
        >
          <RefreshCw size={14} />
          Reîncarcă această secțiune
        </button>
      </div>
    </div>
  );
}
