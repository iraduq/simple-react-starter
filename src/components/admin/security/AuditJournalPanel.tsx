import { useMemo, useState } from "react";
import {
  Activity,
  Ban,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  EyeOff,
  Flame,
  Globe,
  KeyRound,
  LogIn,
  LogOut,
  Pencil,
  PlusCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, EmptyState, Pagination, SearchBox, TableSkeleton, usePaged } from "../ui";
import { dateTimeFmt, type AuditLog } from "../../../lib/admin";

type SortKey = "timestamp" | "user" | "action" | "resource" | "ip";
type SortDir = "asc" | "desc";
type AuditCategory = "all" | "auth" | "session" | "changes" | "security";

interface ActionVisual {
  label: string;
  scope: string;
  category: Exclude<AuditCategory, "all">;
  pillCls: string;
  dotCls: string;
  icon: LucideIcon;
}

function resolveActionVisual(rawAction?: string | null): ActionVisual {
  const code = (rawAction || "").trim().toUpperCase();
  const lower = code.toLowerCase();

  if (code === "TOKEN_REFRESHED" || lower.includes("token_refresh")) {
    return {
      label: "Reîmprospătare sesiune",
      scope: "Sesiune JWT activă",
      category: "session",
      pillCls: "bg-[#f4f8fd] text-[#476082] border-[#dce6f2]",
      dotCls: "bg-sky-400",
      icon: RefreshCw,
    };
  }
  if (lower.includes("login_fail") || lower.includes("invalid") || lower.includes("denied") || lower.includes("unauthorized")) {
    return {
      label: "Autentificare refuzată",
      scope: "Acces cont",
      category: "security",
      pillCls: "bg-rose-50 text-rose-700 border-rose-200/85",
      dotCls: "bg-rose-500",
      icon: ShieldAlert,
    };
  }
  if (lower.includes("login")) {
    return {
      label: "Autentificare reușită",
      scope: "Acces cont",
      category: "auth",
      pillCls: "bg-emerald-50 text-emerald-700 border-emerald-200/85",
      dotCls: "bg-emerald-500",
      icon: LogIn,
    };
  }
  if (lower.includes("logout")) {
    return {
      label: "Deconectare",
      scope: "Închidere sesiune",
      category: "auth",
      pillCls: "bg-sky-50 text-[#0369a1] border-sky-200/85",
      dotCls: "bg-[#0284c7]",
      icon: LogOut,
    };
  }
  if (lower.includes("password") || lower.includes("2fa") || lower.includes("mfa") || lower.includes("totp")) {
    return {
      label: lower.includes("password") ? "Schimbare parolă" : "Securitate 2FA",
      scope: "Securitate cont",
      category: "security",
      pillCls: "bg-amber-50 text-amber-800 border-amber-200/85",
      dotCls: "bg-amber-500",
      icon: KeyRound,
    };
  }
  if (lower.includes("unblock")) {
    return {
      label: "Deblocare IP",
      scope: "Firewall platformă",
      category: "security",
      pillCls: "bg-emerald-50 text-emerald-700 border-emerald-200/85",
      dotCls: "bg-emerald-500",
      icon: ShieldCheck,
    };
  }
  if (lower.includes("block") || lower.includes("maintenance") || lower.includes("ban")) {
    return {
      label: lower.includes("maintenance") ? "Mod mentenanță" : "Blocare IP",
      scope: "Firewall & protecție",
      category: "security",
      pillCls: "bg-rose-50 text-rose-700 border-rose-200/85",
      dotCls: "bg-rose-500",
      icon: Flame,
    };
  }
  if (lower.includes("delete") || lower.includes("remove") || lower.includes("cancel")) {
    return {
      label: formatFallbackAction(code),
      scope: "Ștergere / Anulare",
      category: "changes",
      pillCls: "bg-rose-50 text-rose-700 border-rose-200/85",
      dotCls: "bg-rose-500",
      icon: Trash2,
    };
  }
  if (lower.includes("create") || lower.includes("add") || lower.includes("insert")) {
    return {
      label: formatFallbackAction(code),
      scope: "Creare înregistrare",
      category: "changes",
      pillCls: "bg-emerald-50 text-emerald-700 border-emerald-200/85",
      dotCls: "bg-emerald-500",
      icon: PlusCircle,
    };
  }
  if (lower.includes("update") || lower.includes("edit") || lower.includes("patch") || lower.includes("set")) {
    return {
      label: formatFallbackAction(code),
      scope: "Modificare date",
      category: "changes",
      pillCls: "bg-sky-50 text-[#133466] border-sky-200/85",
      dotCls: "bg-[#0284c7]",
      icon: Pencil,
    };
  }

  return {
    label: formatFallbackAction(code) || "Acțiune sistem",
    scope: "Operațiune admin",
    category: "changes",
    pillCls: "bg-[#f4f8fd] text-[#133466] border-[#dce6f2]",
    dotCls: "bg-[#133466]",
    icon: Activity,
  };
}

