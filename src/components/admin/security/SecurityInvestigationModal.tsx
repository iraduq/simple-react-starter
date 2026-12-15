import { useEffect, useMemo, useState } from "react";
import {
  Ban,
  Clock,
  Copy,
  FileSearch,
  Globe,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  UserCheck,
  UserX,
  Activity,
} from "lucide-react";
import { Badge, Button, EmptyState, Modal, TableSkeleton } from "../ui";
import { dateTimeFmt, errMsg } from "../../../lib/admin";
import {
  investigateSecurityTarget,
  listSecurityEvents,
  type InvestigationResponse,
  type SecurityEventItem,
} from "../../../services/securityEventsService";
import { getEventTypeLabel, getSeverityMeta } from "./securityEventMeta";
import { useToast } from "../../Toast";

export interface InvestigationTarget {
  ip?: string;
  email?: string;
  requestId?: string;
}

interface SecurityInvestigationModalProps {
  target: InvestigationTarget | null;
  onClose: () => void;
  currentClientIp: string;
  blockedSet: Set<string>;
  onBlockIp: (ip: string, reason?: string) => Promise<void>;
  onUnblockIp: (ip: string) => Promise<void>;
  onSelectTarget: (next: InvestigationTarget) => void;
  onFilterByRequestId: (requestId: string) => void;
}

const HOURS_OPTIONS = [
  { hours: 24, label: "24 ore" },
  { hours: 168, label: "7 zile" },
  { hours: 720, label: "30 zile" },
  { hours: 2160, label: "90 zile" },
] as const;

