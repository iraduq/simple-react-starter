import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ConciergeBell,
  FlaskConical,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  RotateCcw,
  Shield,
  Sparkles,
  User,
  Wrench,
} from "lucide-react";
import { ApiError } from "../lib/api";
import { hasStoredAuth } from "../lib/session";
import { humanizeError } from "../lib/errorMessages";
import {
  fetchRolePreviewList,
  restoreOriginalAdmin,
  setActiveRolePreview,
  switchToPreviewRole,
  type PreviewRoleCard,
  type RolePreviewListResponse,
} from "../lib/rolePreview";
import { ForbiddenView } from "../components/errors/ErrorPageShell";
import { Banner } from "../components/feedback";
import { useToast } from "../components/Toast";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";
import ThesisDemoDirector from "../components/admin/ThesisDemoDirector";

const ROLE_ICON: Record<PreviewRoleCard["key"], typeof Shield> = {
  admin: Shield,
  receptionist: ConciergeBell,
  menajera: Sparkles,
  intretinere: Wrench,
  bucatar: ChefHat,
  customer: User,
};

export default function RoleTestPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [data, setData] = useState<RolePreviewListResponse | null>(null);
  const [loading, setLoading] = useState(() => hasStoredAuth());
  const [authError, setAuthError] = useState<"unauthenticated" | "forbidden" | null>(() =>
    hasStoredAuth() ? null : "unauthenticated",
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [switchingRole, setSwitchingRole] = useState<string | null>(null);
  const [expandedPerms, setExpandedPerms] = useState<Record<string, boolean>>({});

  const applyRolesResponse = useCallback((res: RolePreviewListResponse) => {
    setData(res);
    if (res.is_previewing) {
      const activeMeta = res.roles.find((r) => r.key === res.current_role);
      setActiveRolePreview({
        role: res.current_role,
        label: activeMeta?.label || res.current_role,
        email: res.current_email,
        adminEmail: res.admin_email,
      });
    } else {
      setActiveRolePreview(null);
    }
  }, []);

  const loadRoles = useCallback(async () => {
    if (!hasStoredAuth()) {
      setActiveRolePreview(null);
      setAuthError("unauthenticated");
      setLoading(false);
      return;
    }
    setLoading(true);
    setAuthError(null);
    setLoadError(null);
    try {
      const res = await fetchRolePreviewList();
      applyRolesResponse(res);
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 401) {
        setAuthError("unauthenticated");
      } else if (err instanceof ApiError && err.status === 403) {
        setAuthError("forbidden");
      } else {
        setLoadError(humanizeError(err, "admin").message);
      }
    } finally {
      setLoading(false);
    }
  }, [applyRolesResponse]);

  useEffect(() => {
    if (!hasStoredAuth()) {
      setActiveRolePreview(null);
      return;
    }
    let active = true;
    fetchRolePreviewList()
      .then((res) => {
        if (!active) return;
        applyRolesResponse(res);
        setAuthError(null);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          setAuthError("unauthenticated");
        } else if (err instanceof ApiError && err.status === 403) {
          setAuthError("forbidden");
        } else {
          setLoadError(humanizeError(err, "admin").message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyRolesResponse]);

  const handleSwitch = async (role: PreviewRoleCard, goToDefaultRoute: boolean) => {
    setSwitchingRole(role.key);
    try {
      const res = await switchToPreviewRole(role.key, role.label);
      toast(res.message, "success", {
        title: role.key === "admin" ? "Cont Admin activ" : `Conectat ca ${role.label}`,
      });
      if (goToDefaultRoute) {
        navigate(res.default_route);
      } else {
        await loadRoles();
      }
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setSwitchingRole(null);
    }
  };

  const handleRestoreAdmin = async () => {
    setSwitchingRole("admin");
    try {
      const res = await restoreOriginalAdmin();
      toast(res.message, "success", { title: "Sesiune Admin restaurată" });
      await loadRoles();
    } catch (err: unknown) {
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setSwitchingRole(null);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[75vh] flex-col items-center justify-center gap-3 bg-[#f5f8fc] px-4 pt-24 text-[#0f2950]"
      >
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-[#0284c7]" />
        <p className="text-sm font-semibold">Se încarcă rolurile de test…</p>
      </div>
    );
  }

  if (authError === "unauthenticated") {
    return <ForbiddenView authenticated={false} returnTo="/test" />;
  }

  if (authError === "forbidden") {
    return <ForbiddenView authenticated />;
  }

  return (
    <div className="relative min-h-screen bg-[#f5f8fc] pt-24 sm:pt-28 pb-24 px-4 sm:px-6 lg:px-10 overflow-x-clip">
      <CoastalLightBackdrop idPrefix="roleTestPage" />

      <div className="relative z-10 mx-auto max-w-[1220px]">
        {/* Header card */}
        <div className="overflow-hidden rounded-[28px] border border-slate-200/90 bg-white shadow-[0_20px_54px_-28px_rgba(15,41,80,0.22)]">
          <div
            className="px-6 sm:px-8 py-6 sm:py-7 text-white"
            style={{
              background:
                "radial-gradient(360px 180px at 92% 0%, rgba(125,211,252,0.25), transparent 72%), linear-gradient(135deg, #081c3b 0%, #12386e 58%, #026cac 100%)",
            }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-white/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-sky-100">
                  <FlaskConical size={12.5} className="text-sky-300" />
                  <span>Sandbox Roluri · Doar Administrator</span>
                </div>
                <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] mt-3 text-[24px] sm:text-[32px] font-extrabold tracking-[-0.03em] leading-tight m-0 text-white">
                  Testează accesul fiecărui rol
                </h1>
                <p className="mt-1.5 max-w-2xl text-[13.5px] sm:text-[14.5px] text-sky-100/85 m-0 leading-relaxed">
                  Un singur click te conectează cu un cont real de test pentru rolul ales, cu permisiunile și taburile exacte din backend. Poți reveni oricând pe contul tău de administrator.
                </p>
              </div>

              {data && (
                <div className="flex flex-col sm:items-end gap-2 shrink-0">
                  <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md px-4 py-2.5 text-left sm:text-right">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-sky-200">
                      Sesiune activă acum
                    </span>
                    <span className="mt-0.5 block text-[14px] font-extrabold text-white">
                      {data.roles.find((r) => r.key === data.current_role)?.label || data.current_role}
                    </span>
                    <span className="block text-[11.5px] text-sky-100/80 font-mono">
                      {data.current_email}
                    </span>
                  </div>

                  {data.is_previewing && (
                    <button
                      type="button"
                      disabled={switchingRole !== null}
                      onClick={() => void handleRestoreAdmin()}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border-none bg-white px-4 py-2 text-[12.5px] font-bold text-[#0f2950] shadow-md hover:bg-sky-50 transition cursor-pointer disabled:opacity-60"
                    >
                      {switchingRole === "admin" ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <RotateCcw size={14} className="text-[#0284c7]" />
                      )}
                      <span>Revino la Admin ({data.admin_email})</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Quick navigation strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-[#f8fafd] px-6 sm:px-8 py-3.5 text-[12px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold uppercase tracking-[0.14em] text-slate-400 text-[10.5px]">
                Navigare rapidă cu rolul curent:
              </span>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50 transition no-underline"
              >
                <LayoutDashboard size={13} className="text-[#0284c7]" />
                /admin
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50 transition no-underline"
              >
                <User size={13} className="text-[#0284c7]" />
                /profile
              </Link>
              <Link
                to="/rezervarile-mele"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50 transition no-underline"
              >
                <KeyRound size={13} className="text-[#0284c7]" />
                /rezervarile-mele
              </Link>
              <Link
                to="/sejur"
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 font-bold text-[#0369a1] hover:border-[#0284c7] hover:bg-sky-100 transition no-underline"
              >
                <Sparkles size={13} className="text-[#0284c7]" />
                /sejur (Mobil Live)
              </Link>
              <Link
                to="/dev/alerte"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50 transition no-underline"
              >
                <Bell size={13} className="text-[#0284c7]" />
                /dev/alerte
              </Link>
            </div>
            <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
              <Lock size={12.5} className="text-emerald-600" />
              Cookie securizat HttpOnly · 2h
            </span>
          </div>
        </div>

        {loadError && (
          <Banner
            variant="error"
            title="Nu am putut încărca lista de roluri"
            message={loadError}
            action={{ label: "Încearcă din nou", onClick: () => void loadRoles() }}
            className="mt-6"
          />
        )}

        {data && !data.is_previewing && (
          <div className="mt-7">
            <ThesisDemoDirector />
          </div>
        )}

        {/* Role cards grid */}
        {data && (
          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.roles.map((role) => {
              const Icon = ROLE_ICON[role.key] || Shield;
              const isActive = data.current_role === role.key && data.current_email.toLowerCase() === role.email.toLowerCase();
              const isBusy = switchingRole === role.key;
              const permsOpen = Boolean(expandedPerms[role.key]);
              const shownTabs = role.admin_tabs.slice(0, 6);
              const extraTabsCount = Math.max(0, role.admin_tabs.length - shownTabs.length);

              return (
                <article
                  key={role.key}
                  className={`flex flex-col justify-between rounded-[24px] border bg-white p-5 sm:p-6 transition-all ${
                    isActive
                      ? "border-[#0284c7] ring-2 ring-sky-500/15 shadow-[0_18px_44px_-22px_rgba(2,132,199,0.4)]"
                      : "border-slate-200/90 shadow-[0_14px_34px_-24px_rgba(15,41,80,0.2)] hover:border-sky-300"
                  }`}
                >
                  <div>
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                            isActive
                              ? "border-transparent bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-sm"
                              : "border-sky-200/80 bg-sky-50 text-[#0284c7]"
                          }`}
                        >
                          <Icon size={20} strokeWidth={1.9} />
                        </span>
                        <div className="min-w-0">
                          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[17.5px] font-extrabold text-[#0f2950] leading-tight m-0 truncate">
                            {role.label}
                          </h2>
                          <p className="mt-0.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#0284c7] m-0">
                            {role.subtitle}
                          </p>
                        </div>
                      </div>

                      {isActive && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10.5px] font-bold text-emerald-700">
                          <CheckCircle2 size={12} />
                          Activ
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-[13px] leading-relaxed text-slate-600 m-0">
                      {role.description}
                    </p>

                    <p className="mt-2.5 text-[11.5px] font-mono text-slate-400 truncate m-0">
                      {role.email}
                    </p>

                    {/* Visible Admin tabs */}
                    <div className="mt-4 pt-3.5 border-t border-slate-100">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-2 m-0">
                        {role.admin_tabs.length > 0
                          ? `Taburi în /admin (${role.admin_tabs.length})`
                          : "Acces /admin"}
                      </p>
                      {role.admin_tabs.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {shownTabs.map((t) => (
                            <span
                              key={t}
                              className="rounded-lg border border-sky-100 bg-sky-50/75 px-2 py-0.5 text-[11px] font-semibold text-[#0f2950]"
                            >
                              {t}
                            </span>
                          ))}
                          {extraTabsCount > 0 && (
                            <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                              +{extraTabsCount} altele
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11.5px] font-semibold text-amber-800">
                          <Lock size={12} />
                          Fără acces în /admin (primește pagina 403)
                        </span>
                      )}
                    </div>

                    {/* Expandable RBAC permissions */}
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPerms((prev) => ({
                            ...prev,
                            [role.key]: !prev[role.key],
                          }))
                        }
                        className="inline-flex items-center gap-1 border-none bg-transparent p-0 text-[11.5px] font-bold text-[#0284c7] hover:text-[#0f2950] cursor-pointer"
                      >
                        <span>
                          Vezi permisiunile RBAC ({role.permissions.length})
                        </span>
                        <ChevronDown
                          size={13}
                          className={`transition-transform ${permsOpen ? "rotate-180" : ""}`}
                        />
                      </button>

                      {permsOpen && (
                        <ul className="mt-2 max-h-40 overflow-y-auto space-y-1 rounded-xl border border-slate-100 bg-[#f8fafd] p-2.5 list-none m-0 text-[11.5px] text-slate-600">
                          {role.permissions.map((p) => (
                            <li key={p.code} className="flex items-start gap-1.5">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0284c7]" />
                              <span>
                                <strong className="text-[#0f2950]">{p.label}</strong>{" "}
                                <code className="text-[10.5px] text-slate-400">({p.code})</code>
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={switchingRole !== null}
                      onClick={() => void handleSwitch(role, true)}
                      className="group w-full inline-flex items-center justify-center gap-2 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(2,132,199,0.5)] hover:brightness-110 transition cursor-pointer disabled:opacity-55"
                    >
                      {isBusy ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Se conectează…</span>
                        </>
                      ) : isActive ? (
                        <>
                          <span>Deschide {role.default_route}</span>
                          <ArrowRight size={14} className="text-sky-200 transition-transform group-hover:translate-x-0.5" />
                        </>
                      ) : (
                        <>
                          <span>Intră ca {role.label}</span>
                          <ArrowRight size={14} className="text-sky-200 transition-transform group-hover:translate-x-0.5" />
                        </>
                      )}
                    </button>

                    {!isActive && (
                      <button
                        type="button"
                        disabled={switchingRole !== null}
                        onClick={() => void handleSwitch(role, false)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12px] font-semibold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/60 transition cursor-pointer disabled:opacity-55"
                      >
                        Comută și rămâi pe /test
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
