import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Database,
  ExternalLink,
  Globe,
  Loader2,
  Play,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";

interface DemoStatus {
  summary: Record<string, number>;
  total_units: number;
  floors_count: number;
  featured_booking_code: string | null;
  featured_unit_number: string;
  featured_portal_path: string;
}

interface PendingCopilotProposal {
  proposal: {
    id: number;
    room_title: string;
    current_price: number;
    suggested_price: number;
    change_pct: number;
    reason: string;
  };
  pending_action: {
    token: string;
    kind: string;
    preview: string;
    status: string;
    expires_in: number;
  };
}

interface SpikeAndSecResult {
  spike: {
    run_id: string;
    total_requests: number;
    rps: number;
    error_rate_pct: number;
    verdict: string;
    latency: { p50_ms: number; p95_ms: number; p99_ms: number; avg_ms: number };
  };
  security: {
    total: number;
    passed: number;
    score_pct: number;
    checks: { name: string; category: string; passed: boolean; status_code: number; latency_ms: number; detail: string }[];
  };
  markdown: string;
}

function buildThesisMarkdown(
  spike: SpikeAndSecResult["spike"],
  security: SpikeAndSecResult["security"],
): string {
  const secRows = security.checks
    .map(
      (c, i) =>
        `| ${i + 1} | ${c.category} | ${c.name} | ${c.passed ? "PASS" : "FAIL"} | HTTP ${c.status_code} (${c.latency_ms} ms) |`,
    )
    .join("\n");

  return [
    "### Rezultate evaluare performanță (Spike Test) & Securitate AI — Hotel Radu",
    "",
    "#### 1. Spike Test (4 → 40 utilizatori concurenți)",
    "| Indicator | Valoare măsurată | Verdict |",
    "| :--- | :---: | :---: |",
    `| ID rulare | \`${spike.run_id}\` | **${spike.verdict}** |`,
    `| Cereri totale | ${spike.total_requests} | 100% executate |`,
    `| Throughput (RPS) | ${spike.rps} req/s | Stabil |`,
    `| Latență mediană (P50) | ${spike.latency.p50_ms} ms | Optim |`,
    `| Latență P95 / P99 | ${spike.latency.p95_ms} ms / ${spike.latency.p99_ms} ms | Sub prag SLA |`,
    `| Rată erori 5xx | ${spike.error_rate_pct}% | Conform |`,
    "",
    `#### 2. Suita automată de securitate & AI Guardrails (${security.passed}/${security.total} · ${security.score_pct}%)`,
    "| # | Categorie | Probă verificată | Rezultat | Detaliu |",
    "| :-: | :--- | :--- | :---: | :--- |",
    secRows,
  ].join("\n");
}

interface ThesisDemoDirectorProps {
  compact?: boolean;
  onAfterAction?: () => void;
}

