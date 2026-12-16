import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronUp,
  ChevronDown,
  ShieldAlert,
  ShieldCheck,
  Ban,
  Unlock,
  Power,
  Plus,
  Flame,
  ClipboardList,
  RefreshCw,
} from "lucide-react";
import {
  Card,
  SectionHeader,
  Button,
  Badge,
  TableSkeleton,
  EmptyState,
  SearchBox,
  Pagination,
  usePaged,
  inputCls,
} from "./ui";
import { get, post, del, list, dateTimeFmt, errMsg, type AuditLog } from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import SecurityEventsPanel from "./security/SecurityEventsPanel";

type SortKey = "timestamp" | "user" | "action" | "resource" | "ip";
type SortDir = "asc" | "desc";

interface BlockedIpEntry {
  ip: string;
  reason?: string | null;
  created_at?: string | null;
}

interface SecurityStateResponse {
  maintenance: boolean;
  current_client_ip: string;
  blocked_ips: BlockedIpEntry[];
}

export default function AuditLogsTab() {
  const { toast } = useToast();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Firewall & Maintenance state
  const [maintenance, setMaintenance] = useState(false);
  const [currentClientIp, setCurrentClientIp] = useState("");
  const [blockedIps, setBlockedIps] = useState<BlockedIpEntry[]>([]);
  const [newBlockIp, setNewBlockIp] = useState("");
  const [newBlockReason, setNewBlockReason] = useState("");
  const [secBusy, setSecBusy] = useState(false);

  // Collapsible section states (all expanded by default for true 3-in-1 view)
  const [eventsOpen, setEventsOpen] = useState(true);
  const [auditOpen, setAuditOpen] = useState(true);

  const firewallRef = useRef<HTMLDivElement>(null);
  const eventsRef = useRef<HTMLDivElement>(null);
  const auditRef = useRef<HTMLDivElement>(null);

  const [sortKey, setSortKey] = useState<SortKey>("timestamp");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [search, setSearch] = useState("");

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const [logsData, secData] = await Promise.all([
          get<unknown>("/admin/audit-logs/"),
          get<SecurityStateResponse>("/admin/audit-logs/security").catch(() => null),
        ]);
        setLogs(list<AuditLog>(logsData));
        if (secData) {
          setMaintenance(Boolean(secData.maintenance));
          setCurrentClientIp(secData.current_client_ip || "");
          setBlockedIps(Array.isArray(secData.blocked_ips) ? secData.blocked_ips : []);
        }
      } catch (e) {
        if (!silent) toast(errMsg(e), "error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast],
  );

  useAdminLiveSync({
    topic: "audit",
    onSync: () => void load(true),
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      get<unknown>("/admin/audit-logs/"),
      get<SecurityStateResponse>("/admin/audit-logs/security").catch(() => null),
    ])
      .then(([logsData, secData]) => {
        if (!active) return;
        setLogs(list<AuditLog>(logsData));
        if (secData) {
          setMaintenance(Boolean(secData.maintenance));
          setCurrentClientIp(secData.current_client_ip || "");
          setBlockedIps(Array.isArray(secData.blocked_ips) ? secData.blocked_ips : []);
        }
      })
      .catch((e) => {
        if (active) toast(errMsg(e), "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>, ensureOpen?: () => void) => {
    ensureOpen?.();
    window.requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleToggleMaintenance = async () => {
    const nextState = !maintenance;
    setSecBusy(true);
    try {
      await post("/admin/audit-logs/security/maintenance", { enabled: nextState });
      setMaintenance(nextState);
      toast(
        nextState
          ? "Modul Mentenanță a fost ACTIVAT (cererile publice primesc 503)."
          : "Modul Mentenanță a fost DEZACTIVAT. Platforma este din nou online!",
        nextState ? "info" : "success",
      );
      await load(true);
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSecBusy(false);
    }
  };

  const handleBlockIp = async (ipToBlock: string, reasonToUse?: string) => {
    const ipClean = ipToBlock.trim();
    if (!ipClean) return;
    setSecBusy(true);
    try {
      await post("/admin/audit-logs/security/block-ip", {
        ip: ipClean,
        reason: (reasonToUse || newBlockReason || "Blocat din Panoul Admin").trim(),
      });
      toast(`Adresa IP ${ipClean} a fost adăugată în Firewall Blacklist.`, "success");
      setNewBlockIp("");
      setNewBlockReason("");
      await load(true);
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSecBusy(false);
    }
  };

  const handleUnblockIp = async (ipToUnblock: string) => {
    setSecBusy(true);
    try {
      await del(`/admin/audit-logs/security/block-ip?ip=${encodeURIComponent(ipToUnblock)}`);
      toast(`Adresa IP ${ipToUnblock} a fost deblocată.`, "success");
      await load(true);
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSecBusy(false);
    }
  };

  const blockedSet = useMemo(() => new Set(blockedIps.map((b) => b.ip)), [blockedIps]);

  const sorted = useMemo(() => {
    const getVal = (log: AuditLog, key: SortKey): string => {
      switch (key) {
        case "timestamp":
          return log.timestamp || log.created_at || "";
        case "user":
          return log.user_email || String(log.user_id || "");
        case "action":
          return log.action || "";
        case "resource":
          return log.resource || log.resource_type || "";
        case "ip":
          return log.ip_address || log.ip || "";
      }
    };
    let result = [...logs];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((log) => {
        const fields = [
          log.user_email,
          log.action,
          log.resource,
          log.resource_type,
          log.ip_address,
          log.ip,
          String(log.user_id || ""),
        ];
        return fields.some((f) => (f || "").toLowerCase().includes(q));
      });
    }
    result.sort((a, b) => {
      const av = getVal(a, sortKey);
      const bv = getVal(b, sortKey);
      const cmp = av.localeCompare(bv);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return result;
  }, [logs, sortKey, sortDir, search]);

  const paged = usePaged(sorted, 15);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const renderSortIcon = (col: SortKey) =>
    sortKey === col ? (
      sortDir === "asc" ? (
        <ChevronUp size={12} />
      ) : (
        <ChevronDown size={12} />
      )
    ) : (
      <span className="opacity-20">
        <ChevronDown size={12} />
      </span>
    );

  const actionTone = (action?: string | null) => {
    if (!action) return "muted" as const;
    const a = action.toLowerCase();
    if (a.includes("delete") || a.includes("remove") || a.includes("block")) return "red" as const;
    if (a.includes("create") || a.includes("add") || a.includes("unblock")) return "green" as const;
    if (a.includes("update") || a.includes("edit") || a.includes("patch")) return "navy" as const;
    return "muted" as const;
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Centru de control 3-în-1"
        title="Securitate, firewall și audit"
        description="Totul într-un singur ecran: control rapid mentenanță & IP-uri blocate, evenimente de securitate în timp real și jurnalul complet de audit."
        action={
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollToSection(firewallRef)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-[12px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/50 transition cursor-pointer"
            >
              <Flame size={13} className="text-[#0284c7]" />
              Firewall
              {blockedIps.length > 0 && (
                <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-extrabold text-rose-700 tabular-nums">
                  {blockedIps.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(eventsRef, () => setEventsOpen(true))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-[12px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/50 transition cursor-pointer"
            >
              <ShieldAlert size={13} className="text-[#0284c7]" />
              Evenimente
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(auditRef, () => setAuditOpen(true))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-[12px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/50 transition cursor-pointer"
            >
              <ClipboardList size={13} className="text-[#0284c7]" />
              Audit
              <span className="rounded-md bg-sky-50 px-1.5 py-0.5 text-[10px] font-extrabold text-[#0369a1] tabular-nums">
                {logs.length}
              </span>
            </button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => void load()}
              aria-label="Reîncarcă"
              title="Reîncarcă datele"
            >
              <RefreshCw size={13} />
            </Button>
          </div>
        }
      />

      {/* ── 1. CONTROL RAPID: MENTENANȚĂ & FIREWALL IP BLACKLIST ── */}
      <div ref={firewallRef} className="scroll-mt-24 grid gap-4 lg:grid-cols-12">
        {/* Card Mentenanță (compact) */}
        <Card className="p-5 lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  maintenance
                    ? "bg-rose-50 border-rose-200/80 text-rose-700"
                    : "bg-sky-50 border-sky-200/80 text-[#0284c7]"
                }`}
              >
                {maintenance ? <ShieldAlert size={19} /> : <ShieldCheck size={19} />}
              </span>
              <div className="min-w-0">
                <h3 className="m-0 text-[15px] font-extrabold text-[#0f2950] leading-tight">
                  Mod mentenanță platformă
                </h3>
                <p className="m-0 mt-0.5 text-[12px] text-slate-500 truncate">
                  IP-ul tău:{" "}
                  <code className="font-mono font-bold text-[#0f2950]">{currentClientIp || "—"}</code>
                </p>
              </div>
            </div>
            <Badge tone={maintenance ? "red" : "green"}>
              {maintenance ? "503 Activ" : "Online"}
            </Badge>
          </div>

          <p className="m-0 text-[12.5px] text-slate-600 leading-relaxed">
            Blochează temporar accesul public (răspuns <code className="text-[11.5px]">503</code>), păstrând panoul admin disponibil.
          </p>

          <Button
            size="sm"
            variant={maintenance ? "primary" : "ghost"}
            onClick={() => void handleToggleMaintenance()}
            disabled={secBusy}
            className={`w-full justify-center ${
              maintenance ? "" : "border-rose-200 text-rose-700 hover:bg-rose-50 hover:border-rose-300"
            }`}
          >
            <Power size={14} />
            {maintenance ? "Dezactivează mentenanța (repornește site-ul)" : "Activează modul de mentenanță"}
          </Button>
        </Card>

        {/* Card Firewall IP Blacklist (compact & mereu la îndemână) */}
        <Card className="p-5 lg:col-span-7 flex flex-col justify-between gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-sky-300">
                <Flame size={16} />
              </span>
              <div>
                <h3 className="m-0 text-[15px] font-extrabold text-[#0f2950] leading-tight">
                  Firewall & IP-uri blocate
                </h3>
                <p className="m-0 mt-0.5 text-[11.5px] text-slate-500">
                  Blocare instantanee sau direct din tabelele de mai jos
                </p>
              </div>
            </div>
            <Badge tone={blockedIps.length > 0 ? "red" : "navy"}>
              {blockedIps.length} {blockedIps.length === 1 ? "IP blocat" : "IP-uri blocate"}
            </Badge>
          </div>

          <div className="grid gap-2 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <input
                value={newBlockIp}
                onChange={(e) => setNewBlockIp(e.target.value)}
                placeholder="IP (ex: 198.51.100.12)"
                className={`${inputCls} py-2 text-[12.5px]`}
              />
            </div>
            <div className="sm:col-span-5">
              <input
                value={newBlockReason}
                onChange={(e) => setNewBlockReason(e.target.value)}
                placeholder="Motiv (opțional)"
                className={`${inputCls} py-2 text-[12.5px]`}
              />
            </div>
            <div className="sm:col-span-3 flex">
              <Button
                size="sm"
                variant="danger"
                onClick={() => void handleBlockIp(newBlockIp)}
                disabled={secBusy || !newBlockIp.trim()}
                className="w-full justify-center"
              >
                <Plus size={14} /> Blochează
              </Button>
            </div>
          </div>

          {blockedIps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-[#f8fafd] px-4 py-2.5 text-[12px] text-slate-500">
              Nicio adresă IP blocată acum — toate conexiunile legitime sunt permise.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto pt-0.5">
              {blockedIps.map((item) => (
                <div
                  key={item.ip}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50/70 px-3 py-1.5 text-[12px]"
                  title={item.reason || "Blocat manual"}
                >
                  <code className="font-mono font-bold text-rose-700">{item.ip}</code>
                  {item.reason && (
                    <span className="max-w-[160px] truncate text-[11px] text-rose-900/70">
                      · {item.reason}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleUnblockIp(item.ip)}
                    disabled={secBusy}
                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-rose-200 px-2 py-0.5 text-[10.5px] font-bold text-[#0f2950] hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition cursor-pointer"
                  >
                    <Unlock size={10} /> Deblochează
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* ── 2. EVENIMENTE DE SECURITATE (LIVE + INVESTIGARE) ── */}
      <div ref={eventsRef} className="scroll-mt-24 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 border border-sky-200/80 text-[#0284c7]">
              <ShieldAlert size={16} />
            </span>
            <div>
              <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
                Evenimente de securitate
              </h3>
              <p className="m-0 text-[12px] text-slate-500">
                Încercări refuzate, limite depășite, accese neautorizate și investigare după Request ID sau IP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEventsOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#0f2950] hover:border-sky-300 transition cursor-pointer shrink-0"
          >
            {eventsOpen ? (
              <>
                Restrânge <ChevronUp size={14} />
              </>
            ) : (
              <>
                Extinde <ChevronDown size={14} />
              </>
            )}
          </button>
        </div>

        {eventsOpen && (
          <SecurityEventsPanel
            currentClientIp={currentClientIp}
            blockedSet={blockedSet}
            secBusy={secBusy}
            onBlockIp={handleBlockIp}
            onUnblockIp={handleUnblockIp}
          />
        )}
      </div>

      {/* ── 3. JURNAL DE AUDIT (ACȚIUNI ADMINISTRATIVE) ── */}
      <div ref={auditRef} className="scroll-mt-24 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f0f5fb] border border-slate-200/80 text-[#0f2950]">
              <ClipboardList size={16} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
                  Jurnal de audit
                </h3>
                <span className="rounded-full bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0369a1] tabular-nums">
                  {logs.length}
                </span>
              </div>
              <p className="m-0 text-[12px] text-slate-500">
                Istoricul complet al modificărilor efectuate de administratori și personal
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {auditOpen && (
              <SearchBox
                value={search}
                onChange={setSearch}
                placeholder="Caută utilizator, acțiune, IP…"
                className="w-64"
              />
            )}
            <button
              type="button"
              onClick={() => setAuditOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#0f2950] hover:border-sky-300 transition cursor-pointer shrink-0"
            >
              {auditOpen ? (
                <>
                  Restrânge <ChevronUp size={14} />
                </>
              ) : (
                <>
                  Extinde <ChevronDown size={14} />
                </>
              )}
            </button>
          </div>
        </div>

        {auditOpen && (
          <Card>
            {loading ? (
              <TableSkeleton rows={8} />
            ) : sorted.length === 0 ? (
              <EmptyState
                title="Nicio acțiune înregistrată"
                hint="Jurnalul se va popula pe măsură ce se efectuează acțiuni."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[880px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#eef2f7] text-[10px] uppercase tracking-[0.18em] text-[#4f6280]">
                      <th className="px-5 py-3 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("timestamp")}
                          className="flex items-center gap-1 hover:text-[#0d2c5c] bg-transparent border-none cursor-pointer text-inherit font-bold uppercase tracking-[0.18em]"
                        >
                          Timestamp {renderSortIcon("timestamp")}
                        </button>
                      </th>
                      <th className="px-5 py-3 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("user")}
                          className="flex items-center gap-1 hover:text-[#0d2c5c] bg-transparent border-none cursor-pointer text-inherit font-bold uppercase tracking-[0.18em]"
                        >
                          Utilizator {renderSortIcon("user")}
                        </button>
                      </th>
                      <th className="px-5 py-3 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("action")}
                          className="flex items-center gap-1 hover:text-[#0d2c5c] bg-transparent border-none cursor-pointer text-inherit font-bold uppercase tracking-[0.18em]"
                        >
                          Acțiune {renderSortIcon("action")}
                        </button>
                      </th>
                      <th className="px-5 py-3 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("resource")}
                          className="flex items-center gap-1 hover:text-[#0d2c5c] bg-transparent border-none cursor-pointer text-inherit font-bold uppercase tracking-[0.18em]"
                        >
                          Resursă {renderSortIcon("resource")}
                        </button>
                      </th>
                      <th className="px-5 py-3 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("ip")}
                          className="flex items-center gap-1 hover:text-[#0d2c5c] bg-transparent border-none cursor-pointer text-inherit font-bold uppercase tracking-[0.18em]"
                        >
                          IP și firewall {renderSortIcon("ip")}
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.slice.map((log) => {
                      const rowIp = log.ip_address || log.ip || "";
                      const isRowBlocked = Boolean(rowIp && blockedSet.has(rowIp));
                      return (
                        <tr key={log.id} className="border-b border-[#f4f6f9] last:border-0 hover:bg-[#f8fbff]/60 transition-colors">
                          <td className="px-5 py-3.5 text-[12.5px] text-[#2a3b52] tabular-nums">
                            {dateTimeFmt(log.timestamp || log.created_at)}
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-[#0d2c5c]">
                            {log.user_email || (log.user_id ? `#${log.user_id}` : "—")}
                          </td>
                          <td className="px-5 py-3.5">
                            <Badge tone={actionTone(log.action)}>{log.action || "—"}</Badge>
                          </td>
                          <td className="px-5 py-3.5 text-[#2a3b52]">
                            {log.resource || log.resource_type || "—"}
                            {log.resource_id && (
                              <span className="ml-1 text-[12px] text-[#6b7c99]">#{log.resource_id}</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-[12.5px] text-[#4f6280]">
                            <div className="flex items-center gap-2">
                              <code className="font-mono">{rowIp || "—"}</code>
                              {rowIp && rowIp !== currentClientIp && (
                                isRowBlocked ? (
                                  <button
                                    type="button"
                                    onClick={() => void handleUnblockIp(rowIp)}
                                    className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                                  >
                                    <Unlock size={10} /> Deblochează
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleBlockIp(rowIp, `Blocat din Audit (${log.action || "activitate"})`)
                                    }
                                    className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                                  >
                                    <Ban size={10} /> Blochează
                                  </button>
                                )
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <Pagination
                  page={paged.page}
                  pages={paged.pages}
                  total={paged.total}
                  perPage={paged.perPage}
                  onPage={paged.setPage}
                  onPerPageChange={paged.setPerPage}
                />
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
