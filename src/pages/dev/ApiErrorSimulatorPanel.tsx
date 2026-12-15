import { useState } from "react";
import { Play, Terminal, WifiOff } from "lucide-react";
import { Banner, FieldError } from "../../components/feedback";
import { useToast } from "../../components/Toast";
import {
  humanizeError,
  type ErrorContext,
  type HumanizedError,
} from "../../lib/errorMessages";

interface SimulatedCase {
  id: string;
  label: string;
  badge: string;
  rawInput: unknown;
  rawSummary: string;
}

const SIMULATED_CASES: SimulatedCase[] = [
  {
    id: "400",
    label: "400",
    badge: "Cerere invalidă",
    rawInput: { status: 400, body: { detail: "Bad Request" } },
    rawSummary: '{ status: 400, body: { detail: "Bad Request" } }',
  },
  {
    id: "401",
    label: "401",
    badge: "Neautentificat",
    rawInput: { status: 401, body: { detail: "Unauthorized" } },
    rawSummary: '{ status: 401, body: { detail: "Unauthorized" } }',
  },
  {
    id: "403",
    label: "403",
    badge: "Acces interzis",
    rawInput: { status: 403, body: { detail: "Forbidden" } },
    rawSummary: '{ status: 403, body: { detail: "Forbidden" } }',
  },
  {
    id: "404",
    label: "404",
    badge: "Inexistent",
    rawInput: { status: 404, body: { detail: "Not Found" } },
    rawSummary: '{ status: 404, body: { detail: "Not Found" } }',
  },
  {
    id: "409",
    label: "409",
    badge: "Conflict",
    rawInput: { status: 409, body: { detail: "Conflict" } },
    rawSummary: '{ status: 409, body: { detail: "Conflict" } }',
  },
  {
    id: "422",
    label: "422",
    badge: "Validare Pydantic",
    rawInput: {
      status: 422,
      body: {
        detail: [
          {
            loc: ["body", "email"],
            msg: "value is not a valid email address",
            type: "value_error.email",
          },
          {
            loc: ["body", "password"],
            msg: "String should have at least 8 characters",
            type: "string_too_short",
            ctx: { min_length: 8 },
          },
        ],
      },
    },
    rawSummary:
      '{ status: 422, body: { detail: [{ loc: ["body","email"], type: "value_error.email" }, { loc: ["body","password"], ctx: { min_length: 8 } }] } }',
  },
  {
    id: "429",
    label: "429",
    badge: "Limită rată",
    rawInput: { status: 429, retryAfter: 45, body: { detail: "Too Many Requests" } },
    rawSummary: '{ status: 429, retryAfter: 45, body: { detail: "Too Many Requests" } }',
  },
  {
    id: "500",
    label: "500",
    badge: "Eroare server",
    rawInput: {
      status: 500,
      requestId: "REQ-7C4E91A2",
      body: { detail: "Internal Server Error" },
    },
    rawSummary: '{ status: 500, requestId: "REQ-7C4E91A2", body: { detail: "Internal Server Error" } }',
  },
  {
    id: "503",
    label: "503",
    badge: "Server pornește",
    rawInput: { status: 503, body: { detail: "Service Unavailable" } },
    rawSummary: '{ status: 503, body: { detail: "Service Unavailable" } }',
  },
  {
    id: "timeout",
    label: "timeout",
    badge: "Timp expirat",
    rawInput: (() => {
      const e = new Error("The operation was aborted.");
      e.name = "AbortError";
      return e;
    })(),
    rawSummary: 'AbortError("The operation was aborted.")',
  },
  {
    id: "offline",
    label: "offline",
    badge: "Fără conexiune",
    rawInput: new TypeError("Failed to fetch"),
    rawSummary: 'TypeError("Failed to fetch")',
  },
];

const CONTEXT_OPTIONS: { value: ErrorContext; label: string }[] = [
  { value: "general", label: "General" },
  { value: "login", label: "Autentificare" },
  { value: "register", label: "Înregistrare" },
  { value: "booking", label: "Rezervare" },
  { value: "payment", label: "Plată" },
  { value: "chat", label: "Chat AI" },
  { value: "profile", label: "Profil" },
  { value: "admin", label: "Admin" },
];

function bannerVariant(kind: HumanizedError["kind"]): "error" | "warning" | "info" {
  if (kind === "rate_limit" || kind === "offline" || kind === "timeout" || kind === "auth") {
    return "warning";
  }
  if (kind === "waking_up" || kind === "chunk") {
    return "info";
  }
  return "error";
}

