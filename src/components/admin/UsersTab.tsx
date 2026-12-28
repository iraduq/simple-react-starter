import { useEffect, useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  ShieldCheck,
  ShieldX,
  Copy,
  Sparkles,
  Wrench,
  ChefHat,
  ConciergeBell,
  Users,
  UserCheck,
  User as UserIcon,
  Fingerprint,
  Wallet,
} from "lucide-react";
import {
  Card,
  SectionHeader,
  Button,
  TableSkeleton,
  EmptyState,
  Modal,
  Field,
  SearchBox,
  Pagination,
  usePaged,
} from "./ui";
import {
  get,
  patch,
  del,
  list,
  dateFmt,
  dateTimeFmt,
  money,
  nights,
  errMsg,
  userTraceCode,
  type AdminUser,
  type RoomBooking,
} from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import UserTraceabilityModal from "./UserTraceabilityModal";
import UserFinancialModal from "./UserFinancialModal";

const ROLES = [
  "user",
  "admin",
  "receptionist",
  "menajera",
  "intretinere",
  "bucatar",
] as const;

type RoleFilter = "all" | "active" | "staff" | "inactive" | (typeof ROLES)[number];

const ROLE_META: Record<
  string,
  {
    label: string;
    short: string;
    desc: string;
    badgeCls: string;
    avatarCls: string;
    dotCls: string;
    activePillCls: string;
    iconBoxCls: string;
  }
> = {
  user: {
    label: "Oaspete / Client",
    short: "Oaspeți",
    desc: "Acces profil personal, rezervări și comenzi proprii",
    badgeCls: "bg-sky-50 text-sky-700 border border-sky-200/80",
    avatarCls: "bg-sky-100 text-sky-700 border-sky-200/80",
    dotCls: "bg-sky-500",
    activePillCls: "bg-sky-600 text-white border-sky-600",
    iconBoxCls: "bg-sky-50 border-sky-200/80 text-sky-600",
  },
  admin: {
    label: "Administrator",
    short: "Admin",
    desc: "Acces complet la toate modulele și setările Hotel Radu",
    badgeCls: "bg-[#0d2c5c] text-white border border-[#0d2c5c]",
    avatarCls: "bg-[#0d2c5c] text-white border-[#0d2c5c]",
    dotCls: "bg-[#0d2c5c]",
    activePillCls: "bg-[#0d2c5c] text-white border-[#0d2c5c]",
    iconBoxCls: "bg-slate-100 border-slate-200 text-[#0d2c5c]",
  },
  receptionist: {
    label: "Recepție",
    short: "Recepție",
    desc: "Rezervări, ocupare, smart lock, check-in, housekeeping și facturi",
    badgeCls: "bg-indigo-50 text-indigo-700 border border-indigo-200/80",
    avatarCls: "bg-indigo-100 text-indigo-700 border-indigo-200/80",
    dotCls: "bg-indigo-500",
    activePillCls: "bg-indigo-600 text-white border-indigo-600",
    iconBoxCls: "bg-indigo-50 border-indigo-200/80 text-indigo-600",
  },
  menajera: {
    label: "Housekeeping",
    short: "Housekeeping",
    desc: "Portal curățenie camere, inspecție, defecțiuni și obiecte găsite",
    badgeCls: "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
    avatarCls: "bg-emerald-100 text-emerald-700 border-emerald-200/80",
    dotCls: "bg-emerald-500",
    activePillCls: "bg-emerald-600 text-white border-emerald-600",
    iconBoxCls: "bg-emerald-50 border-emerald-200/80 text-emerald-600",
  },
  intretinere: {
    label: "Mentenanță",
    short: "Mentenanță",
    desc: "Tichete mentenanță SLA, clanțe Smart Lock, unități și status tehnic",
    badgeCls: "bg-orange-50 text-orange-700 border border-orange-200/80",
    avatarCls: "bg-orange-100 text-orange-700 border-orange-200/80",
    dotCls: "bg-orange-500",
    activePillCls: "bg-orange-500 text-white border-orange-500",
    iconBoxCls: "bg-orange-50 border-orange-200/80 text-orange-600",
  },
  bucatar: {
    label: "Bucătărie și room service",
    short: "Bucătărie",
    desc: "KDS comenzi room service, plan mic dejun și meniul barului",
    badgeCls: "bg-violet-50 text-violet-700 border border-violet-200/80",
    avatarCls: "bg-violet-100 text-violet-700 border-violet-200/80",
    dotCls: "bg-violet-500",
    activePillCls: "bg-violet-600 text-white border-violet-600",
    iconBoxCls: "bg-violet-50 border-violet-200/80 text-violet-600",
  },
};

