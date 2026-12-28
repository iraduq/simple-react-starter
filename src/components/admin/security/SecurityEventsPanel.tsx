import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Ban,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileSearch,
  Filter,
  Globe,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  Users,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  TableSkeleton,
  inputCls,
} from "../ui";
import { dateTimeFmt, errMsg } from "../../../lib/admin";
import { useToast } from "../../Toast";
import {
  getSecuritySummary,
  listSecurityEvents,
  type SecurityEventItem,
  type SecuritySummaryResponse,
} from "../../../services/securityEventsService";
import {
  REQUEST_ID_REGEX,
  SECURITY_EVENT_TYPES,
  SEVERITY_OPTIONS,
  getEventTypeLabel,
  getSeverityMeta,
  looksLikeIp,
} from "./securityEventMeta";
import SecurityInvestigationModal, {
  type InvestigationTarget,
} from "./SecurityInvestigationModal";

interface SecurityEventsPanelProps {
  currentClientIp: string;
  blockedSet: Set<string>;
  secBusy: boolean;
  onBlockIp: (ip: string, reason?: string) => Promise<void>;
  onUnblockIp: (ip: string) => Promise<void>;
}

const SUMMARY_WINDOWS = [
  { hours: 24, label: "24 ore" },
  { hours: 168, label: "7 zile" },
  { hours: 720, label: "30 zile" },
  { hours: 2160, label: "90 zile" },
] as const;

const FILTER_WINDOWS = [
  { value: "", label: "Orice perioadă" },
  { value: "24", label: "Ultimele 24 ore" },
  { value: "168", label: "Ultimele 7 zile" },
  { value: "720", label: "Ultimele 30 zile" },
] as const;

const PAGE_LIMITS = [10, 20, 50, 100] as const;

function CoastalSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string; sub?: string }>;
  onChange: (val: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = options.find((o) => o.value === value) ?? options[0];

  return (
    <div ref={ref} className="relative">
      <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
        {label}
      </span>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[#0f2950] transition-all cursor-pointer ${
          open
            ? "border-[#0284c7] ring-2 ring-[#0284c7]/15"
            : "border-slate-200/90 hover:border-sky-300"
        }`}
      >
        <span className="truncate">{active?.label}</span>
        <ChevronDown
          size={14}
          className={`shrink-0 text-slate-400 transition-transform duration-150 ${
            open ? "rotate-180 text-[#0284c7]" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-64 overflow-y-auto rounded-2xl border border-sky-100 bg-white p-1.5 shadow-[0_20px_48px_-14px_rgba(8,28,59,0.24)]">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value || "__all__"}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[12.5px] transition-colors cursor-pointer border-none ${
                  isSelected
                    ? "bg-sky-50 font-bold text-[#0f2950]"
                    : "bg-transparent font-medium text-slate-600 hover:bg-slate-50 hover:text-[#081c3b]"
                }`}
              >
                <div className="min-w-0">
                  <span className="block truncate">{opt.label}</span>
                  {opt.sub && (
                    <span className="block truncate text-[10.5px] font-mono text-slate-400">
                      {opt.sub}
                    </span>
                  )}
                </div>
                {isSelected && <Check size={13} className="shrink-0 text-[#0284c7]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SecurityEventsPanel({
  currentClientIp,
  blockedSet,
  secBusy,
  onBlockIp,
  onUnblockIp,
}: SecurityEventsPanelProps) {
  const { toast } = useToast();

  // Summary state (/admin/security-events/summary)
  const [summaryHours, setSummaryHours] = useState<number>(24);
  const [summary, setSummary] = useState<SecuritySummaryResponse | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);

  // Events list state (/admin/security-events/)
  const [events, setEvents] = useState<SecurityEventItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventType, setEventType] = useState("");
  const [severity, setSeverity] = useState("");
  const [ipFilter, setIpFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [requestIdFilter, setRequestIdFilter] = useState("");
  const [windowFilter, setWindowFilter] = useState("");
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState<number>(10);
  const [expandedId, setExpandedId] = useState<string | number | null>(null);

  // Quick investigation bar + modal (/admin/security-events/investigate)
  const [quickQuery, setQuickQuery] = useState("");
  const [investigateTarget, setInvestigateTarget] =
    useState<InvestigationTarget | null>(null);

  const loadSummary = useCallback(
    async (hrs = summaryHours, silent = false) => {
      if (!silent) setLoadingSummary(true);
      try {
        const res = await getSecuritySummary(hrs);
        setSummary(res);
      } catch (e) {
        if (!silent) toast(errMsg(e), "error");
      } finally {
        if (!silent) setLoadingSummary(false);
      }
    },
    [summaryHours, toast],
  );

  const loadEvents = useCallback(
    async (silent = false) => {
      const cleanReqId = requestIdFilter.trim();
      if (cleanReqId && !REQUEST_ID_REGEX.test(cleanReqId)) {
        if (!silent) {
          toast(
            "ID-ul cererii poate conține doar litere, cifre, punct, cratimă sau underscore.",
            "warning",
          );
        }
        return;
      }

      if (!silent) setLoadingEvents(true);
      try {
        let sinceIso: string | undefined;
        if (windowFilter) {
          const hrs = Number(windowFilter);
          if (hrs > 0) {
            sinceIso = new Date(Date.now() - hrs * 3600 * 1000).toISOString();
          }
        }
        const rows = await listSecurityEvents({
          event_type: eventType || undefined,
          severity: severity || undefined,
          ip: ipFilter.trim() || undefined,
          email: emailFilter.trim() || undefined,
          request_id: cleanReqId || undefined,
          since: sinceIso,
          skip: page * limit,
          limit,
        });
        setEvents(rows);
      } catch (e) {
        if (!silent) toast(errMsg(e), "error");
      } finally {
        if (!silent) setLoadingEvents(false);
      }
    },
    [
      eventType,
      severity,
      ipFilter,
      emailFilter,
      requestIdFilter,
      windowFilter,
      page,
      limit,
      toast,
    ],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadSummary(summaryHours);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [summaryHours, loadSummary]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadEvents();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadEvents]);

  const hasActiveFilters = Boolean(
    eventType ||
      severity ||
      ipFilter.trim() ||
      emailFilter.trim() ||
      requestIdFilter.trim() ||
      windowFilter,
  );

  const resetFilters = () => {
    setEventType("");
    setSeverity("");
    setIpFilter("");
    setEmailFilter("");
    setRequestIdFilter("");
    setWindowFilter("");
    setPage(0);
  };

  const severityCounts = useMemo(() => {
    const map: Record<string, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };
    for (const row of summary?.by_severity || []) {
      map[row.severity.toLowerCase()] = row.occurrences;
    }
    return map;
  }, [summary]);

  const maxTypeHits = useMemo(() => {
    const max = Math.max(...(summary?.by_type || []).map((r) => r.occurrences), 1);
    return max;
  }, [summary]);

  const handleQuickInvestigate = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    if (!q) return;

    if (q.includes("@")) {
      setInvestigateTarget({ email: q });
    } else if (looksLikeIp(q)) {
      setInvestigateTarget({ ip: q });
    } else if (REQUEST_ID_REGEX.test(q)) {
      setRequestIdFilter(q);
      setPage(0);
      setInvestigateTarget({ requestId: q });
    } else {
      toast("Introdu un IP valid, un email sau un ID de cerere.", "warning");
    }
  };

  const copyText = (value: string, label: string) => {
    navigator.clipboard?.writeText(value).then(
      () => toast(`${label} copiat: ${value}`, "success"),
      () => toast("Nu am putut copia în clipboard.", "error"),
    );
  };

  const eventTypeOptions = useMemo(
    () => [
      { value: "", label: "Toate tipurile" },
      ...SECURITY_EVENT_TYPES.map((t) => ({
        value: t.code,
        label: t.label,
        sub: t.code,
      })),
    ],
    [],
  );

  const severityOptions = useMemo(
    () => [
      { value: "", label: "Orice severitate" },
      ...SEVERITY_OPTIONS.map((s) => ({ value: s.value, label: s.label })),
    ],
    [],
  );

  const windowOptions = useMemo(
    () => FILTER_WINDOWS.map((w) => ({ value: w.value, label: w.label })),
    [],
  );

  return (
    <div className="space-y-6">
      {/* ── 1. HEADER BAR: INTERVAL REZUMAT + REFRESH ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400 mr-1">
            Rezumat:
          </span>
          {SUMMARY_WINDOWS.map((w) => (
            <button
              key={w.hours}
              type="button"
              onClick={() => setSummaryHours(w.hours)}
              className={`rounded-xl px-3 py-1.5 text-[12px] font-bold transition-all cursor-pointer border ${
                summaryHours === w.hours
                  ? "bg-gradient-to-r from-[#0b2247] to-[#0284c7] text-white border-transparent shadow-xs"
                  : "bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:text-[#0f2950]"
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>

        <Button
          variant="ghost"
          size="sm"
          disabled={loadingSummary || loadingEvents}
          onClick={() => {
            void loadSummary(summaryHours);
            void loadEvents();
          }}
        >
          <RefreshCw
            size={13.5}
            className={loadingSummary || loadingEvents ? "animate-spin" : ""}
          />
          Reîmprospătează
        </Button>
      </div>

      {/* ── 2. KPI STRIP (din /admin/security-events/summary) ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Total apariții
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7]">
              <ShieldCheck size={16} />
            </span>
          </div>
          <div className="text-[26px] font-extrabold text-[#081c3b] tabular-nums leading-none">
            {loadingSummary ? "…" : summary?.total_occurrences ?? 0}
          </div>
          <p className="mt-1.5 text-[11.5px] text-slate-500 m-0 tabular-nums">
            {summary?.total_events ?? 0} înregistrări distincte
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Critice & Ridicate
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <ShieldAlert size={16} />
            </span>
          </div>
          <div className="text-[26px] font-extrabold text-rose-600 tabular-nums leading-none">
            {loadingSummary
              ? "…"
              : (severityCounts.critical || 0) + (severityCounts.high || 0)}
          </div>
          <p className="mt-1.5 text-[11.5px] text-slate-500 m-0 tabular-nums">
            {severityCounts.critical || 0} critice · {severityCounts.high || 0} ridicate
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Medii & Scăzute
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle size={16} />
            </span>
          </div>
          <div className="text-[26px] font-extrabold text-[#081c3b] tabular-nums leading-none">
            {loadingSummary
              ? "…"
              : (severityCounts.medium || 0) + (severityCounts.low || 0)}
          </div>
          <p className="mt-1.5 text-[11.5px] text-slate-500 m-0 tabular-nums">
            {severityCounts.medium || 0} medii · {severityCounts.low || 0} scăzute
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Surse & Conturi
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0f2950]">
              <Globe size={16} />
            </span>
          </div>
          <div className="text-[26px] font-extrabold text-[#081c3b] tabular-nums leading-none">
            {loadingSummary ? "…" : summary?.top_ips?.length ?? 0}
          </div>
          <p className="mt-1.5 text-[11.5px] text-slate-500 m-0 tabular-nums">
            IP-uri active · {summary?.top_accounts?.length ?? 0} conturi vizate
          </p>
        </Card>
      </div>

      {/* ── 3. REZUMAT PE TIP DE EVENIMENT + TOP IP / CONTURI ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Rezumat pe tip de eveniment */}
        <Card className="p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-[16px] font-extrabold text-[#081c3b] m-0">
                Rezumat pe tip de eveniment
              </h3>
              <p className="text-[12px] text-slate-500 mt-0.5 m-0">
                Apasă pe orice tip pentru a filtra instant tabela de mai jos
              </p>
            </div>
            {eventType && (
              <button
                type="button"
                onClick={() => {
                  setEventType("");
                  setPage(0);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-[11px] font-bold text-[#0369a1] hover:bg-sky-100 cursor-pointer"
              >
                <X size={11} /> Resetează tipul
              </button>
            )}
          </div>

          {loadingSummary ? (
            <TableSkeleton rows={4} />
          ) : !summary || summary.by_type.length === 0 ? (
            <EmptyState
              title="Niciun eveniment în acest interval"
              hint="Sistemul nu a înregistrat încercări refuzate, limite depășite sau accese neautorizate în fereastra selectată."
            />
          ) : (
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {summary.by_type.map((row) => {
                const pct = Math.max(6, Math.round((row.occurrences / maxTypeHits) * 100));
                const isSelected = eventType === row.event_type;
                return (
                  <button
                    key={row.event_type}
                    type="button"
                    onClick={() => {
                      setEventType((prev) =>
                        prev === row.event_type ? "" : row.event_type,
                      );
                      setPage(0);
                    }}
                    className={`w-full text-left rounded-xl border px-3.5 py-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#0284c7] bg-sky-50/80 ring-2 ring-[#0284c7]/15"
                        : "border-slate-100 bg-[#f8fbff]/70 hover:border-sky-200 hover:bg-sky-50/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[12.5px]">
                      <div className="min-w-0">
                        <span className="font-bold text-[#081c3b] truncate block">
                          {getEventTypeLabel(row.event_type)}
                        </span>
                        <span className="font-mono text-[10.5px] text-slate-400">
                          {row.event_type}
                        </span>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <span className="font-extrabold text-[#081c3b]">
                          {row.occurrences}
                        </span>
                        <span className="block text-[10.5px] text-slate-400">
                          {row.events} {row.events === 1 ? "rând" : "rânduri"}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200/70 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isSelected ? "bg-[#0284c7]" : "bg-[#0f2950]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Top IP-uri + Top Conturi (1-click Investigate & Block) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <Card className="p-5 flex-1">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-[15px] font-extrabold text-[#081c3b] flex items-center gap-2 m-0">
                <Globe size={15} className="text-[#0284c7]" />
                Top IP-uri cu evenimente
              </h3>
              <span className="text-[11px] font-semibold text-slate-400">
                ultimele {summaryHours}h
              </span>
            </div>

            {!summary || summary.top_ips.length === 0 ? (
              <p className="text-[12.5px] text-slate-400 py-4 text-center m-0">
                Niciun IP suspect în intervalul selectat.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[155px] overflow-y-auto">
                {summary.top_ips.slice(0, 6).map((item) => {
                  const isBlocked = blockedSet.has(item.ip_address);
                  return (
                    <div
                      key={item.ip_address}
                      className="py-2 flex items-center justify-between gap-2 text-[12px]"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <code className="font-mono font-bold text-[#081c3b] truncate">
                          {item.ip_address}
                        </code>
                        {isBlocked && <Badge tone="red">Blocat</Badge>}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-extrabold text-[#0f2950] tabular-nums">
                          ×{item.occurrences}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setInvestigateTarget({ ip: item.ip_address })
                          }
                          className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-[10.5px] font-bold text-[#0369a1] hover:bg-sky-100 cursor-pointer"
                        >
                          Investighează
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-5 flex-1">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-[15px] font-extrabold text-[#081c3b] flex items-center gap-2 m-0">
                <Users size={15} className="text-[#0284c7]" />
                Top conturi vizate
              </h3>
              <span className="text-[11px] font-semibold text-slate-400">
                ultimele {summaryHours}h
              </span>
            </div>

            {!summary || summary.top_accounts.length === 0 ? (
              <p className="text-[12.5px] text-slate-400 py-4 text-center m-0">
                Niciun cont vizat în intervalul selectat.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[155px] overflow-y-auto">
                {summary.top_accounts.slice(0, 6).map((item) => (
                  <div
                    key={item.user_email}
                    className="py-2 flex items-center justify-between gap-2 text-[12px]"
                  >
                    <span className="font-semibold text-[#081c3b] truncate min-w-0">
                      {item.user_email}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-extrabold text-[#0f2950] tabular-nums">
                        ×{item.occurrences}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setInvestigateTarget({ email: item.user_email })
                        }
                        className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-[10.5px] font-bold text-[#0369a1] hover:bg-sky-100 cursor-pointer"
                      >
                        Investighează
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* ── 4. INVESTIGARE RAPIDĂ (ID CERERE / IP / EMAIL) ── */}
      <Card className="p-4 sm:p-5 bg-gradient-to-r from-[#f8fbff] via-white to-sky-50/50">
        <form
          onSubmit={handleQuickInvestigate}
          className="flex flex-col sm:flex-row sm:items-center gap-3"
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0b2247] to-[#0284c7] text-white shadow-xs">
              <FileSearch size={18} />
            </span>
            <div>
              <span className="block text-[13px] font-extrabold text-[#081c3b]">
                Investigare rapidă
              </span>
              <span className="block text-[11px] text-slate-500">
                ID cerere, IP sau email cont
              </span>
            </div>
          </div>

          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Ex: req-9f3a2b1c, 203.0.113.45 sau client@exemplu.ro…"
              className={`${inputCls} pl-10`}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={!quickQuery.trim()}
            className="shrink-0"
          >
            <FileSearch size={14} />
            Investighează
          </Button>
        </form>
      </Card>

      {/* ── 5. FILTRE SERVER-SIDE (/admin/security-events/) ── */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[12.5px] font-extrabold text-[#081c3b]">
            <Filter size={14} className="text-[#0284c7]" />
            <span>Filtre evenimente de securitate</span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11.5px] font-bold text-slate-600 hover:border-sky-300 hover:text-[#0f2950] cursor-pointer"
            >
              <RotateCcw size={12} /> Resetează filtrele
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          <CoastalSelect
            label="Tip eveniment"
            value={eventType}
            options={eventTypeOptions}
            onChange={(val) => {
              setEventType(val);
              setPage(0);
            }}
          />

          <CoastalSelect
            label="Severitate"
            value={severity}
            options={severityOptions}
            onChange={(val) => {
              setSeverity(val);
              setPage(0);
            }}
          />

          <CoastalSelect
            label="Interval"
            value={windowFilter}
            options={windowOptions}
            onChange={(val) => {
              setWindowFilter(val);
              setPage(0);
            }}
          />

          <div>
            <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
              ID cerere (request_id)
            </span>
            <input
              value={requestIdFilter}
              onChange={(e) => {
                setRequestIdFilter(e.target.value);
                setPage(0);
              }}
              placeholder="Caută după request_id…"
              className={`${inputCls} font-mono text-[12.5px]`}
            />
          </div>

          <div>
            <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
              Adresă IP
            </span>
            <input
              value={ipFilter}
              onChange={(e) => {
                setIpFilter(e.target.value);
                setPage(0);
              }}
              placeholder="Ex: 198.51.100.12"
              className={`${inputCls} font-mono text-[12.5px]`}
            />
          </div>

          <div>
            <span className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 ml-0.5">
              Email cont
            </span>
            <input
              value={emailFilter}
              onChange={(e) => {
                setEmailFilter(e.target.value);
                setPage(0);
              }}
              placeholder="Ex: user@domeniu.ro"
              className={`${inputCls} text-[12.5px]`}
            />
          </div>
        </div>
      </Card>

      {/* ── 6. TABEL EVENIMENTE DE SECURITATE ── */}
      <Card>
        {loadingEvents ? (
          <TableSkeleton rows={8} />
        ) : events.length === 0 ? (
          <EmptyState
            title="Niciun eveniment de securitate găsit"
            hint={
              hasActiveFilters
                ? "Încearcă să elimini o parte din filtrele active."
                : "Încercările refuzate, depășirile de limită și accesele neautorizate vor apărea aici."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#eef2f7] text-[10px] uppercase tracking-[0.16em] text-[#4f6280]">
                  <th className="px-4 py-3 font-bold">Ultima apariție</th>
                  <th className="px-4 py-3 font-bold">Severitate</th>
                  <th className="px-4 py-3 font-bold">Eveniment</th>
                  <th className="px-4 py-3 font-bold">Cont & IP</th>
                  <th className="px-4 py-3 font-bold">Rută & ID cerere</th>
                  <th className="px-4 py-3 font-bold text-right">Acțiuni</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => {
                  const sev = getSeverityMeta(ev.severity);
                  const isBlocked = Boolean(ev.ip_address && blockedSet.has(ev.ip_address));
                  const isExpanded = expandedId === ev.id;
                  return (
                    <Fragment key={ev.id}>
                      <tr
                        className="border-b border-[#f4f6f9] hover:bg-sky-50/30 transition-colors"
                      >
                        <td className="px-4 py-3.5 text-[12px] text-[#2a3b52] whitespace-nowrap tabular-nums">
                          <div className="font-semibold">
                            {dateTimeFmt(ev.last_seen_at || ev.created_at)}
                          </div>
                          {ev.occurrences > 1 && ev.created_at !== ev.last_seen_at && (
                            <div className="text-[10.5px] text-slate-400">
                              Prima: {dateTimeFmt(ev.created_at)}
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <Badge tone={sev.tone}>{sev.label}</Badge>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-[13px] text-[#081c3b]">
                              {getEventTypeLabel(ev.event_type)}
                            </span>
                            {ev.occurrences > 1 && (
                              <span className="rounded-full bg-[#0f2950] px-2 py-0.5 text-[10px] font-extrabold text-white tabular-nums">
                                ×{ev.occurrences}
                              </span>
                            )}
                          </div>
                          <code className="text-[10.5px] text-slate-400">
                            {ev.event_type}
                          </code>
                        </td>

                        <td className="px-4 py-3.5 text-[12px]">
                          {ev.user_email && (
                            <button
                              type="button"
                              onClick={() =>
                                setInvestigateTarget({
                                  email: ev.user_email || undefined,
                                  ip: ev.ip_address || undefined,
                                })
                              }
                              className="block font-semibold text-[#0d2c5c] hover:text-[#0284c7] hover:underline cursor-pointer bg-transparent border-none p-0 text-left"
                            >
                              {ev.user_email}
                            </button>
                          )}
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {ev.ip_address ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setInvestigateTarget({
                                      ip: ev.ip_address || undefined,
                                    })
                                  }
                                  className="font-mono text-[11.5px] text-slate-600 hover:text-[#0284c7] hover:underline cursor-pointer bg-transparent border-none p-0"
                                >
                                  {ev.ip_address}
                                </button>
                                {ev.ip_address !== currentClientIp &&
                                  (isBlocked ? (
                                    <button
                                      type="button"
                                      disabled={secBusy}
                                      onClick={() => void onUnblockIp(ev.ip_address!)}
                                      className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer border-none"
                                    >
                                      <Unlock size={9.5} /> Deblochează
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={secBusy}
                                      onClick={() =>
                                        void onBlockIp(
                                          ev.ip_address!,
                                          `Blocat din Securitate (${ev.event_type})`,
                                        )
                                      }
                                      className="inline-flex items-center gap-0.5 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100 cursor-pointer border-none"
                                    >
                                      <Ban size={9.5} /> Blochează
                                    </button>
                                  ))}
                              </>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 text-[12px]">
                          {ev.method || ev.path ? (
                            <code className="block font-mono text-[11.5px] font-semibold text-[#0f2950] max-w-[240px] truncate">
                              {ev.method ? `${ev.method} ` : ""}
                              {ev.path || ""}
                            </code>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                          {ev.request_id && (
                            <div className="mt-1 flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setRequestIdFilter(ev.request_id!);
                                  setPage(0);
                                }}
                                title="Filtrează după acest request_id"
                                className="rounded bg-sky-50 border border-sky-200/80 px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-[#0369a1] hover:bg-sky-100 cursor-pointer max-w-[175px] truncate"
                              >
                                {ev.request_id}
                              </button>
                              <button
                                type="button"
                                onClick={() => copyText(ev.request_id!, "Request ID")}
                                aria-label="Copiază request ID"
                                className="text-slate-400 hover:text-[#0284c7] cursor-pointer bg-transparent border-none p-0.5"
                              >
                                <Copy size={11} />
                              </button>
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId((cur) => (cur === ev.id ? null : ev.id))
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-sky-300 hover:text-[#0f2950] cursor-pointer"
                            >
                              {isExpanded ? "Ascunde" : "Detalii"}
                            </button>
                            {(ev.ip_address || ev.user_email || ev.request_id) && (
                              <button
                                type="button"
                                onClick={() =>
                                  setInvestigateTarget(
                                    ev.ip_address || ev.user_email
                                      ? {
                                          ip: ev.ip_address || undefined,
                                          email: ev.user_email || undefined,
                                        }
                                      : { requestId: ev.request_id || undefined },
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-[#0f2950] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#0284c7] cursor-pointer border-none"
                              >
                                <FileSearch size={11} />
                                Investighează
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-[#f8fbff] border-b border-slate-200">
                          <td colSpan={6} className="px-5 py-3.5 text-[12px]">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Context tehnic
                                </span>
                                <div className="text-slate-600">
                                  <strong>ID eveniment:</strong> #{ev.id} ·{" "}
                                  <strong>Apariții:</strong> {ev.occurrences}
                                </div>
                                {ev.request_id && (
                                  <div className="text-slate-600">
                                    <strong>Request ID:</strong>{" "}
                                    <code className="font-mono text-[#0369a1]">
                                      {ev.request_id}
                                    </code>
                                  </div>
                                )}
                                {ev.user_agent && (
                                  <div className="text-slate-500 break-all text-[11.5px]">
                                    <strong>User-Agent:</strong> {ev.user_agent}
                                  </div>
                                )}
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                  Detalii JSON
                                </span>
                                {ev.details && Object.keys(ev.details).length > 0 ? (
                                  <pre className="rounded-xl border border-slate-200 bg-white p-2.5 text-[11px] font-mono text-slate-700 overflow-x-auto m-0">
                                    {JSON.stringify(ev.details, null, 2)}
                                  </pre>
                                ) : (
                                  <span className="text-slate-400 text-[11.5px]">
                                    Fără detalii suplimentare
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>

            {/* Server-side pagination footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eef2f7] px-5 py-3.5 text-[12.5px] text-slate-600">
              <div className="flex items-center gap-2">
                <span>Rânduri / pagină:</span>
                {PAGE_LIMITS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setLimit(n);
                      setPage(0);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11.5px] font-bold cursor-pointer border ${
                      limit === n
                        ? "bg-[#0f2950] text-white border-[#0f2950]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-sky-300"
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <span className="ml-2 text-slate-400 tabular-nums">
                  Afișate: {events.length} (pagina {page + 1})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 0 || loadingEvents}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-bold text-[#0f2950] hover:border-sky-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={14} /> Anterior
                </button>
                <button
                  type="button"
                  disabled={events.length < limit || loadingEvents}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-bold text-[#0f2950] hover:border-sky-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Următor <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Investigation Modal */}
      <SecurityInvestigationModal
        target={investigateTarget}
        onClose={() => setInvestigateTarget(null)}
        currentClientIp={currentClientIp}
        blockedSet={blockedSet}
        onBlockIp={onBlockIp}
        onUnblockIp={onUnblockIp}
        onSelectTarget={(next) => setInvestigateTarget(next)}
        onFilterByRequestId={(reqId) => {
          setRequestIdFilter(reqId);
          setPage(0);
        }}
      />
    </div>
  );
}
