import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronUp,
  ChevronDown,
  ShieldAlert,
  ShieldCheck,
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
  inputCls,
} from "./ui";
import { get, post, del, list, errMsg, type AuditLog } from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import SecurityEventsPanel from "./security/SecurityEventsPanel";
import AuditJournalPanel from "./security/AuditJournalPanel";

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

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Centru de control 3-în-1"
        title="Securitate, firewall și audit"
        description="Totul într-un singur ecran: control rapid mentenanță și IP-uri blocate, evenimente de securitate în timp real și jurnalul complet de audit."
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
                  Firewall și IP-uri blocate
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
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#eef5fc] border border-[#dce6f2] text-[#133466]">
              <ClipboardList size={16} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="m-0 text-[16px] font-bold text-[#133466]">
                  Jurnal de audit
                </h3>
                <span className="rounded-full bg-[#eef5fc] border border-[#dce6f2] px-2.5 py-0.5 text-[11px] font-bold text-[#133466] tabular-nums">
                  {logs.length}
                </span>
              </div>
              <p className="m-0 text-[12px] text-slate-500">
                Istoricul complet al modificărilor și sesiunilor efectuate de administratori și personal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAuditOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#dce6f2] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#133466] hover:border-sky-300 transition cursor-pointer shrink-0"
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

        {auditOpen && (
          <AuditJournalPanel
            logs={logs}
            loading={loading}
            currentClientIp={currentClientIp}
            blockedSet={blockedSet}
            secBusy={secBusy}
            onBlockIp={handleBlockIp}
            onUnblockIp={handleUnblockIp}
          />
        )}
      </div>
    </div>
  );
}