export default function SecurityInvestigationModal({
  target,
  onClose,
  currentClientIp,
  blockedSet,
  onBlockIp,
  onUnblockIp,
  onSelectTarget,
  onFilterByRequestId,
}: SecurityInvestigationModalProps) {
  const { toast } = useToast();
  const [hours, setHours] = useState<number>(168);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [investigation, setInvestigation] = useState<InvestigationResponse | null>(null);
  const [requestEvents, setRequestEvents] = useState<SecurityEventItem[]>([]);
  const [timelineTab, setTimelineTab] = useState<"all" | "security" | "audit">("all");
  const [busyAction, setBusyAction] = useState(false);

  const isRequestMode = Boolean(target?.requestId && !target?.ip && !target?.email);

  const fetchInvestigation = async (activeTarget: InvestigationTarget, activeHours: number) => {
    setLoading(true);
    setError(null);
    try {
      if (activeTarget.requestId && !activeTarget.ip && !activeTarget.email) {
        const events = await listSecurityEvents({
          request_id: activeTarget.requestId,
          limit: 100,
        });
        setRequestEvents(events);
        setInvestigation(null);
      } else {
        const res = await investigateSecurityTarget({
          ip: activeTarget.ip,
          email: activeTarget.email,
          hours: activeHours,
        });
        setInvestigation(res);
        setRequestEvents([]);
      }
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!target) {
        setInvestigation(null);
        setRequestEvents([]);
        setError(null);
        return;
      }
      setTimelineTab("all");
      void fetchInvestigation(target, hours);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [target, hours]);

  const copyText = (value: string, label: string) => {
    navigator.clipboard?.writeText(value).then(
      () => toast(`${label} copiat: ${value}`, "success"),
      () => toast("Nu am putut copia în clipboard.", "error"),
    );
  };

  const timelineItems = useMemo(() => {
    if (!investigation) return [];
    const secItems = (investigation.security_events || []).map((ev) => ({
      kind: "security" as const,
      id: `sec-${ev.id}`,
      ts: ev.last_seen_at || ev.created_at,
      event: ev,
    }));
    const auditItems = (investigation.audit_logs || []).map((al) => ({
      kind: "audit" as const,
      id: `aud-${al.id}`,
      ts: al.created_at,
      audit: al,
    }));
    const merged =
      timelineTab === "security"
        ? secItems
        : timelineTab === "audit"
          ? auditItems
          : [...secItems, ...auditItems];
    return merged.sort((a, b) => (b.ts || "").localeCompare(a.ts || ""));
  }, [investigation, timelineTab]);

  const title = isRequestMode
    ? `Investigare cerere #${target?.requestId}`
    : target?.ip && target?.email
      ? `Investigare ${target.ip} · ${target.email}`
      : target?.ip
        ? `Investigare IP ${target.ip}`
        : target?.email
          ? `Investigare cont ${target.email}`
          : "Investigare securitate";

  const subtitle = isRequestMode
    ? "Toate evenimentele de securitate asociate acestui request_id."
    : "Corelare completă: stare firewall, stare cont, evenimente de securitate și jurnal de audit.";

  const activeIp = investigation?.ip || target?.ip || "";
  const isIpBlocked = Boolean(
    activeIp && (investigation?.ip_block || blockedSet.has(activeIp)),
  );

  const handleIpAction = async (block: boolean) => {
    if (!activeIp) return;
    setBusyAction(true);
    try {
      if (block) {
        await onBlockIp(activeIp, "Blocat din Investigare Securitate");
      } else {
        await onUnblockIp(activeIp);
      }
      if (target) {
        await fetchInvestigation(target, hours);
      }
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <Modal
      open={Boolean(target)}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      width="max-w-4xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          {!isRequestMode ? (
            <div className="flex items-center gap-1.5">
              {HOURS_OPTIONS.map((opt) => (
                <button
                  key={opt.hours}
                  type="button"
                  onClick={() => setHours(opt.hours)}
                  className={`rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition-colors cursor-pointer border ${
                    hours === opt.hours
                      ? "bg-[#0f2950] text-white border-[#0f2950]"
                      : "bg-white text-slate-600 border-slate-200 hover:border-sky-300"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-[12px] text-slate-500">
              {requestEvents.length}{" "}
              {requestEvents.length === 1 ? "eveniment găsit" : "evenimente găsite"}
            </div>
          )}

          <div className="flex items-center gap-2">
            {target && (
              <Button
                variant="ghost"
                size="sm"
                disabled={loading}
                onClick={() => void fetchInvestigation(target, hours)}
              >
                <RefreshCw size={13.5} className={loading ? "animate-spin" : ""} />
                Reîmprospătează
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={onClose}>
              Închide
            </Button>
          </div>
        </div>
      }
    >
      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-[13px] font-medium text-rose-700">
          {error}
        </div>
      ) : isRequestMode ? (
        /* ── REQUEST ID TRACE MODE ── */
        <div className="space-y-4">
          {requestEvents.length === 0 ? (
            <EmptyState
              title="Niciun eveniment pentru acest ID de cerere"
              hint={`Nu s-au găsit evenimente de securitate cu request_id = ${target?.requestId}.`}
            />
          ) : (
            requestEvents.map((ev) => {
              const sev = getSeverityMeta(ev.severity);
              return (
                <div
                  key={ev.id}
                  className="rounded-2xl border border-slate-200/90 bg-[#f8fbff] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={sev.tone}>{sev.label}</Badge>
                        <span className="text-[14px] font-extrabold text-[#081c3b]">
                          {getEventTypeLabel(ev.event_type)}
                        </span>
                        <code className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[11px] text-slate-600">
                          {ev.event_type}
                        </code>
                        {ev.occurrences > 1 && (
                          <Badge tone="gold">×{ev.occurrences}</Badge>
                        )}
                      </div>
                      <div className="text-[12px] text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>{dateTimeFmt(ev.created_at)}</span>
                        {ev.method && ev.path && (
                          <code className="font-mono font-bold text-[#0f2950]">
                            {ev.method} {ev.path}
                          </code>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {ev.ip_address && (
                        <button
                          type="button"
                          onClick={() => onSelectTarget({ ip: ev.ip_address || undefined })}
                          className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0369a1] hover:bg-sky-50 cursor-pointer"
                        >
                          <Globe size={11.5} />
                          Investighează IP ({ev.ip_address})
                        </button>
                      )}
                      {ev.user_email && (
                        <button
                          type="button"
                          onClick={() => onSelectTarget({ email: ev.user_email || undefined })}
                          className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0369a1] hover:bg-sky-50 cursor-pointer"
                        >
                          <FileSearch size={11.5} />
                          Investighează cont ({ev.user_email})
                        </button>
                      )}
                    </div>
                  </div>

                  {ev.user_agent && (
                    <div className="text-[11.5px] text-slate-500 break-all">
                      <span className="font-bold text-slate-600">User-Agent:</span>{" "}
                      {ev.user_agent}
                    </div>
                  )}

                  {ev.details && Object.keys(ev.details).length > 0 && (
                    <pre className="rounded-xl border border-slate-200 bg-white p-3 text-[11.5px] font-mono text-slate-700 overflow-x-auto m-0">
                      {JSON.stringify(ev.details, null, 2)}
                    </pre>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : investigation ? (
        /* ── IP / ACCOUNT INVESTIGATION MODE ── */
        <div className="space-y-5">
          {/* Status cards: IP Firewall + Account */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {activeIp && (
              <div
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                  isIpBlocked
                    ? "border-rose-200 bg-rose-50/70"
                    : "border-slate-200 bg-[#f8fbff]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isIpBlocked
                          ? "bg-rose-100 text-rose-700"
                          : "bg-sky-100 text-[#0284c7]"
                      }`}
                    >
                      {isIpBlocked ? <ShieldAlert size={18} /> : <ShieldCheck size={18} />}
                    </span>
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                        Stare Firewall IP
                      </span>
                      <code className="text-[14px] font-extrabold text-[#081c3b]">
                        {activeIp}
                      </code>
                    </div>
                  </div>
                  <Badge tone={isIpBlocked ? "red" : "green"}>
                    {isIpBlocked ? "Blocat" : "Activ"}
                  </Badge>
                </div>

                {investigation.ip_block?.reason && (
                  <p className="text-[12px] text-rose-800 m-0">
                    <strong>Motiv:</strong> {investigation.ip_block.reason}
                    {investigation.ip_block.created_at && (
                      <span className="text-rose-600">
                        {" "}
                        · {dateTimeFmt(investigation.ip_block.created_at)}
                      </span>
                    )}
                  </p>
                )}

                {activeIp !== currentClientIp && (
                  <div className="pt-1">
                    {isIpBlocked ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busyAction}
                        onClick={() => void handleIpAction(false)}
                        className="w-full"
                      >
                        <Unlock size={13.5} className="text-emerald-600" />
                        Deblochează acest IP
                      </Button>
                    ) : (
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={busyAction}
                        onClick={() => void handleIpAction(true)}
                        className="w-full"
                      >
                        <Ban size={13.5} />
                        Blochează acest IP în Firewall
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}

            {investigation.account && (
              <div className="rounded-2xl border border-slate-200 bg-[#f8fbff] p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        !investigation.account.exists ||
                        investigation.account.is_active === false ||
                        investigation.account.locked_until
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {investigation.account.exists ? (
                        <UserCheck size={18} />
                      ) : (
                        <UserX size={18} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                        Cont vizat
                      </span>
                      <span className="block truncate text-[13.5px] font-extrabold text-[#081c3b]">
                        {investigation.account.email}
                      </span>
                    </div>
                  </div>
                  <Badge
                    tone={
                      !investigation.account.exists
                        ? "muted"
                        : investigation.account.is_active === false
                          ? "red"
                          : investigation.account.locked_until
                            ? "gold"
                            : "green"
                    }
                  >
                    {!investigation.account.exists
                      ? "Inexistent"
                      : investigation.account.is_active === false
                        ? "Dezactivat"
                        : investigation.account.locked_until
                          ? "Blocat temp."
                          : "Activ"}
                  </Badge>
                </div>

                {investigation.account.exists && (
                  <div className="grid grid-cols-2 gap-2 pt-1 text-[12px]">
                    <div className="rounded-xl bg-white border border-slate-200/80 px-3 py-2">
                      <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                        Login-uri eșuate
                      </span>
                      <span className="font-extrabold text-[#081c3b] tabular-nums">
                        {investigation.account.failed_login_attempts ?? 0}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200/80 px-3 py-2">
                      <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                        Blocat până la
                      </span>
                      <span className="font-bold text-[#081c3b] text-[11.5px]">
                        {investigation.account.locked_until
                          ? dateTimeFmt(investigation.account.locked_until)
                          : "—"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Apariții totale
              </span>
              <span className="text-[20px] font-extrabold text-[#081c3b] tabular-nums">
                {investigation.stats.occurrences}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Evenimente
              </span>
              <span className="text-[20px] font-extrabold text-[#0284c7] tabular-nums">
                {investigation.stats.events}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Prima apariție
              </span>
              <span className="text-[12px] font-bold text-[#081c3b]">
                {investigation.stats.first_seen
                  ? dateTimeFmt(investigation.stats.first_seen)
                  : "—"}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Ultima apariție
              </span>
              <span className="text-[12px] font-bold text-[#081c3b]">
                {investigation.stats.last_seen
                  ? dateTimeFmt(investigation.stats.last_seen)
                  : "—"}
              </span>
            </div>
          </div>

          {/* Breakdown by type */}
          {Object.keys(investigation.stats.by_type || {}).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(investigation.stats.by_type).map(([type, count]) => (
                <span
                  key={type}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200/80 px-3 py-1 text-[11.5px] font-bold text-[#0f2950]"
                >
                  <span>{getEventTypeLabel(type)}</span>
                  <span className="rounded-full bg-[#0f2950] px-1.5 py-0.5 text-[10px] text-white tabular-nums">
                    {count}
                  </span>
                </span>
              ))}
            </div>
          )}

          {/* Timeline tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
            <div className="flex items-center gap-1.5">
              {[
                {
                  key: "all" as const,
                  label: `Cronologie (${investigation.security_events.length + investigation.audit_logs.length})`,
                },
                {
                  key: "security" as const,
                  label: `Securitate (${investigation.security_events.length})`,
                },
                {
                  key: "audit" as const,
                  label: `Audit (${investigation.audit_logs.length})`,
                },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTimelineTab(t.key)}
                  className={`rounded-xl px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer border ${
                    timelineTab === t.key
                      ? "bg-[#0f2950] text-white border-[#0f2950]"
                      : "bg-white text-slate-600 border-slate-200 hover:border-sky-300"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-[11.5px] text-slate-400">
              <Clock size={12} /> Din {dateTimeFmt(investigation.since)}
            </span>
          </div>

          {/* Unified chronological timeline */}
          {timelineItems.length === 0 ? (
            <EmptyState
              title="Nicio activitate în intervalul selectat"
              hint="Extinde fereastra de timp (ex: 30 zile sau 90 zile) pentru a verifica istoricul mai vechi."
            />
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {timelineItems.map((entry) => {
                if (entry.kind === "security") {
                  const ev = entry.event;
                  const sev = getSeverityMeta(ev.severity);
                  return (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-slate-200/90 bg-white p-3.5 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone={sev.tone}>{sev.label}</Badge>
                          <span className="text-[13px] font-bold text-[#081c3b]">
                            {getEventTypeLabel(ev.event_type)}
                          </span>
                          {ev.occurrences > 1 && (
                            <Badge tone="gold">×{ev.occurrences}</Badge>
                          )}
                        </div>
                        <span className="text-[11.5px] text-slate-400 tabular-nums">
                          {dateTimeFmt(ev.last_seen_at || ev.created_at)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-600">
                        {ev.method && ev.path && (
                          <code className="font-mono text-[#0f2950] font-semibold">
                            {ev.method} {ev.path}
                          </code>
                        )}
                        {ev.ip_address && <span>IP: {ev.ip_address}</span>}
                        {ev.user_email && <span>Cont: {ev.user_email}</span>}
                        {ev.request_id && (
                          <span className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onFilterByRequestId(ev.request_id!);
                                onClose();
                              }}
                              className="rounded bg-sky-50 border border-sky-200 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#0369a1] hover:bg-sky-100 cursor-pointer"
                            >
                              req:{ev.request_id}
                            </button>
                            <button
                              type="button"
                              onClick={() => copyText(ev.request_id!, "Request ID")}
                              className="text-slate-400 hover:text-[#0284c7] cursor-pointer bg-transparent border-none p-0.5"
                              aria-label="Copiază request ID"
                            >
                              <Copy size={11} />
                            </button>
                          </span>
                        )}
                      </div>

                      {ev.details && Object.keys(ev.details).length > 0 && (
                        <div className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] font-mono text-slate-600 break-all">
                          {JSON.stringify(ev.details)}
                        </div>
                      )}
                    </div>
                  );
                }

                const al = entry.audit;
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-slate-200/75 bg-slate-50/70 p-3.5 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone="muted">
                          <Activity size={10} className="mr-1" /> Audit
                        </Badge>
                        <span className="text-[13px] font-bold text-[#0f2950]">
                          {al.action}
                        </span>
                        {al.resource && (
                          <span className="text-[12px] text-slate-500">
                            · {al.resource}
                          </span>
                        )}
                      </div>
                      <span className="text-[11.5px] text-slate-400 tabular-nums">
                        {dateTimeFmt(al.created_at)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-slate-500">
                      {al.user_email && <span>{al.user_email}</span>}
                      {al.ip_address && <code className="font-mono">{al.ip_address}</code>}
                      {al.request_id && (
                        <code className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-mono text-[10.5px]">
                          req:{al.request_id}
                        </code>
                      )}
                      {al.details && <span className="text-slate-600">{al.details}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
}