export default function ApiErrorSimulatorPanel({ dark }: { dark: boolean }) {
  const { toast } = useToast();
  const [context, setContext] = useState<ErrorContext>("booking");
  const [selectedId, setSelectedId] = useState<string>("500");

  const activeCase =
    SIMULATED_CASES.find((c) => c.id === selectedId) ?? SIMULATED_CASES[0];

  const result = humanizeError(activeCase.rawInput, context);

  const handleSimulate = (c: SimulatedCase) => {
    setSelectedId(c.id);
    const out = humanizeError(c.rawInput, context);
    const toastType =
      out.kind === "waking_up" || out.kind === "chunk"
        ? "info"
        : out.kind === "rate_limit" || out.kind === "offline" || out.kind === "timeout"
          ? "warning"
          : "error";
    toast(out.message, toastType, {
      title: out.title,
      duration: 4500,
    });
  };

  return (
    <section
      aria-labelledby="api-simulator-heading"
      className={`mb-10 rounded-2xl border p-4 sm:p-6 transition-colors ${
        dark
          ? "border-white/10 bg-[#0c1d38] text-slate-100"
          : "border-slate-200/90 bg-white text-[#0f2950] shadow-[0_14px_34px_-22px_rgba(15,41,80,0.2)]"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0284c7]">
            <Terminal size={13} aria-hidden="true" />
            <span>humanizeError live</span>
          </div>
          <h2
            id="api-simulator-heading"
            className={`mt-1 text-[19px] sm:text-[21px] font-extrabold tracking-[-0.02em] m-0 ${
              dark ? "text-white" : "text-[#0f2950]"
            }`}
          >
            Simulează o eroare de API
          </h2>
          <p
            className={`mt-1 text-[13px] m-0 ${
              dark ? "text-slate-300" : "text-slate-500"
            }`}
          >
            Apasă orice status sau scenariu de rețea pentru a testa traducerea automată în română și toast-ul real văzut de oaspete.
          </p>
        </div>

        <label className="flex items-center gap-2 text-[12px] font-semibold">
          <span className={dark ? "text-slate-300" : "text-slate-600"}>Context:</span>
          <select
            value={context}
            onChange={(e) => setContext(e.target.value as ErrorContext)}
            className={`rounded-xl border px-3 py-1.5 text-[12.5px] font-bold outline-none ${
              dark
                ? "border-white/15 bg-[#071429] text-white"
                : "border-slate-200 bg-[#f5f8fc] text-[#0f2950]"
            }`}
          >
            {CONTEXT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Status & network buttons */}
      <div className="mt-4 flex flex-wrap gap-2">
        {SIMULATED_CASES.map((c) => {
          const active = c.id === selectedId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSimulate(c)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-bold transition cursor-pointer ${
                active
                  ? "border border-transparent bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] text-white shadow-sm"
                  : dark
                    ? "border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
                    : "border border-slate-200 bg-[#f5f8fc] text-[#0f2950] hover:border-sky-300 hover:bg-sky-50"
              }`}
            >
              {c.id === "offline" ? (
                <WifiOff size={12} aria-hidden="true" />
              ) : (
                <Play size={11} aria-hidden="true" />
              )}
              <span>{c.label}</span>
              <span className={`text-[10.5px] font-medium ${active ? "text-sky-100" : "opacity-65"}`}>
                · {c.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live comparison: raw backend error vs human UI */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          className={`rounded-xl border p-4 ${
            dark
              ? "border-white/10 bg-[#071429]"
              : "border-slate-200/80 bg-[#f5f8fc]"
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 m-0">
            Ce primește aplicația (tehnic, ascuns utilizatorului)
          </p>
          <pre
            className={`mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-lg p-3 text-[12px] font-mono m-0 ${
              dark ? "bg-black/35 text-sky-200" : "bg-white text-slate-700 border border-slate-200/70"
            }`}
          >
            {activeCase.rawSummary}
          </pre>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
            <div>
              <dt className="text-slate-400 text-[10.5px] uppercase font-bold">Tip (kind)</dt>
              <dd className="font-bold m-0">{result.kind}</dd>
            </div>
            <div>
              <dt className="text-slate-400 text-[10.5px] uppercase font-bold">Acțiune</dt>
              <dd className="font-bold m-0">{result.action?.label ?? "—"}</dd>
            </div>
            {result.retryAfter !== undefined && (
              <div>
                <dt className="text-slate-400 text-[10.5px] uppercase font-bold">Retry-After</dt>
                <dd className="font-bold m-0">{result.retryAfter} secunde</dd>
              </div>
            )}
            {result.requestId && (
              <div>
                <dt className="text-slate-400 text-[10.5px] uppercase font-bold">X-Request-ID</dt>
                <dd className="font-mono font-bold m-0">{result.requestId}</dd>
              </div>
            )}
          </dl>
        </div>

        <div
          className={`rounded-xl border p-4 ${
            dark
              ? "border-white/10 bg-[#071429]"
              : "border-slate-200/80 bg-[#f5f8fc]"
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284c7] mb-2.5 m-0">
            Ce vede exact utilizatorul (humanizeError)
          </p>
          <Banner
            variant={bannerVariant(result.kind)}
            title={result.title}
            message={result.message}
            action={
              result.action
                ? {
                    label: result.action.label,
                    onClick: () =>
                      toast(`Acțiune simulată: ${result.action?.label}`, "info", {
                        title: "Simulator API",
                      }),
                  }
                : undefined
            }
            dark={dark}
          />
          {result.fieldErrors && Object.keys(result.fieldErrors).length > 0 && (
            <div className="mt-3 space-y-1.5 rounded-xl border border-rose-200/60 bg-white/80 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700 m-0">
                Erori mapate pe câmpuri
              </p>
              {Object.entries(result.fieldErrors).map(([field, msg]) => (
                <div key={field} className="text-[12.5px]">
                  <span className="font-bold text-[#0f2950]">{field}: </span>
                  <FieldError message={msg} dark={false} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