export const resolveRole = (u: any): string => {
  const raw = String(
    u?.role_name || u?.role || u?.role_rel?.name || "",
  )
    .toLowerCase()
    .trim();

  if (raw === "manajera" || raw === "menajera") return "menajera";
  if (raw === "customer" || raw === "user") return "user";
  if (raw && ROLE_META[raw]) return raw;

  if (u?.role_id === 1) return "admin";
  if (u?.role_id === 2) return "receptionist";
  if (u?.role_id === 4) return "menajera";
  if (u?.role_id === 3) return "user";

  return raw || "user";
};

const roleLabel = (role?: string | null) =>
  ROLE_META[role || "user"]?.label || role || "Oaspete";

function getInitials(u: AdminUser): string {
  const fn = (u.first_name || "").trim();
  const ln = (u.last_name || "").trim();
  if (fn && ln) return `${fn[0]}${ln[0]}`.toUpperCase();
  if (fn) return fn.slice(0, 2).toUpperCase();
  return (u.email || "U").slice(0, 2).toUpperCase();
}

export default function UsersTab() {
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");

  useAdminLiveSync({
    topic: "users",
    onSync: () => load(true),
  });
  const [editTarget, setEditTarget] = useState<AdminUser | null>(null);
  const [form, setForm] = useState({ role: "user", is_active: true });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<AdminUser | null>(null);
  const [traceTarget, setTraceTarget] = useState<string | null>(null);
  const [financialTarget, setFinancialTarget] = useState<string | null>(null);
  const [bookings, setBookings] = useState<RoomBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.is_active !== false).length;
    const inactive = total - active;
    const staff = users.filter((u) => resolveRole(u) !== "user").length;
    const guests = total - staff;
    const byRole: Record<string, number> = {};
    for (const r of ROLES) byRole[r] = 0;
    for (const u of users) {
      const r = resolveRole(u);
      byRole[r] = (byRole[r] || 0) + 1;
    }
    return { total, active, inactive, staff, guests, byRole };
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return users.filter((u) => {
      const role = resolveRole(u);
      if (roleFilter === "active" && u.is_active === false) return false;
      if (roleFilter === "inactive" && u.is_active !== false) return false;
      if (roleFilter === "staff" && role === "user") return false;
      if (
        roleFilter !== "all" &&
        roleFilter !== "active" &&
        roleFilter !== "inactive" &&
        roleFilter !== "staff" &&
        role !== roleFilter
      ) {
        return false;
      }
      if (!q) return true;
      return [
        u.email,
        u.first_name,
        u.last_name,
        role,
        roleLabel(role),
        u.provider,
        userTraceCode(u),
        String(u.id),
      ]
        .filter(Boolean)
        .some((f) => String(f).toLowerCase().includes(q));
    });
  }, [users, query, roleFilter]);

  const paged = usePaged(filtered, 10);

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await get<unknown>("/users/admin/all");
      setUsers(list<AdminUser>(data));
    } catch (e) {
      if (!silent) toast(errMsg(e), "error");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openDetail = async (u: AdminUser) => {
    setDetail(u);
    setBookingsLoading(true);
    try {
      const data = await get<unknown>("/bookings");
      setBookings(
        list<RoomBooking>(data).filter(
          (b) =>
            String((b as any).user_id ?? "") === String(u.id) ||
            (b.guest_email || b.user_email || "").toLowerCase() ===
              (u.email || "").toLowerCase(),
        ),
      );
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setBookingsLoading(false);
    }
  };

  const copy = (v: string | number | null | undefined, label: string) => {
    if (!v) return;
    navigator.clipboard.writeText(String(v));
    toast(`${label} copiat în clipboard!`, "success");
  };

  const openEdit = (u: AdminUser) => {
    setEditTarget(u);
    setForm({ role: resolveRole(u), is_active: u.is_active ?? true });
  };

  const submitEdit = async () => {
    if (!editTarget) return;
    setSaving(true);
    try {
      await patch(`/users/admin/${editTarget.id}`, {
        role_name: form.role === "user" ? "customer" : form.role,
        is_active: form.is_active,
      });

      toast("Rolul și statusul utilizatorului au fost actualizate.", "success");
      setEditTarget(null);
      await load();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await del(`/users/admin/${deleteTarget.id}`);
      toast("Utilizator șters.", "success");
      setDeleteTarget(null);
      await load();
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  const kpiCards: Array<{
    key: RoleFilter;
    label: string;
    value: number;
    sub: string;
    icon: typeof Users;
    bar: string;
    iconCls: string;
    valCls: string;
    ringCls: string;
  }> = [
    {
      key: "all",
      label: "Total Utilizatori",
      value: stats.total,
      sub: "Conturi înregistrate",
      icon: Users,
      bar: "from-[#0d2c5c] to-blue-600",
      iconCls: "bg-slate-100 border-slate-200/90 text-[#0d2c5c]",
      valCls: "text-[#0d2c5c]",
      ringCls: "ring-2 ring-[#0d2c5c]/20 border-[#0d2c5c]/40",
    },
    {
      key: "active",
      label: "Conturi Active",
      value: stats.active,
      sub: stats.inactive > 0 ? `${stats.inactive} inactive` : "Toate conturile active",
      icon: UserCheck,
      bar: "from-emerald-500 to-teal-500",
      iconCls: "bg-emerald-50 border-emerald-200/80 text-emerald-600",
      valCls: "text-emerald-700",
      ringCls: "ring-2 ring-emerald-500/25 border-emerald-300",
    },
    {
      key: "staff",
      label: "Echipă și personal",
      value: stats.staff,
      sub: "Admin, recepție și departamente",
      icon: ShieldCheck,
      bar: "from-indigo-500 to-blue-500",
      iconCls: "bg-indigo-50 border-indigo-200/80 text-indigo-600",
      valCls: "text-indigo-700",
      ringCls: "ring-2 ring-indigo-500/25 border-indigo-300",
    },
    {
      key: "user",
      label: "Oaspeți / Clienți",
      value: stats.guests,
      sub: "Conturi de rezervare",
      icon: UserIcon,
      bar: "from-sky-500 to-cyan-500",
      iconCls: "bg-sky-50 border-sky-200/80 text-sky-600",
      valCls: "text-sky-700",
      ringCls: "ring-2 ring-sky-500/25 border-sky-300",
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Securitate & Acces RBAC"
        title="Utilizatori"
        description="Gestionează conturile echipei și ale oaspeților, rolurile operaționale pe departamente și istoricul rezervărilor."
      />

      {/* 4 Interactive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((k) => {
          const Icon = k.icon;
          const active = roleFilter === k.key;
          return (
            <button
              key={k.key}
              type="button"
              onClick={() => setRoleFilter(active && k.key !== "all" ? "all" : k.key)}
              className={`relative overflow-hidden text-left rounded-2xl border bg-white shadow-xs transition-all hover:shadow-[0_12px_28px_rgba(13,44,92,0.08)] cursor-pointer ${
                active ? k.ringCls : "border-slate-200/80 hover:border-slate-300"
              }`}
            >
              <div className={`h-1 w-full bg-gradient-to-r ${k.bar}`} />
              <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                    {k.label}
                  </span>
                  <span className={`mt-1.5 block !font-['Plus_Jakarta_Sans',sans-serif] text-[28px] font-extrabold leading-none tabular-nums ${k.valCls}`}>
                    {k.value}
                  </span>
                  <span className="mt-1.5 block text-[12px] text-slate-500">{k.sub}</span>
                </div>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${k.iconCls}`}>
                  <Icon size={18} />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Unified Workspace Card */}
      <Card className="overflow-hidden border-slate-200/80 shadow-xs">
        {/* Filter Pills + Search */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRoleFilter("all")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                roleFilter === "all"
                  ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs"
                  : "bg-white border-slate-200/90 text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              Toți
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums ${
                  roleFilter === "all" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {stats.total}
              </span>
            </button>

            {(["admin", "receptionist", "menajera", "intretinere", "bucatar", "user"] as const).map((r) => {
              const meta = ROLE_META[r];
              const active = roleFilter === r;
              const count = stats.byRole[r] || 0;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(active ? "all" : r)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                    active
                      ? `${meta.activePillCls} shadow-xs`
                      : "bg-white border-slate-200/90 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${active ? "bg-white" : meta.dotCls}`} />
                  {meta.short}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums ${
                      active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}

            {stats.inactive > 0 && (
              <button
                type="button"
                onClick={() => setRoleFilter(roleFilter === "inactive" ? "all" : "inactive")}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                  roleFilter === "inactive"
                    ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                    : "bg-white border-slate-200/90 text-slate-600 hover:border-rose-300 hover:text-rose-700"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${roleFilter === "inactive" ? "bg-white" : "bg-rose-500"}`} />
                Inactivi
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums ${
                    roleFilter === "inactive" ? "bg-white/20 text-white" : "bg-rose-50 text-rose-600"
                  }`}
                >
                  {stats.inactive}
                </span>
              </button>
            )}
          </div>

          <div className="flex w-full items-center gap-2 lg:w-auto">
            <div className="flex-1 lg:w-72">
              <SearchBox
                value={query}
                onChange={setQuery}
                placeholder="Caută cod USR-…, email, nume…"
              />
            </div>
            {query.trim().length >= 3 && (
              <button
                type="button"
                onClick={() => setTraceTarget(query.trim())}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#081c3b] px-3.5 text-[12px] font-bold text-white hover:bg-[#0284c7] transition cursor-pointer border-0"
                title="Deschide dosarul de trasabilitate pentru codul sau emailul introdus"
              >
                <Fingerprint size={14} className="text-sky-300" />
                <span>Verifică cod</span>
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Niciun utilizator găsit"
            hint="Ajustează filtrele de rol sau termenul de căutare."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5 font-bold">Utilizator</th>
                  <th className="px-4 py-3.5 font-bold">Cod trasabilitate</th>
                  <th className="px-5 py-3.5 font-bold">Rol &amp; Departament</th>
                  <th className="px-5 py-3.5 font-bold">Status</th>
                  <th className="px-5 py-3.5 font-bold">Înregistrat</th>
                  <th className="px-6 py-3.5 text-right font-bold">Acțiuni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paged.slice.map((u) => {
                  const role = resolveRole(u);
                  const meta = ROLE_META[role] || ROLE_META.user;
                  const fullName =
                    [u.first_name, u.last_name].filter(Boolean).join(" ") || u.email;

                  return (
                    <tr
                      key={u.id}
                      onClick={() => void openDetail(u)}
                      className="cursor-pointer transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-[12px] font-extrabold ${meta.avatarCls}`}
                          >
                            {getInitials(u)}
                          </span>
                          <div className="min-w-0">
                            <span className="block font-bold text-slate-900 truncate">
                              {fullName}
                            </span>
                            <div className="flex items-center gap-2 text-[12px] text-slate-500">
                              <span className="truncate">{u.email}</span>
                              {u.provider && (
                                <span className="inline-flex items-center rounded-md border border-slate-200/80 bg-slate-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                                  {u.provider}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => copy(userTraceCode(u), "Cod trasabilitate")}
                          title="Copiază codul unic de trasabilitate"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-1 font-mono text-[11.5px] font-extrabold text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-100/70 transition cursor-pointer"
                        >
                          <span>{userTraceCode(u)}</span>
                          <Copy size={11} className="text-[#0284c7]" />
                        </button>
                      </td>
                      <td className="px-5 py-3.5">
                        {u.email === "walkin@receptie.hotelradu.local" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-[11.5px] font-bold text-[#0f2950]">
                            Titular tehnic recepție
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold ${meta.badgeCls}`}
                          >
                            {roleLabel(role)}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        {u.is_active === false ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-1 text-[11.5px] font-bold text-rose-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            Inactiv
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-[11.5px] font-bold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Activ
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-[12.5px] font-medium text-slate-500 tabular-nums">
                        {dateFmt(u.created_at)}
                      </td>
                      <td className="px-6 py-3.5">
                        <div
                          className="flex justify-end gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setFinancialTarget(userTraceCode(u))}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#cde0f3] bg-white px-3 py-1.5 text-[12px] font-bold text-[#0369a1] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer"
                            title="Vezi situația financiară: achiziții, plăți și rest de plată"
                          >
                            <Wallet size={13} /> Financiar
                          </button>
                          <button
                            type="button"
                            onClick={() => setTraceTarget(userTraceCode(u))}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-[#eef6ff] px-3 py-1.5 text-[12px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#081c3b] hover:text-white transition cursor-pointer"
                            title="Vezi tot istoricul și activitatea utilizatorului"
                          >
                            <Fingerprint size={13} /> Trasabilitate
                          </button>
                          {u.email !== "walkin@receptie.hotelradu.local" && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEdit(u)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3 py-1.5 text-[12px] font-bold text-[#0d2c5c] hover:bg-indigo-100/80 transition cursor-pointer"
                              >
                                <Pencil size={12} /> Editează
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(u)}
                                title="Șterge utilizator"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </>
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

      {/* Detail Modal */}
      <Modal
        open={!!detail}
        title={
          detail
            ? [detail.first_name, detail.last_name].filter(Boolean).join(" ") ||
              detail.email
            : ""
        }
        onClose={() => setDetail(null)}
        width="max-w-2xl"
      >
        {detail && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-3">
              {[
                { l: "Email", v: detail.email },
                { l: "Rol", v: roleLabel(resolveRole(detail)) },
                {
                  l: "Status",
                  v: detail.is_active === false ? "Inactiv" : "Activ",
                },
                { l: "Autentificare", v: detail.provider || "email" },
                { l: "Înregistrat", v: dateFmt(detail.created_at) },
                { l: "Rezervări", v: String(bookings.length) },
              ].map((f) => (
                <div key={f.l}>
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    {f.l}
                  </p>
                  <p className="mt-0.5 break-words text-[13px] font-bold text-slate-900">
                    {f.v}
                  </p>
                </div>
              ))}
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  Cod trasabilitate
                </p>
                <button
                  type="button"
                  onClick={() => copy(userTraceCode(detail), "Cod trasabilitate")}
                  className="group mt-0.5 inline-flex items-center gap-1.5 text-[#0284c7] hover:text-[#081c3b] cursor-pointer"
                  title="Copiază codul unic de trasabilitate"
                >
                  <span className="font-mono text-[13px] font-extrabold">
                    {userTraceCode(detail)}
                  </span>
                  <Copy size={12} />
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Rezervările clientului
              </p>
              {bookingsLoading ? (
                <TableSkeleton rows={3} />
              ) : bookings.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-6 text-center text-[13px] text-slate-500">
                  Acest client nu are rezervări.
                </p>
              ) : (
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {bookings.map((b) => {
                    const st = String(b.status || "").toLowerCase();
                    const pillCls =
                      st === "confirmed"
                        ? "border-emerald-200/80 bg-emerald-50 text-emerald-700"
                        : st === "completed"
                          ? "border-indigo-200/80 bg-indigo-50 text-indigo-700"
                          : st === "cancelled"
                            ? "border-rose-200/80 bg-rose-50 text-rose-700"
                            : "border-orange-200/80 bg-orange-50 text-orange-700";

                    return (
                      <div
                        key={b.id}
                        className="flex flex-col gap-1.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => copy(b.id, "ID Rezervare")}
                            className="group inline-flex items-center gap-1.5 text-slate-500 hover:text-indigo-600 cursor-pointer"
                            title="Copiază ID-ul rezervării"
                          >
                            <span className="font-mono text-[11px] font-bold">
                              #{String(b.id).slice(0, 8)}
                            </span>
                            <Copy size={10} />
                          </button>
                          <p className="text-[13px] font-bold text-slate-900">
                            {dateFmt(b.check_in)} → {dateFmt(b.check_out)}{" "}
                            <span className="text-[11.5px] font-medium text-slate-500">
                              ({nights(b.check_in, b.check_out)} nopți)
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Creată: {dateTimeFmt((b as any).created_at)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${pillCls}`}>
                            {b.status || "—"}
                          </span>
                          <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[13.5px] font-extrabold text-slate-900 tabular-nums">
                            {money(b.total_price)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <Button variant="ghost" onClick={() => setDetail(null)}>
                Închide
              </Button>
              <button
                type="button"
                onClick={() => {
                  const code = userTraceCode(detail);
                  setDetail(null);
                  setTraceTarget(code);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-[#eef6ff] px-4 py-2 text-[12.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-100/70 transition cursor-pointer"
              >
                <Fingerprint size={14} className="text-[#0284c7]" />
                Dosar trasabilitate 360°
              </button>
              <button
                type="button"
                onClick={() => {
                  openEdit(detail);
                  setDetail(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d2c5c] px-4 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-[#133b78] cursor-pointer"
              >
                <Pencil size={13} className="text-sky-300" />
                Modifică rol / status
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Role Modal */}
      <Modal
        open={!!editTarget}
        title={`Editare: ${editTarget?.email ?? ""}`}
        onClose={() => setEditTarget(null)}
        width="max-w-lg"
      >
        <div className="space-y-4">
          <Field label="Rol și acces">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ROLES.map((r) => {
                const selected = form.role === r;
                const meta = ROLE_META[r];
                const Icon =
                  r === "admin"
                    ? ShieldCheck
                    : r === "receptionist"
                      ? ConciergeBell
                      : r === "menajera"
                        ? Sparkles
                        : r === "intretinere"
                          ? Wrench
                          : r === "bucatar"
                            ? ChefHat
                            : ShieldX;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setForm({ ...form, role: r })}
                    className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                      selected
                        ? "border-[#0284c7] bg-sky-50/75 ring-2 ring-[#0284c7]/20 shadow-xs"
                        : "border-slate-200/90 bg-white hover:border-sky-300 hover:bg-slate-50/70"
                    }`}
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${meta.iconBoxCls}`}>
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[12.5px] font-extrabold text-[#0f2950] leading-tight">
                        {roleLabel(r)}
                      </span>
                      <span className="mt-1 block text-[11px] leading-snug text-slate-500">
                        {meta.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </Field>

          <label className="flex items-center gap-3 rounded-xl border border-slate-200/85 bg-slate-50/70 px-3.5 py-2.5 cursor-pointer hover:border-sky-300 transition-colors">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) =>
                setForm({ ...form, is_active: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 accent-[#0284c7]"
            />
            <span className="text-[13px] font-bold text-[#0f2950]">Cont activ (permite autentificarea)</span>
          </label>
        </div>
        <div className="mt-5 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="ghost" onClick={() => setEditTarget(null)}>
            Renunță
          </Button>
          <Button disabled={saving} onClick={() => void submitEdit()}>
            {saving ? "Se salvează…" : "Salvează modificările"}
          </Button>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={!!deleteTarget}
        title="Șterge utilizator"
        onClose={() => setDeleteTarget(null)}
      >
        <p className="text-sm text-slate-600">
          Sigur vrei să ștergi contul{" "}
          <strong className="text-slate-900">{deleteTarget?.email}</strong>?
          Toate datele asociate vor fi șterse definitiv.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Anulează
          </Button>
          <button
            type="button"
            onClick={() => void handleDelete()}
            className="inline-flex items-center rounded-xl bg-rose-600 px-4 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-rose-700 cursor-pointer"
          >
            Șterge definitiv
          </button>
        </div>
      </Modal>

      {/* 360° User Traceability Dossier Modal */}
      <UserTraceabilityModal
        lookupTarget={traceTarget}
        onClose={() => setTraceTarget(null)}
      />

      {/* Dedicated User Financial Statement Modal */}
      <UserFinancialModal
        lookupTarget={financialTarget}
        onClose={() => setFinancialTarget(null)}
      />
    </div>
  );
}