function formatFallbackAction(code: string): string {
  if (!code) return "Acțiune necunoscută";
  const cleaned = code.replace(/_/g, " ").toLowerCase();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function initialsFromUser(email?: string | null, userId?: string | number | null): string {
  if (email && email.includes("@")) {
    const local = email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "");
    if (local.length >= 2) return local.slice(0, 2).toUpperCase();
    if (local.length === 1) return local.toUpperCase();
  }
  if (userId) return `#${String(userId).slice(0, 2)}`;
  return "SY";
}

function formatRelativeLabel(iso?: string | null, referenceNow?: number): string {
  if (!iso || !referenceNow) return "";
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "";
  const diffMin = Math.max(0, Math.round((referenceNow - ts) / 60000));
  if (diffMin < 1) return "chiar acum";
  if (diffMin < 60) return `acum ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `acum ${diffH} ${diffH === 1 ? "oră" : "ore"}`;
  const diffD = Math.round(diffH / 24);
  return `acum ${diffD} ${diffD === 1 ? "zi" : "zile"}`;
}

interface AuditJournalPanelProps {
  logs: AuditLog[];
  loading: boolean;
  currentClientIp: string;
  blockedSet: Set<string>;
  secBusy: boolean;
  onBlockIp: (ip: string, reason?: string) => Promise<void>;
  onUnblockIp: (ip: string) => Promise<void>;
}

export default function AuditJournalPanel({
  logs,
  loading,
  currentClientIp,
  blockedSet,
  secBusy,
  onBlockIp,
  onUnblockIp,
}: AuditJournalPanelProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<AuditCategory>("all");
  const [hideRefreshes, setHideRefreshes] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("timestamp");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [copiedIp, setCopiedIp] = useState<string | null>(null);

  // Compute deterministic reference timestamp from latest log or mount time
  const referenceNow = useMemo(() => {
    let maxTs = 0;
    for (const l of logs) {
      const t = new Date(l.timestamp || l.created_at || "").getTime();
      if (!Number.isNaN(t) && t > maxTs) maxTs = t;
    }
    return maxTs || undefined;
  }, [logs]);

  const stats = useMemo(() => {
    const users = new Set<string>();
    const ips = new Set<string>();
    const catCounts: Record<AuditCategory, number> = {
      all: logs.length,
      auth: 0,
      session: 0,
      changes: 0,
      security: 0,
    };
    let latestLog: AuditLog | null = null;
    let latestTs = 0;

    for (const log of logs) {
      const u = log.user_email || (log.user_id ? `#${log.user_id}` : "");
      if (u) users.add(u);
      const ip = log.ip_address || log.ip || "";
      if (ip) ips.add(ip);
      const vis = resolveActionVisual(log.action);
      catCounts[vis.category] += 1;

      const ts = new Date(log.timestamp || log.created_at || "").getTime();
      if (!Number.isNaN(ts) && ts >= latestTs) {
        latestTs = ts;
        latestLog = log;
      }
    }

    let blockedInLogs = 0;
    ips.forEach((ip) => {
      if (blockedSet.has(ip)) blockedInLogs += 1;
    });

    return {
      uniqueUsers: users.size,
      uniqueIps: ips.size,
      blockedInLogs,
      catCounts,
      latestLog,
    };
  }, [logs, blockedSet]);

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

    if (hideRefreshes) {
      result = result.filter((l) => (l.action || "").toUpperCase() !== "TOKEN_REFRESHED");
    }

    if (category !== "all") {
      result = result.filter((l) => resolveActionVisual(l.action).category === category);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((log) => {
        const vis = resolveActionVisual(log.action);
        const fields = [
          log.user_email,
          log.action,
          vis.label,
          vis.scope,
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
  }, [logs, hideRefreshes, category, search, sortKey, sortDir]);

  const paged = usePaged(sorted, 12);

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
      <span className="opacity-25">
        <ChevronDown size={12} />
      </span>
    );

  const handleCopyIp = (ip: string) => {
    if (!ip || !navigator.clipboard) return;
    void navigator.clipboard.writeText(ip).then(() => {
      setCopiedIp(ip);
      window.setTimeout(() => {
        setCopiedIp((prev) => (prev === ip ? null : prev));
      }, 1800);
    });
  };

  const handleExportCsv = () => {
    const header = ["Timestamp", "Utilizator", "Actiune", "Eticheta", "Resursa", "IP"];
    const rows = sorted.map((l) => {
      const vis = resolveActionVisual(l.action);
      const res = [l.resource || l.resource_type || vis.scope, l.resource_id ? `#${l.resource_id}` : ""]
        .filter(Boolean)
        .join(" ");
      return [
        l.timestamp || l.created_at || "",
        l.user_email || (l.user_id ? `#${l.user_id}` : ""),
        l.action || "",
        vis.label,
        res,
        l.ip_address || l.ip || "",
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
    });
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "jurnal-audit-hotel-radu.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const categoryTabs: { id: AuditCategory; label: string; count: number }[] = [
    { id: "all", label: "Toate", count: stats.catCounts.all },
    { id: "auth", label: "Autentificare", count: stats.catCounts.auth },
    { id: "changes", label: "Modificări", count: stats.catCounts.changes },
    { id: "security", label: "Securitate", count: stats.catCounts.security },
    { id: "session", label: "Sesiuni", count: stats.catCounts.session },
  ];

  const latestVisual = stats.latestLog ? resolveActionVisual(stats.latestLog.action) : null;

  return (
    <Card className="overflow-hidden border-[#dce6f2]">
      {/* 1. Compact Telemetry Strip */}
      {!loading && logs.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-4 sm:p-5 border-b border-[#e6eef8] bg-[#f8fbff]/70">
          <div className="rounded-2xl border border-[#dce6f2] bg-white px-3.5 py-3 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef5fc] text-[#133466]">
              <Activity size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.11em] text-slate-400">
                Total acțiuni
              </div>
              <div className="text-[18px] font-bold text-[#133466] tabular-nums leading-tight mt-0.5">
                {logs.length}
                <span className="ml-1.5 text-[11px] font-medium text-slate-400">
                  ({logs.length - stats.catCounts.session} cheie)
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#dce6f2] bg-white px-3.5 py-3 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7]">
              <Users size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.11em] text-slate-400">
                Utilizatori activi
              </div>
              <div className="text-[18px] font-bold text-[#133466] tabular-nums leading-tight mt-0.5">
                {stats.uniqueUsers}
                <span className="ml-1.5 text-[11px] font-medium text-slate-400">
                  {stats.uniqueUsers === 1 ? "cont" : "conturi"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#dce6f2] bg-white px-3.5 py-3 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Globe size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.11em] text-slate-400">
                Adrese IP
              </div>
              <div className="text-[18px] font-bold text-[#133466] tabular-nums leading-tight mt-0.5">
                {stats.uniqueIps}
                <span
                  className={`ml-1.5 text-[11px] font-semibold ${
                    stats.blockedInLogs > 0 ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {stats.blockedInLogs > 0 ? `${stats.blockedInLogs} blocate` : "toate permise"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#dce6f2] bg-white px-3.5 py-3 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f4f8fd] text-[#0284c7]">
              <Clock size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.11em] text-slate-400">
                Ultima activitate
              </div>
              <div
                className="text-[13px] font-bold text-[#133466] truncate leading-tight mt-0.5"
                title={latestVisual?.label}
              >
                {latestVisual?.label || "—"}
              </div>
              <div className="text-[11px] text-slate-400 truncate mt-0.5 tabular-nums">
                {stats.latestLog
                  ? dateTimeFmt(stats.latestLog.timestamp || stats.latestLog.created_at)
                  : "—"}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Unified Filter, Search & Actions Toolbar */}
      <div className="p-4 sm:px-5 border-b border-[#e6eef8] flex flex-col gap-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Category Segmented Bar */}
          <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-[#dce6f2] bg-[#f4f8fd] p-1">
            {categoryTabs.map((t) => {
              const active = category === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCategory(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-semibold transition-all border-none cursor-pointer ${
                    active
                      ? "bg-[#0f2950] text-white shadow-[0_6px_14px_-8px_rgba(15,41,80,0.55)]"
                      : "bg-transparent text-slate-600 hover:bg-white/90 hover:text-[#133466]"
                  }`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none ${
                      active
                        ? "bg-white/15 text-sky-100"
                        : "bg-white/80 text-slate-500 ring-1 ring-[#dce6f2]"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + Noise Toggle + Export */}
          <div className="flex flex-wrap items-center gap-2">
            <SearchBox
              value={search}
              onChange={setSearch}
              placeholder="Caută utilizator, acțiune, IP…"
              className="w-full sm:w-64"
            />

            {stats.catCounts.session > 0 && (
              <button
                type="button"
                onClick={() => setHideRefreshes((v) => !v)}
                aria-pressed={hideRefreshes}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[12px] font-semibold transition cursor-pointer ${
                  hideRefreshes
                    ? "bg-sky-50 border-[#0284c7]/45 text-[#0369a1]"
                    : "bg-white border-[#dce6f2] text-slate-600 hover:border-sky-300 hover:text-[#133466]"
                }`}
                title="Ascunde evenimentele automate de reîmprospătare a sesiunii (TOKEN_REFRESHED)"
              >
                <EyeOff size={13} />
                <span>Fără refresh token</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={sorted.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3 py-2 text-[12px] font-semibold text-[#133466] hover:border-sky-300 hover:bg-[#f4f8fd] transition cursor-pointer disabled:opacity-40"
              title="Descarcă înregistrările filtrate ca fișier CSV"
            >
              <Download size={13} className="text-[#0284c7]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Rich Audit Table */}
      {loading ? (
        <TableSkeleton rows={8} />
      ) : sorted.length === 0 ? (
        <div className="p-8">
          <EmptyState
            title="Nicio acțiune potrivită filtrelor"
            hint={
              hideRefreshes
                ? "Ai ascuns reîmprospătările de sesiune. Dezactivează filtrul sau caută alt termen."
                : "Jurnalul se populează automat pe măsură ce echipa efectuează acțiuni."
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#e6eef8] bg-[#f8fbff] text-[10.5px] uppercase tracking-[0.14em] text-[#5a6f8c]">
                <th className="px-5 py-3 font-bold">
                  <button
                    type="button"
                    onClick={() => toggleSort("timestamp")}
                    className="flex items-center gap-1 hover:text-[#133466] bg-transparent border-none cursor-pointer text-inherit font-bold uppercase tracking-[0.14em]"
                  >
                    Moment {renderSortIcon("timestamp")}
                  </button>
                </th>
                <th className="px-5 py-3 font-bold">
                  <button
                    type="button"
                    onClick={() => toggleSort("user")}
                    className="flex items-center gap-1 hover:text-[#133466] bg-transparent border-none cursor-pointer text-inherit font-bold uppercase tracking-[0.14em]"
                  >
                    Utilizator {renderSortIcon("user")}
                  </button>
                </th>
                <th className="px-5 py-3 font-bold">
                  <button
                    type="button"
                    onClick={() => toggleSort("action")}
                    className="flex items-center gap-1 hover:text-[#133466] bg-transparent border-none cursor-pointer text-inherit font-bold uppercase tracking-[0.14em]"
                  >
                    Acțiune {renderSortIcon("action")}
                  </button>
                </th>
                <th className="px-5 py-3 font-bold">
                  <button
                    type="button"
                    onClick={() => toggleSort("resource")}
                    className="flex items-center gap-1 hover:text-[#133466] bg-transparent border-none cursor-pointer text-inherit font-bold uppercase tracking-[0.14em]"
                  >
                    Context / Resursă {renderSortIcon("resource")}
                  </button>
                </th>
                <th className="px-5 py-3 font-bold text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("ip")}
                    className="inline-flex items-center gap-1 hover:text-[#133466] bg-transparent border-none cursor-pointer text-inherit font-bold uppercase tracking-[0.14em]"
                  >
                    IP și stare firewall {renderSortIcon("ip")}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef3f9]">
              {paged.slice.map((log) => {
                const rowIp = log.ip_address || log.ip || "";
                const isRowBlocked = Boolean(rowIp && blockedSet.has(rowIp));
                const isOwnIp = Boolean(rowIp && currentClientIp && rowIp === currentClientIp);
                const vis = resolveActionVisual(log.action);
                const ActionIcon = vis.icon;
                const tsRaw = log.timestamp || log.created_at;
                const rel = formatRelativeLabel(tsRaw, referenceNow);
                const explicitResource = log.resource || log.resource_type;
                const displayUser = log.user_email || (log.user_id ? `Utilizator #${log.user_id}` : "Sistem automat");

                return (
                  <tr
                    key={log.id}
                    className="hover:bg-[#f8fbff] transition-colors"
                  >
                    {/* Moment */}
                    <td className="px-5 py-3.5 align-middle">
                      <div className="flex items-center gap-2.5">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${vis.dotCls}`} />
                        <div>
                          <div className="text-[12.5px] font-semibold text-[#133466] tabular-nums">
                            {dateTimeFmt(tsRaw)}
                          </div>
                          {rel && (
                            <div className="text-[11px] text-slate-400 tabular-nums">
                              {rel}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Utilizator */}
                    <td className="px-5 py-3.5 align-middle">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] text-[11px] font-bold text-[#133466]">
                          {initialsFromUser(log.user_email, log.user_id)}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-[#133466] text-[13px] truncate max-w-[230px]" title={displayUser}>
                            {displayUser}
                          </div>
                          {log.user_id && log.user_email && (
                            <div className="text-[11px] text-slate-400">
                              Cont #{log.user_id}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Acțiune */}
                    <td className="px-5 py-3.5 align-middle">
                      <div className="flex flex-col items-start gap-1">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold ${vis.pillCls}`}
                        >
                          <ActionIcon size={12} className="shrink-0" />
                          <span>{vis.label}</span>
                        </span>
                        {log.action && (
                          <code className="text-[10px] font-mono text-slate-400 pl-1">
                            {log.action}
                          </code>
                        )}
                      </div>
                    </td>

                    {/* Context / Resursă */}
                    <td className="px-5 py-3.5 align-middle">
                      {explicitResource ? (
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce6f2] bg-[#f8fbff] px-2.5 py-1 text-[12px] font-semibold text-[#133466]">
                          <span>{explicitResource}</span>
                          {log.resource_id && (
                            <span className="font-mono text-[11px] text-[#0284c7]">
                              #{log.resource_id}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center rounded-lg bg-[#f4f8fd] px-2.5 py-1 text-[11.5px] font-medium text-slate-500">
                          {vis.scope}
                        </span>
                      )}
                    </td>

                    {/* IP & Firewall */}
                    <td className="px-5 py-3.5 align-middle text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {rowIp ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce6f2] bg-[#f8fbff] px-2.5 py-1 text-[12px] font-mono font-medium text-[#133466]">
                            <span>{rowIp}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyIp(rowIp)}
                              aria-label={`Copiază IP ${rowIp}`}
                              title="Copiază adresa IP"
                              className="text-slate-400 hover:text-[#0284c7] bg-transparent border-none p-0 cursor-pointer flex items-center"
                            >
                              {copiedIp === rowIp ? (
                                <Check size={12} className="text-emerald-600" />
                              ) : (
                                <Copy size={12} />
                              )}
                            </button>
                          </span>
                        ) : (
                          <span className="text-[12px] text-slate-400">Local</span>
                        )}

                        {isOwnIp ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0369a1]">
                            <ShieldCheck size={11} /> IP-ul tău
                          </span>
                        ) : rowIp ? (
                          isRowBlocked ? (
                            <button
                              type="button"
                              disabled={secBusy}
                              onClick={() => void onUnblockIp(rowIp)}
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer disabled:opacity-50"
                            >
                              <Unlock size={10} /> Deblochează
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={secBusy}
                              onClick={() =>
                                void onBlockIp(rowIp, `Blocat din Audit (${log.action || "activitate"})`)
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200/85 bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition cursor-pointer disabled:opacity-50"
                            >
                              <Ban size={10} /> Blochează
                            </button>
                          )
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="border-t border-[#eef3f9] px-5 py-3 bg-[#fcfdff]">
            <Pagination
              page={paged.page}
              pages={paged.pages}
              total={paged.total}
              perPage={paged.perPage}
              onPage={paged.setPage}
              onPerPageChange={paged.setPerPage}
            />
          </div>
        </div>
      )}
    </Card>
  );
}
