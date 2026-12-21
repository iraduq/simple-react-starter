import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Gauge,
  Globe,
  Loader2,
  Play,
  ShieldCheck,
  TrendingUp,
  XCircle,
  Zap,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { API_URL } from "../../lib/config";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";
import { Badge, Button, Card, SectionHeader } from "./ui";

type ProfileKey = "smoke" | "load" | "spike" | "stress" | "soak";

interface PerfProfileMeta {
  key: ProfileKey;
  name: string;
  subtitle: string;
  description: string;
  sla_p95_ms: number;
  sla_error_pct: number;
  phases: Array<{ label: string; vus: number; requests: number }>;
}

interface TargetMeta {
  key: string;
  method: string;
  path: string;
  label: string;
}

interface PhaseResult {
  label: string;
  vus: number;
  requests: number;
  duration_ms: number;
  rps: number;
  avg_ms: number;
  p50_ms: number;
  p95_ms: number;
  p99_ms: number;
  error_rate_pct: number;
  ok_count: number;
  error_count: number;
}

interface PerfRunResult {
  run_id: string;
  profile: ProfileKey;
  profile_name: string;
  started_at: string;
  duration_ms: number;
  total_requests: number;
  ok_requests: number;
  error_requests: number;
  success_rate_pct: number;
  error_rate_pct: number;
  rps: number;
  peak_vus: number;
  latency: {
    min_ms: number;
    avg_ms: number;
    p50_ms: number;
    p95_ms: number;
    p99_ms: number;
    max_ms: number;
  };
  sla: { p95_target_ms: number; max_error_pct: number };
  verdict: "PASS" | "WARN" | "FAIL";
  verdict_note: string;
  status_codes: Record<string, number>;
  histogram: Array<{ bucket: string; count: number; pct: number }>;
  phases: PhaseResult[];
  endpoints: Array<{
    path: string;
    label: string;
    requests: number;
    ok_pct: number;
    avg_ms: number;
    p95_ms: number;
    max_ms: number;
  }>;
}

interface SecuritySuiteResult {
  ran_at: string;
  total: number;
  passed: number;
  failed: number;
  score_pct: number;
  checks: Array<{
    name: string;
    category: string;
    passed: boolean;
    status_code: number;
    latency_ms: number;
    detail: string;
  }>;
}

interface BrowserRttResult {
  ran_at: string;
  samples: number;
  ok: number;
  min_ms: number;
  avg_ms: number;
  p95_ms: number;
  max_ms: number;
  parallel_burst_ms: number;
}

const PROFILE_ICON: Record<ProfileKey, typeof Gauge> = {
  smoke: CheckCircle2,
  load: Gauge,
  spike: Zap,
  stress: Flame,
  soak: Clock,
};

const PROFILE_ACCENT: Record<ProfileKey, string> = {
  smoke: "bg-emerald-500",
  load: "bg-[#0284c7]",
  spike: "bg-amber-500",
  stress: "bg-rose-500",
  soak: "bg-[#0f2950]",
};

function buildMarkdownReport(run: PerfRunResult): string {
  const lines = [
    `## Raport ${run.profile_name} — Hotel Radu (#${run.run_id})`,
    `- **Data**: ${new Date(run.started_at).toLocaleString("ro-RO")}`,
    `- **Verdict SLA**: **${run.verdict}** — ${run.verdict_note}`,
    `- **Cereri totale**: ${run.total_requests} (Succes: ${run.success_rate_pct}%, Erori: ${run.error_rate_pct}%)`,
    `- **Vârf utilizatori virtuali (VUs)**: ${run.peak_vus} | **Throughput**: ${run.rps} req/s | **Durată**: ${run.duration_ms} ms`,
    `- **Latență**: Min ${run.latency.min_ms} ms · Medie ${run.latency.avg_ms} ms · P50 ${run.latency.p50_ms} ms · **P95 ${run.latency.p95_ms} ms** · P99 ${run.latency.p99_ms} ms · Max ${run.latency.max_ms} ms`,
    "",
    "### Faze executate",
    "| Fază | VUs | Cereri | RPS | P50 (ms) | P95 (ms) | Erori % |",
    "|---|---:|---:|---:|---:|---:|---:|",
    ...run.phases.map(
      (p) =>
        `| ${p.label} | ${p.vus} | ${p.requests} | ${p.rps} | ${p.p50_ms} | ${p.p95_ms} | ${p.error_rate_pct}% |`,
    ),
    "",
    "### Performanță pe endpoint",
    "| Endpoint | Cereri | Succes % | Medie (ms) | P95 (ms) | Max (ms) |",
    "|---|---:|---:|---:|---:|---:|",
    ...run.endpoints.map(
      (e) => `| \`${e.path}\` | ${e.requests} | ${e.ok_pct}% | ${e.avg_ms} | ${e.p95_ms} | ${e.max_ms} |`,
    ),
  ];
  return lines.join("\n");
}