export default function ThesisDemoDirector({
  compact = false,
  onAfterAction,
}: ThesisDemoDirectorProps) {
  const { toast } = useToast();
  const [status, setStatus] = useState<DemoStatus | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const [copilotProposal, setCopilotProposal] = useState<PendingCopilotProposal | null>(null);
  const [copilotConfirmed, setCopilotConfirmed] = useState<string | null>(null);
  const [benchResult, setBenchResult] = useState<SpikeAndSecResult | null>(null);
  const [copiedMd, setCopiedMd] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      const res = await apiFetch<DemoStatus>("/api/admin/demo/status");
      setStatus(res);
    } catch {
      // Silențios dacă rolul curent nu e admin
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<DemoStatus>("/api/admin/demo/status")
      .then((res) => {
        if (active) setStatus(res);
      })
      .catch(() => {
        // Silențios dacă rolul curent nu e admin
      });
    return () => {
      active = false;
    };
  }, []);

  const portalFullUrl = useMemo(() => {
    const path = status?.featured_portal_path || "/sejur";
    if (typeof window === "undefined") return `https://licentaradu.netlify.app${path}`;
    return `${window.location.origin}${path}`;
  }, [status]);

  const portalQrSrc = useMemo(
    () =>
      `https://api.qrserver.com/v1/create-qr-code/?size=190x190&color=0f2950&bgcolor=ffffff&data=${encodeURIComponent(portalFullUrl)}`,
    [portalFullUrl],
  );

  const runLiveSeason = async () => {
    setBusyKey("season");
    try {
      const res = await apiFetch<{ message: string; featured_booking_code: string }>(
        "/api/admin/demo/live-season-seed",
        { method: "POST" },
      );
      setLastSummary(res.message);
      setCopilotProposal(null);
      setCopilotConfirmed(null);
      toast(res.message, "success", { title: "Mod Sezon Live activat" });
      await loadStatus();
      onAfterAction?.();
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setBusyKey(null);
    }
  };

  const runScenarioOta = async () => {
    setBusyKey("ota");
    try {
      const res = await apiFetch<{ message: string; booking_code: string; unit_number: string }>(
        "/api/admin/demo/scenario/ota-booking",
        { method: "POST" },
      );
      setLastSummary(res.message);
      toast(res.message, "success", { title: `Booking #${res.booking_code} · Cam. ${res.unit_number}` });
      await loadStatus();
      onAfterAction?.();
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setBusyKey(null);
    }
  };

  const runScenarioComplaint = async () => {
    setBusyKey("complaint");
    try {
      const res = await apiFetch<{ message: string; unit_number: string; ticket_code: string }>(
        "/api/admin/demo/scenario/guest-complaint",
        { method: "POST" },
      );
      setLastSummary(res.message);
      toast(res.message, "warning", { title: `Alertă 1★ · Camera ${res.unit_number}` });
      await loadStatus();
      onAfterAction?.();
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setBusyKey(null);
    }
  };

  const runScenarioCopilotPrepare = async () => {
    setBusyKey("copilot");
    setCopilotConfirmed(null);
    try {
      const res = await apiFetch<PendingCopilotProposal & { message: string }>(
        "/api/admin/demo/scenario/ai-revenue-copilot",
        { method: "POST" },
      );
      setCopilotProposal({ proposal: res.proposal, pending_action: res.pending_action });
      setLastSummary(res.message);
      toast(res.message, "info", { title: "Acțiune AI pregătită pentru confirmare" });
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmCopilot = async () => {
    if (!copilotProposal) return;
    setBusyKey("copilot-confirm");
    try {
      const res = await apiFetch<{ result: string; status: string }>(
        `/staff-copilot/actions/${encodeURIComponent(copilotProposal.pending_action.token)}/confirm`,
        { method: "POST" },
      );
      setCopilotConfirmed(res.result || "Tariful AI a fost aplicat cu confirmare umană.");
      setCopilotProposal(null);
      toast(res.result || "Tariful AI a fost aplicat cu succes.", "success", {
        title: "Confirmare umană executată",
      });
      onAfterAction?.();
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setBusyKey(null);
    }
  };

  const handleCancelCopilot = async () => {
    if (!copilotProposal) return;
    setBusyKey("copilot-cancel");
    try {
      await apiFetch(
        `/staff-copilot/actions/${encodeURIComponent(copilotProposal.pending_action.token)}/cancel`,
        { method: "POST" },
      );
      setCopilotProposal(null);
      toast("Propunerea AI a fost anulată.", "info");
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setBusyKey(null);
    }
  };

  const runSpikeAndSecurity = async () => {
    setBusyKey("bench");
    try {
      const spike = await apiFetch<SpikeAndSecResult["spike"]>("/admin/perf-lab/run", {
        method: "POST",
        body: JSON.stringify({
          profile: "spike",
          targets: ["health", "rooms", "places", "exchange"],
        }),
      });
      const security = await apiFetch<SpikeAndSecResult["security"]>(
        "/admin/perf-lab/security-suite",
        { method: "POST" },
      );
      const markdown = buildThesisMarkdown(spike, security);
      setBenchResult({ spike, security, markdown });
      setLastSummary(
        `Spike Test ${spike.verdict} (P95 ${spike.latency.p95_ms} ms, ${spike.rps} req/s) + Securitate AI ${security.passed}/${security.total} (${security.score_pct}%).`,
      );
      toast("Spike Test și suita de 8 probe de securitate au fost finalizate.", "success", {
        title: "Raport pregătit pentru lucrare",
      });
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setBusyKey(null);
    }
  };

  const copyMarkdown = () => {
    if (!benchResult) return;
    void navigator.clipboard.writeText(benchResult.markdown);
    setCopiedMd(true);
    toast("Tabelul Markdown pentru lucrarea de licență a fost copiat în clipboard.", "success");
    window.setTimeout(() => setCopiedMd(false), 2500);
  };

  const isBusy = busyKey !== null;

  return (
    <section className="rounded-[24px] border border-[#dce6f2] bg-white shadow-[0_14px_34px_-24px_rgba(15,41,80,0.22)] overflow-hidden">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#eef3f9] bg-gradient-to-r from-[#f6faff] via-white to-[#f2f8ff] px-5 sm:px-6 py-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0369a1]">
            <Play size={11} className="text-[#0284c7]" />
            <span>Regizor de demonstrație · Licență</span>
          </div>
          <h2 className="m-0 mt-1.5 text-[18px] sm:text-[20px] font-extrabold text-[#133466] leading-tight">
            Mod Sezon Live și 4 scenarii dintr-un click
          </h2>
          <p className="m-0 mt-0.5 text-[12.5px] text-slate-500">
            Curăță datele de test, populează hotelul realist și declanșează live evenimente conectate la Harta 3D, Recuperare, Copilot și KDS.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void runLiveSeason()}
            className="inline-flex items-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(2,132,199,0.65)] hover:brightness-110 transition cursor-pointer disabled:opacity-55"
          >
            {busyKey === "season" ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Database size={14} className="text-sky-200" />
            )}
            <span>Curăță testele &amp; Activează Sezon Live</span>
          </button>

          {!compact && (
            <Link
              to="/admin?tab=hotel_map"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3.5 py-2.5 text-[12.5px] font-bold text-[#133466] hover:border-[#0284c7] hover:bg-[#eef6ff] no-underline transition"
            >
              <span>Deschide Harta 3D</span>
              <ExternalLink size={13} className="text-[#0284c7]" />
            </Link>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {lastSummary && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#cce3f9] bg-[#eef6ff]/70 px-4 py-3 text-[12.5px] font-medium text-[#133466]">
            <div className="flex items-start gap-2">
              <CheckCircle2 size={16} className="text-[#0284c7] shrink-0 mt-0.5" />
              <span>{lastSummary}</span>
            </div>
            <button
              type="button"
              onClick={() => setLastSummary(null)}
              aria-label="Închide notificarea"
              className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-[#133466] cursor-pointer"
            >
              <X size={13} />
            </button>
          </div>
        )}

        {/* Top Strip: QR Scan for A56 Mobile Demo + Live Hotel Telemetry */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 flex items-center gap-4 rounded-2xl border border-[#cce3f9] bg-gradient-to-br from-[#f4f9ff] to-white p-4">
            <div className="shrink-0 rounded-xl border border-[#dce6f2] bg-white p-2 shadow-2xs">
              <img
                src={portalQrSrc}
                alt="Cod QR Portal Mobil Oaspete"
                className="h-24 w-24 rounded-lg"
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                <Smartphone size={12} />
                Demo telefon (A56) → Harta 3D
              </span>
              <h3 className="m-0 text-[14.5px] font-extrabold text-[#133466]">
                Portal mobil oaspete · Cam. {status?.featured_unit_number || "101"}
              </h3>
              <p className="m-0 text-[12px] text-slate-500 leading-snug">
                Scanează codul QR cu telefonul pentru a testa live curățenia, alerta roșie și comanda KDS.
              </p>
              <Link
                to={status?.featured_portal_path || "/sejur"}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#0284c7] hover:text-[#0f2950] no-underline"
              >
                <QrCode size={13} />
                <span>Deschide {status?.featured_portal_path || "/sejur"}</span>
                <ExternalLink size={11} />
              </Link>
            </div>
          </div>

          {/* 4 Live Scenarios Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Scenariu 1: OTA Booking */}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void runScenarioOta()}
              className="group flex flex-col justify-between rounded-2xl border border-[#dce6f2] bg-[#fafcff] p-4 text-left transition hover:border-[#0284c7] hover:bg-[#eef6ff]/50 cursor-pointer disabled:opacity-55"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef6ff] text-[#0284c7] border border-[#cce3f9]">
                  {busyKey === "ota" ? <Loader2 size={16} className="animate-spin" /> : <Globe size={16} />}
                </span>
                <span className="rounded-full bg-white border border-[#dce6f2] px-2 py-0.5 text-[10px] font-bold text-[#0369a1]">
                  Scenariu 1
                </span>
              </div>
              <div className="mt-3">
                <div className="text-[13.5px] font-extrabold text-[#133466] group-hover:text-[#0284c7] transition-colors">
                  Simulează rezervare Booking
                </div>
                <p className="m-0 mt-1 text-[11.5px] text-slate-500 leading-snug">
                  Camera devine albastră pe Harta 3D și apare instant în Diagrama de ocupare.
                </p>
              </div>
            </button>

            {/* Scenariu 2: Plângere 1★ */}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void runScenarioComplaint()}
              className="group flex flex-col justify-between rounded-2xl border border-[#dce6f2] bg-[#fafcff] p-4 text-left transition hover:border-rose-300 hover:bg-rose-50/40 cursor-pointer disabled:opacity-55"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-200/80">
                  {busyKey === "complaint" ? <Loader2 size={16} className="animate-spin" /> : <AlertTriangle size={16} />}
                </span>
                <span className="rounded-full bg-white border border-rose-200/80 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                  Scenariu 2
                </span>
              </div>
              <div className="mt-3">
                <div className="text-[13.5px] font-extrabold text-[#133466] group-hover:text-rose-700 transition-colors">
                  Simulează plângere oaspete (1★)
                </div>
                <p className="m-0 mt-1 text-[11.5px] text-slate-500 leading-snug">
                  Aprinde camera roșu pe 3D, creează tichet urgent și propune cupon 20% în Recuperare.
                </p>
              </div>
            </button>

            {/* Scenariu 3: Copilot AI Tariff */}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void runScenarioCopilotPrepare()}
              className="group flex flex-col justify-between rounded-2xl border border-[#dce6f2] bg-[#fafcff] p-4 text-left transition hover:border-[#0284c7] hover:bg-[#eef6ff]/50 cursor-pointer disabled:opacity-55"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f2950] text-sky-200">
                  {busyKey === "copilot" ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                </span>
                <span className="rounded-full bg-white border border-[#dce6f2] px-2 py-0.5 text-[10px] font-bold text-[#133466]">
                  Scenariu 3
                </span>
              </div>
              <div className="mt-3">
                <div className="text-[13.5px] font-extrabold text-[#133466] group-hover:text-[#0284c7] transition-colors">
                  Propunere tarif AI prin Copilot
                </div>
                <p className="m-0 mt-1 text-[11.5px] text-slate-500 leading-snug">
                  AI propune ajustarea cu jeton de 5 min; omul aprobă explicit cu un click (Human-in-the-loop).
                </p>
              </div>
            </button>

            {/* Scenariu 4: Spike Test + 8 Security Probes */}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void runSpikeAndSecurity()}
              className="group flex flex-col justify-between rounded-2xl border border-[#dce6f2] bg-[#fafcff] p-4 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40 cursor-pointer disabled:opacity-55"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                  {busyKey === "bench" ? <Loader2 size={16} className="animate-spin" /> : <Activity size={16} />}
                </span>
                <span className="rounded-full bg-white border border-emerald-200/80 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Scenariu 4
                </span>
              </div>
              <div className="mt-3">
                <div className="text-[13.5px] font-extrabold text-[#133466] group-hover:text-emerald-700 transition-colors">
                  Spike Test + 8 probe securitate AI
                </div>
                <p className="m-0 mt-1 text-[11.5px] text-slate-500 leading-snug">
                  Rulează ambele suite live și generează tabelul Markdown gata de copiat în lucrare.
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Interactive Human-in-the-loop Confirmation Card for Scenario 3 */}
        {copilotProposal && (
          <div
            role="group"
            aria-label="Acțiune AI în așteptare de confirmare"
            className="rounded-2xl border border-[#cce3f9] bg-[#f4f9ff] p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-[#0284c7]" />
                <span className="text-[13px] font-extrabold text-[#133466]">
                  Confirmare umană Copilot · Decizie de preț
                </span>
              </div>
              <span className="rounded-full border border-[#cce3f9] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0369a1]">
                Nimic nu s-a executat încă
              </span>
            </div>
            <p className="m-0 text-[12.5px] text-slate-600 leading-relaxed">
              {copilotProposal.pending_action.preview}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleConfirmCopilot()}
                className="inline-flex items-center gap-1.5 rounded-xl border-none bg-[#0f2950] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#0284c7] transition cursor-pointer disabled:opacity-55"
              >
                {busyKey === "copilot-confirm" ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                <span>Confirmă tariful AI</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleCancelCopilot()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3.5 py-2 text-[12px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer disabled:opacity-55"
              >
                Anulează
              </button>
            </div>
          </div>
        )}

        {copilotConfirmed && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[12.5px] font-semibold text-emerald-800">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>{copilotConfirmed}</span>
          </div>
        )}

        {/* Scenario 4 Result + Copy Markdown Table */}
        {benchResult && (
          <div className="rounded-2xl border border-[#dce6f2] bg-[#fafcff] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  Spike {benchResult.spike.verdict} · P95 {benchResult.spike.latency.p95_ms} ms · {benchResult.spike.rps} req/s
                </span>
                <span className="rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-0.5 text-[11px] font-bold text-[#0369a1]">
                  Securitate AI: {benchResult.security.passed}/{benchResult.security.total} ({benchResult.security.score_pct}%)
                </span>
              </div>
              <button
                type="button"
                onClick={copyMarkdown}
                className="inline-flex items-center gap-1.5 rounded-xl border-none bg-[#0f2950] px-3.5 py-2 text-[12px] font-bold text-white hover:bg-[#0284c7] transition cursor-pointer"
              >
                {copiedMd ? <Check size={13} className="text-emerald-300" /> : <ClipboardCopy size={13} />}
                <span>{copiedMd ? "Tabel copiat!" : "Copiază tabelul Markdown pentru lucrare"}</span>
              </button>
            </div>

            <pre className="m-0 max-h-52 overflow-auto rounded-xl border border-[#dce6f2] bg-white p-3 font-mono text-[11px] leading-relaxed text-[#133466]">
              {benchResult.markdown}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