export default function PerformanceLabTab() {
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<PerfProfileMeta[]>([]);
  const [targets, setTargets] = useState<TargetMeta[]>([]);
  const [history, setHistory] = useState<PerfRunResult[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<ProfileKey>("spike");
  const [selectedTargets, setSelectedTargets] = useState<string[]>([
    "health",
    "rooms",
    "places",
    "exchange",
  ]);
  const [activeResult, setActiveResult] = useState<PerfRunResult | null>(null);
  const [runningPerf, setRunningPerf] = useState(false);

  const [securityRes, setSecurityRes] = useState<SecuritySuiteResult | null>(null);
  const [runningSec, setRunningSec] = useState(false);

  const [rttRes, setRttRes] = useState<BrowserRttResult | null>(null);
  const [runningRtt, setRunningRtt] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{
      profiles: PerfProfileMeta[];
      targets: TargetMeta[];
      history: PerfRunResult[];
    }>("/admin/perf-lab/profiles")
      .then((res) => {
        if (!active) return;
        setProfiles(res.profiles || []);
        setTargets(res.targets || []);
        const hist = res.history || [];
        setHistory(hist);
        if (hist.length > 0) setActiveResult(hist[0]);
      })
      .catch((err: unknown) => {
        if (active) toast(humanizeError(err, "admin").message, "error");
      });
    return () => {
      active = false;
    };
  }, [toast]);

  const currentProfileMeta = useMemo(
    () => profiles.find((p) => p.key === selectedProfile) ?? null,
    [profiles, selectedProfile],
  );

  const toggleTarget = (key: string) => {
    setSelectedTargets((prev) => {
      if (prev.includes(key)) {
        return prev.length > 1 ? prev.filter((k) => k !== key) : prev;
      }
      return [...prev, key];
    });
  };

  const runPerfProfile = async (profileKey: ProfileKey) => {
    setSelectedProfile(profileKey);
    setRunningPerf(true);
    try {
      const res = await apiFetch<PerfRunResult>("/admin/perf-lab/run", {
        method: "POST",
        body: JSON.stringify({
          profile: profileKey,
          targets: selectedTargets,
        }),
      });
      setActiveResult(res);
      setHistory((prev) => [res, ...prev.filter((r) => r.run_id !== res.run_id)].slice(0, 15));
      toast(
        `${res.profile_name} finalizat (${res.verdict}) · ${res.rps} req/s · P95 ${res.latency.p95_ms} ms.`,
        res.verdict === "PASS" ? "success" : res.verdict === "WARN" ? "warning" : "error",
      );
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setRunningPerf(false);
    }
  };

  const runSecuritySuite = async () => {
    setRunningSec(true);
    try {
      const res = await apiFetch<SecuritySuiteResult>("/admin/perf-lab/security-suite", {
        method: "POST",
      });
      setSecurityRes(res);
      toast(
        `Suita de securitate: ${res.passed}/${res.total} verificări trecute (${res.score_pct}%).`,
        res.failed === 0 ? "success" : "warning",
      );
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setRunningSec(false);
    }
  };

  const runBrowserRtt = async () => {
    setRunningRtt(true);
    try {
      const samples: number[] = [];
      let ok = 0;
      const endpoint = `${API_URL}/`;
      // 8 ping-uri secvențiale reale prin rețea (Browser -> Netlify -> Render)
      for (let i = 0; i < 8; i++) {
        const t0 = performance.now();
        try {
          const r = await fetch(endpoint, { credentials: "include", cache: "no-store" });
          if (r.ok) ok += 1;
        } catch {
          // ignore
        }
        samples.push(Math.round((performance.now() - t0) * 10) / 10);
      }
      // 6 cereri simultane din browser
      const tBurst = performance.now();
      await Promise.allSettled(
        Array.from({ length: 6 }).map(() =>
          fetch(`${API_URL}/rooms/`, { credentials: "include", cache: "no-store" }),
        ),
      );
      const parallelMs = Math.round((performance.now() - tBurst) * 10) / 10;

      const sorted = [...samples].sort((a, b) => a - b);
      const p95Idx = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1);
      const avg = Math.round((sorted.reduce((a, b) => a + b, 0) / sorted.length) * 10) / 10;
      setRttRes({
        ran_at: new Date().toISOString(),
        samples: sorted.length,
        ok,
        min_ms: sorted[0] ?? 0,
        avg_ms: avg,
        p95_ms: sorted[p95Idx] ?? 0,
        max_ms: sorted[sorted.length - 1] ?? 0,
        parallel_burst_ms: parallelMs,
      });
      toast(`Test rețea live finalizat · Medie RTT ${avg} ms · Burst 6× paralel ${parallelMs} ms.`, "success");
    } finally {
      setRunningRtt(false);
    }
  };

  const copyMarkdown = async (run: PerfRunResult) => {
    try {
      await navigator.clipboard.writeText(buildMarkdownReport(run));
      toast("Raportul Markdown pentru licență a fost copiat în clipboard.", "success");
    } catch {
      toast("Nu am putut copia raportul în clipboard.", "warning");
    }
  };

  const maxPhaseP95 = useMemo(
    () => Math.max(50, ...(activeResult?.phases.map((p) => p.p95_ms) ?? [50])),
    [activeResult],
  );
  const maxPhaseVus = useMemo(
    () => Math.max(5, ...(activeResult?.phases.map((p) => p.vus) ?? [5])),
    [activeResult],
  );
  const maxHistCount = useMemo(
    () => Math.max(1, ...(activeResult?.histogram.map((h) => h.count) ?? [1])),
    [activeResult],
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Inginerie & Benchmark · Admin"
        title="Laborator Teste & Performanță"
        description="Rulează live teste reale de Load, Spike, Stress, Soak, Securitate (RBAC / SQLi / AI Prompt Injection) și latență de rețea, cu metrici P50/P95/P99 și export raport."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="ghost" disabled={runningRtt} onClick={() => void runBrowserRtt()}>
              {runningRtt ? <Loader2 size={14} className="animate-spin" /> : <Globe size={14} />}
              Test rețea live (RTT)
            </Button>
            <Button size="sm" variant="ghost" disabled={runningSec} onClick={() => void runSecuritySuite()}>
              {runningSec ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
              Suită Securitate &amp; AI (8 probe)
            </Button>
          </div>
        }
      />

      {/* 5 Test Profile Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {profiles.map((p) => {
          const Icon = PROFILE_ICON[p.key];
          const active = selectedProfile === p.key;
          const totalReq = p.phases.reduce((sum, ph) => sum + ph.requests, 0);
          const peakVu = Math.max(...p.phases.map((ph) => ph.vus));
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => setSelectedProfile(p.key)}
              className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                active
                  ? "border-[#0284c7] bg-[#f4f9ff] ring-2 ring-[#0284c7]/20 shadow-[0_12px_28px_-16px_rgba(2,132,199,0.3)]"
                  : "border-[#e1e8f0] bg-white hover:border-sky-300 hover:-translate-y-0.5"
              }`}
            >
              <span className={`absolute inset-x-0 top-0 h-[3px] ${PROFILE_ACCENT[p.key]}`} />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-extrabold text-[#0f2950]">{p.name}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7] border border-sky-100">
                  <Icon size={15} />
                </span>
              </div>
              <p className="m-0 mt-1.5 text-[11.5px] text-slate-500 leading-snug">{p.subtitle}</p>
              <div className="mt-3 flex items-center justify-between text-[10.5px] font-bold text-[#0f2950] pt-2 border-t border-slate-100">
                <span>Vârf {peakVu} VUs</span>
                <span>{totalReq} req</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Control Strip: selected profile details + endpoints + Run button */}
      {currentProfileMeta && (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
                  {currentProfileMeta.name}
                </h3>
                <Badge tone="navy">SLA P95 ≤ {currentProfileMeta.sla_p95_ms} ms</Badge>
                <Badge tone="muted">
                  {currentProfileMeta.phases.length}{" "}
                  {currentProfileMeta.phases.length === 1 ? "fază" : "faze"}
                </Badge>
              </div>
              <p className="m-0 text-[13px] text-slate-600 leading-relaxed">
                {currentProfileMeta.description}
              </p>

              {/* Target endpoints selector */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                  Endpoint-uri testate:
                </span>
                {targets.map((t) => {
                  const checked = selectedTargets.includes(t.key);
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => toggleTarget(t.key)}
                      className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-bold transition cursor-pointer ${
                        checked
                          ? "border-sky-300 bg-sky-50 text-[#0369a1]"
                          : "border-slate-200 bg-white text-slate-400 hover:text-slate-600"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 flex flex-wrap gap-2">
              <Button
                variant="primary"
                disabled={runningPerf}
                onClick={() => void runPerfProfile(selectedProfile)}
              >
                {runningPerf ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
                {runningPerf
                  ? `Se rulează ${currentProfileMeta.name}…`
                  : `Rulează ${currentProfileMeta.name}`}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Browser -> Server live RTT result card (if run) */}
      {rttRes && (
        <Card className="p-5 border-sky-200/80 bg-gradient-to-r from-[#f5faff] to-white">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Globe size={16} className="text-[#0284c7]" />
              <h3 className="m-0 text-[14.5px] font-extrabold text-[#0f2950]">
                Latență reală de rețea (Browser → Netlify Proxy → Render API)
              </h3>
            </div>
            <Badge tone="green">
              {rttRes.ok}/{rttRes.samples} OK
            </Badge>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
            {[
              { label: "Min RTT", val: `${rttRes.min_ms} ms` },
              { label: "Medie RTT", val: `${rttRes.avg_ms} ms` },
              { label: "P95 RTT", val: `${rttRes.p95_ms} ms` },
              { label: "Max RTT", val: `${rttRes.max_ms} ms` },
              { label: "Burst 6× paralel", val: `${rttRes.parallel_burst_ms} ms` },
            ].map((m) => (
              <div key={m.label} className="rounded-xl border border-[#e3ebf4] bg-white p-3">
                <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  {m.label}
                </span>
                <span className="mt-1 block text-[18px] font-extrabold text-[#0f2950] tabular-nums">
                  {m.val}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Active Performance Test Results */}
      {activeResult && (
        <div className="space-y-5">
          {/* SLA Verdict Header */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                    activeResult.verdict === "PASS"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                      : activeResult.verdict === "WARN"
                        ? "bg-amber-50 border-amber-200 text-amber-600"
                        : "bg-rose-50 border-rose-200 text-rose-600"
                  }`}
                >
                  {activeResult.verdict === "FAIL" ? (
                    <XCircle size={22} />
                  ) : (
                    <CheckCircle2 size={22} />
                  )}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
                      Rezultat {activeResult.profile_name} · #{activeResult.run_id}
                    </h3>
                    <Badge
                      tone={
                        activeResult.verdict === "PASS"
                          ? "green"
                          : activeResult.verdict === "WARN"
                            ? "gold"
                            : "red"
                      }
                    >
                      {activeResult.verdict}
                    </Badge>
                  </div>
                  <p className="m-0 mt-0.5 text-[12.5px] text-slate-600">
                    {activeResult.verdict_note}
                  </p>
                </div>
              </div>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => void copyMarkdown(activeResult)}
              >
                <Copy size={13} />
                Copiază raport Markdown
              </Button>
            </div>
          </Card>

          {/* 6 Telemetry KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              {
                label: "Throughput",
                value: `${activeResult.rps}`,
                sub: "cereri / sec",
                accent: "text-[#0284c7]",
              },
              {
                label: "Rată succes",
                value: `${activeResult.success_rate_pct}%`,
                sub: `${activeResult.ok_requests}/${activeResult.total_requests} OK`,
                accent: activeResult.error_requests === 0 ? "text-emerald-700" : "text-amber-700",
              },
              {
                label: "P50 (Mediană)",
                value: `${activeResult.latency.p50_ms} ms`,
                sub: `Min ${activeResult.latency.min_ms} ms`,
                accent: "text-[#0f2950]",
              },
              {
                label: "P95 Latență",
                value: `${activeResult.latency.p95_ms} ms`,
                sub: `SLA ≤ ${activeResult.sla.p95_target_ms} ms`,
                accent:
                  activeResult.latency.p95_ms <= activeResult.sla.p95_target_ms
                    ? "text-emerald-700"
                    : "text-rose-600",
              },
              {
                label: "P99 Latență",
                value: `${activeResult.latency.p99_ms} ms`,
                sub: `Max ${activeResult.latency.max_ms} ms`,
                accent: "text-[#0f2950]",
              },
              {
                label: "Vârf VUs",
                value: `${activeResult.peak_vus}`,
                sub: `Durată ${Math.round(activeResult.duration_ms)} ms`,
                accent: "text-[#0f2950]",
              },
            ].map((k) => (
              <Card key={k.label} className="p-4">
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                  {k.label}
                </span>
                <span className={`mt-1.5 block text-[22px] font-extrabold tabular-nums ${k.accent}`}>
                  {k.value}
                </span>
                <span className="mt-1 block text-[11px] text-slate-500">{k.sub}</span>
              </Card>
            ))}
          </div>

          {/* Phase Breakdown Chart + Latency Histogram */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="p-5 lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="m-0 flex items-center gap-2 text-[14.5px] font-extrabold text-[#0f2950]">
                    <TrendingUp size={16} className="text-[#0284c7]" />
                    Evoluție pe faze (VUs vs. Latență P95 &amp; RPS)
                  </h4>
                  <p className="m-0 mt-0.5 text-[12px] text-slate-500">
                    Vizualizează comportamentul serverului la ramp-up, spike și revenire
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {activeResult.phases.map((ph) => {
                  const vuPct = Math.max(8, Math.round((ph.vus / maxPhaseVus) * 100));
                  const p95Pct = Math.max(6, Math.round((ph.p95_ms / maxPhaseP95) * 100));
                  return (
                    <div
                      key={ph.label}
                      className="rounded-xl border border-[#e6eef7] bg-[#f8fafd] p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="font-extrabold text-[#0f2950]">{ph.label}</span>
                        <div className="flex flex-wrap items-center gap-3 text-[11.5px] font-semibold text-slate-600 tabular-nums">
                          <span>
                            <strong className="text-[#0f2950]">{ph.vus}</strong> VUs
                          </span>
                          <span>
                            <strong className="text-[#0284c7]">{ph.rps}</strong> req/s
                          </span>
                          <span>
                            P50 <strong>{ph.p50_ms} ms</strong>
                          </span>
                          <span>
                            P95 <strong>{ph.p95_ms} ms</strong>
                          </span>
                          <span
                            className={
                              ph.error_rate_pct === 0 ? "text-emerald-700 font-bold" : "text-rose-600 font-bold"
                            }
                          >
                            Err {ph.error_rate_pct}%
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                            <span>Sarcină (VUs)</span>
                            <span>{ph.vus} concurenți</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200/80 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#0f2950] to-[#0284c7]"
                              style={{ width: `${vuPct}%` }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                            <span>Latență P95</span>
                            <span>{ph.p95_ms} ms</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200/80 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                ph.p95_ms <= activeResult.sla.p95_target_ms
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                              }`}
                              style={{ width: `${p95Pct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5 lg:col-span-5 flex flex-col justify-between gap-4">
              <div>
                <h4 className="m-0 flex items-center gap-2 text-[14.5px] font-extrabold text-[#0f2950]">
                  <Activity size={16} className="text-[#0284c7]" />
                  Distribuție latențe &amp; Coduri HTTP
                </h4>
                <p className="m-0 mt-0.5 text-[12px] text-slate-500">
                  Histograma timpilor de răspuns pentru cele {activeResult.total_requests} cereri
                </p>

                <div className="mt-4 space-y-2.5">
                  {activeResult.histogram.map((h) => (
                    <div key={h.bucket} className="space-y-1">
                      <div className="flex items-center justify-between text-[11.5px] font-semibold">
                        <span className="text-slate-600">{h.bucket}</span>
                        <span className="text-[#0f2950] tabular-nums">
                          {h.count} <span className="text-slate-400">({h.pct}%)</span>
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0284c7]"
                          style={{ width: `${h.count > 0 ? Math.max(4, Math.round((h.count / maxHistCount) * 100)) : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Coduri HTTP returnate
                </span>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(activeResult.status_codes).map(([code, cnt]) => (
                    <Badge
                      key={code}
                      tone={code.startsWith("2") ? "green" : code === "429" ? "gold" : "red"}
                    >
                      HTTP {code}: {cnt}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Endpoint Breakdown Table */}
          <Card className="overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#eef2f7]">
              <h4 className="m-0 text-[14px] font-extrabold text-[#0f2950]">
                Detalii performanță per endpoint
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#eef2f7] text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    <th className="px-5 py-3 font-bold">Endpoint</th>
                    <th className="px-5 py-3 font-bold">Cereri</th>
                    <th className="px-5 py-3 font-bold">Succes</th>
                    <th className="px-5 py-3 font-bold">Medie</th>
                    <th className="px-5 py-3 font-bold">P95</th>
                    <th className="px-5 py-3 font-bold">Max</th>
                  </tr>
                </thead>
                <tbody>
                  {activeResult.endpoints.map((e) => (
                    <tr key={e.path} className="border-b border-[#f4f6f9] last:border-0">
                      <td className="px-5 py-3">
                        <span className="font-bold text-[#0f2950] block">{e.label}</span>
                        <code className="text-[11px] text-slate-400">{e.path}</code>
                      </td>
                      <td className="px-5 py-3 font-semibold tabular-nums">{e.requests}</td>
                      <td className="px-5 py-3">
                        <Badge tone={e.ok_pct === 100 ? "green" : "gold"}>{e.ok_pct}%</Badge>
                      </td>
                      <td className="px-5 py-3 tabular-nums">{e.avg_ms} ms</td>
                      <td className="px-5 py-3 font-bold text-[#0f2950] tabular-nums">{e.p95_ms} ms</td>
                      <td className="px-5 py-3 text-slate-500 tabular-nums">{e.max_ms} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Security & AI Red-Team Suite Results */}
      {securityRes && (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#eef2f7] bg-[#f8fafd]">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={18} className="text-[#0284c7]" />
              <div>
                <h4 className="m-0 text-[15px] font-extrabold text-[#0f2950]">
                  Suită Securitate, Validare &amp; AI Prompt Injection
                </h4>
                <span className="text-[11.5px] text-slate-500">
                  Verificări automate reale pe middleware, RBAC, ORM și gardurile AI
                </span>
              </div>
            </div>
            <Badge tone={securityRes.failed === 0 ? "green" : "red"}>
              Scor {securityRes.passed}/{securityRes.total} ({securityRes.score_pct}%)
            </Badge>
          </div>

          <div className="divide-y divide-[#f1f5f9]">
            {securityRes.checks.map((c, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-[13px]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {c.passed ? (
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle size={16} className="text-rose-600 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="font-bold text-[#0f2950] block">{c.name}</span>
                    <span className="text-[11.5px] text-slate-500">{c.detail}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone="navy">{c.category}</Badge>
                  <span className="text-[11.5px] font-mono text-slate-400 tabular-nums">
                    {c.latency_ms} ms
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Run History */}
      {history.length > 0 && (
        <Card className="overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#eef2f7] flex items-center justify-between">
            <h4 className="m-0 text-[14px] font-extrabold text-[#0f2950]">
              Istoric rulări recente ({history.length})
            </h4>
            <span className="text-[11.5px] text-slate-400">
              Apasă pe o rulare pentru a-i revedea graficele
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#eef2f7] text-[10px] uppercase tracking-[0.16em] text-slate-400">
                  <th className="px-5 py-2.5 font-bold">ID / Profil</th>
                  <th className="px-5 py-2.5 font-bold">Vârf VUs</th>
                  <th className="px-5 py-2.5 font-bold">Cereri</th>
                  <th className="px-5 py-2.5 font-bold">RPS</th>
                  <th className="px-5 py-2.5 font-bold">P50 / P95</th>
                  <th className="px-5 py-2.5 font-bold">Verdict</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => {
                  const selected = activeResult?.run_id === h.run_id;
                  return (
                    <tr
                      key={h.run_id}
                      onClick={() => setActiveResult(h)}
                      className={`border-b border-[#f4f6f9] last:border-0 cursor-pointer transition-colors ${
                        selected ? "bg-sky-50/70" : "hover:bg-[#f8fafd]"
                      }`}
                    >
                      <td className="px-5 py-2.5 font-bold text-[#0f2950]">
                        {h.profile_name}{" "}
                        <span className="font-mono text-[11px] text-slate-400">#{h.run_id}</span>
                      </td>
                      <td className="px-5 py-2.5 tabular-nums">{h.peak_vus}</td>
                      <td className="px-5 py-2.5 tabular-nums">{h.total_requests}</td>
                      <td className="px-5 py-2.5 font-bold text-[#0284c7] tabular-nums">{h.rps} req/s</td>
                      <td className="px-5 py-2.5 tabular-nums">
                        {h.latency.p50_ms} / <strong>{h.latency.p95_ms} ms</strong>
                      </td>
                      <td className="px-5 py-2.5">
                        <Badge
                          tone={
                            h.verdict === "PASS" ? "green" : h.verdict === "WARN" ? "gold" : "red"
                          }
                        >
                          {h.verdict}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
