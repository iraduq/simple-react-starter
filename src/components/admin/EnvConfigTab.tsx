import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Cloud,
  Server,
  HardDrive,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Check,
  Pencil,
  Trash2,
  Plus,
  RefreshCw,
  Rocket,
  RotateCw,
  ShieldCheck,
  ExternalLink,
  AlertTriangle,
  Lock,
  Layers,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { apiFetch, ApiError } from "../../lib/api";
import PasswordConfirmModal from "./env/PasswordConfirmModal";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import {
  SectionHeader,
  Card,
  PrimaryButton,
  GhostButton,
  SearchInput,
  Modal,
  Field,
  TextInput,
  Select,
  TableSkeleton,
  EmptyState,
} from "./ui";

type EnvSource = "render" | "netlify" | "local";

interface RenderStatus {
  configured: boolean;
  connected: boolean;
  service_id: string | null;
  service_name: string | null;
  service_url: string | null;
  error: string | null;
}

interface NetlifyStatus {
  configured: boolean;
  connected: boolean;
  site_id: string | null;
  site_name: string | null;
  site_url: string | null;
  error: string | null;
}

interface LocalStatus {
  configured: boolean;
  connected: boolean;
  env_file_exists: boolean;
  env_file_path: string;
}

interface ProvidersStatus {
  render: RenderStatus;
  netlify: NetlifyStatus;
  local: LocalStatus;
}

interface EnvVarItem {
  source: EnvSource;
  key: string;
  category: string;
  description: string;
  is_secret: boolean;
  is_set: boolean;
  masked_value: string;
  value_preview: string;
  context: string;
  scopes: string[];
}

const SOURCE_META: Record<
  EnvSource,
  { label: string; subtitle: string; icon: typeof Server }
> = {
  render: {
    label: "Render Backend",
    subtitle: "Variabile de producție API (FastAPI)",
    icon: Server,
  },
  netlify: {
    label: "Netlify Frontend",
    subtitle: "Variabile build Vite / Edge",
    icon: Cloud,
  },
  local: {
    label: "Local și runtime (.env)",
    subtitle: "Fișier .env local, memorie și DB",
    icon: HardDrive,
  },
};

function providerBadge(loading: boolean, connected?: boolean, configured?: boolean) {
  if (loading) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-500 shrink-0">
        Verificare...
      </span>
    );
  }
  if (connected) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 shrink-0">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Conectat
      </span>
    );
  }
  if (configured) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 shrink-0">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        Eroare API
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200/80 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 shrink-0">
      <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
      Necesită token
    </span>
  );
}

function ProviderBtn({
  children,
  onClick,
  disabled,
  primary,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11.5px] font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        primary
          ? "bg-[#0d2c5c] text-white shadow-2xs hover:bg-[#133b78]"
          : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-900"
      }`}
    >
      {children}
    </button>
  );
}

function ProviderCard({
  bar,
  activeRing,
  iconCls,
  icon: Icon,
  title,
  subtitle,
  badge,
  link,
  error,
  fallback,
  active,
  onSelect,
  children,
}: {
  bar: string;
  activeRing: string;
  iconCls: string;
  icon: typeof Server;
  title: string;
  subtitle: string;
  badge: ReactNode;
  link?: string | null;
  error?: string | null;
  fallback: string;
  active: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <Card
      className={`relative overflow-hidden flex flex-col border-slate-200/80 shadow-xs transition-all hover:shadow-[0_12px_28px_rgba(13,44,92,0.08)] ${
        active ? activeRing : "hover:border-slate-300"
      }`}
    >
      <div className={`h-1 w-full bg-gradient-to-r ${bar}`} />
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <button type="button" onClick={onSelect} className="flex items-center gap-3 min-w-0 text-left cursor-pointer">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${iconCls}`}>
              <Icon size={19} />
            </div>
            <div className="min-w-0">
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-extrabold text-slate-900 leading-tight">
                {title}
              </h3>
              <p className="text-[12px] text-slate-500 truncate max-w-[190px] mt-0.5">{subtitle}</p>
            </div>
          </button>
          {badge}
        </div>

        <div className="mt-3 min-h-[20px] text-[12px] text-slate-600">
          {link ? (
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800 break-all"
            >
              {link}
              <ExternalLink size={11} className="shrink-0" />
            </a>
          ) : error ? (
            <span className="text-rose-600 font-medium">{error}</span>
          ) : (
            <span className="text-slate-500">{fallback}</span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">{children}</div>
        </div>
      </div>
    </Card>
  );
}

export default function EnvConfigTab() {
  const { toast } = useToast();

  const [source, setSource] = useState<EnvSource>("render");
  const [status, setStatus] = useState<ProvidersStatus | null>(null);
  const [variables, setVariables] = useState<EnvVarItem[]>([]);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [loadingVars, setLoadingVars] = useState(true);
  const [varsError, setVarsError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("Toate");

  const [revealedMap, setRevealedMap] = useState<Record<string, string>>({});
  const [revealingKey, setRevealingKey] = useState<string | null>(null);
  const [passwordAsk, setPasswordAsk] = useState<((confirmed: boolean) => void) | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [deployingProvider, setDeployingProvider] = useState<
    "render" | "netlify" | null
  >(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [isNewVar, setIsNewVar] = useState(false);
  const [formKey, setFormKey] = useState("");
  const [formValue, setFormValue] = useState("");
  const [formContext, setFormContext] = useState("all");
  const [formSyncLocal, setFormSyncLocal] = useState(false);
  const [formTriggerDeploy, setFormTriggerDeploy] = useState(false);
  const [savingVar, setSavingVar] = useState(false);

  const [credModalProvider, setCredModalProvider] = useState<
    "render" | "netlify" | null
  >(null);
  const [credToken, setCredToken] = useState("");
  const [credResourceId, setCredResourceId] = useState("");
  const [credPushRender, setCredPushRender] = useState(true);
  const [savingCreds, setSavingCreds] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<EnvVarItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const data = await apiFetch<ProvidersStatus>("/admin/env/status");
      setStatus(data);
    } catch (err) {
      toast(
        err instanceof Error
          ? err.message
          : "Nu s-a putut verifica starea Render/Netlify.",
        "error"
      );
    } finally {
      setLoadingStatus(false);
    }
  }, [toast]);

  const loadVariables = useCallback(
    async (targetSource: EnvSource) => {
      setLoadingVars(true);
      setVarsError(null);
      setRevealedMap({});
      try {
        const data = await apiFetch<{ source: EnvSource; variables: EnvVarItem[] }>(
          `/admin/env/variables?source=${targetSource}`
        );
        setVariables(data.variables || []);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Nu s-au putut încărca variabilele.";
        setVarsError(msg);
        setVariables([]);
      } finally {
        setLoadingVars(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    void loadVariables(source);
    setCategoryFilter("Toate");
  }, [source, loadVariables]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => {
      void loadStatus();
      void loadVariables(source);
    },
  });

  const categories = useMemo(() => {
    const unique = Array.from(new Set(variables.map((v) => v.category)));
    return ["Toate", ...unique];
  }, [variables]);

  const filteredVariables = useMemo(() => {
    const q = query.trim().toLowerCase();
    return variables.filter((item) => {
      if (categoryFilter !== "Toate" && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.key.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [variables, categoryFilter, query]);

  const groupedVariables = useMemo(() => {
    const map = new Map<string, EnvVarItem[]>();
    for (const v of filteredVariables) map.set(v.category, [...(map.get(v.category) || []), v]);
    return Array.from(map.entries());
  }, [filteredVariables]);

  const varStats = useMemo(
    () => ({
      total: variables.length,
      set: variables.filter((v) => v.is_set).length,
      secret: variables.filter((v) => v.is_secret).length,
      unset: variables.filter((v) => !v.is_set).length,
    }),
    [variables],
  );

  const mapKey = (src: EnvSource, k: string) => `${src}:${k}`;

  /** Valoarea reală a unei variabile; null dacă adminul renunță la confirmarea parolei. */
  const fetchSecret = async (item: EnvVarItem): Promise<string | null> => {
    const path = `/admin/env/reveal?source=${item.source}&key=${encodeURIComponent(item.key)}`;
    try {
      return (await apiFetch<{ value: string }>(path)).value ?? "";
    } catch (err) {
      const data = err instanceof ApiError ? (err.response?.data as { code?: string } | undefined) : undefined;
      if (data?.code !== "password_confirmation_required") throw err;
      const confirmed = await new Promise<boolean>((resolve) => setPasswordAsk(() => resolve));
      setPasswordAsk(null);
      return confirmed ? ((await apiFetch<{ value: string }>(path)).value ?? "") : null;
    }
  };

  const handleToggleReveal = async (item: EnvVarItem) => {
    const mk = mapKey(item.source, item.key);
    if (mk in revealedMap) {
      setRevealedMap((prev) => {
        const next = { ...prev };
        delete next[mk];
        return next;
      });
      return;
    }

    setRevealingKey(mk);
    try {
      const value = await fetchSecret(item);
      if (value !== null) setRevealedMap((prev) => ({ ...prev, [mk]: value }));
    } catch (err) {
      toast(
        err instanceof Error
          ? err.message
          : "Eroare la decriptarea variabilei.",
        "error"
      );
    } finally {
      setRevealingKey(null);
    }
  };

  const handleCopyValue = async (item: EnvVarItem) => {
    const mk = mapKey(item.source, item.key);
    let val = revealedMap[mk];
    if (val === undefined) {
      try {
        const value = await fetchSecret(item);
        if (value === null) return;
        val = value;
        setRevealedMap((prev) => ({ ...prev, [mk]: value }));
      } catch (err) {
        toast(
          err instanceof Error ? err.message : "Nu s-a putut copia valoarea.",
          "error"
        );
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(mk);
      toast(`Copiat: ${item.key}`, "success");
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast("Clipboard indisponibil în browser.", "error");
    }
  };

  const openCreateModal = () => {
    setIsNewVar(true);
    setFormKey("");
    setFormValue("");
    setFormContext(source === "netlify" ? "all" : "production");
    setFormSyncLocal(source !== "local");
    setFormTriggerDeploy(false);
    setEditModalOpen(true);
  };

  const openEditModal = async (item: EnvVarItem) => {
    setIsNewVar(false);
    setFormKey(item.key);
    setFormContext(item.context || (source === "netlify" ? "all" : "production"));
    setFormSyncLocal(false);
    setFormTriggerDeploy(false);

    const mk = mapKey(item.source, item.key);
    if (mk in revealedMap) {
      setFormValue(revealedMap[mk]);
    } else if (item.is_set) {
      try {
        const value = await fetchSecret(item);
        if (value === null) return;
        setRevealedMap((prev) => ({ ...prev, [mk]: value }));
        setFormValue(value);
      } catch {
        setFormValue("");
      }
    } else {
      setFormValue("");
    }
    setEditModalOpen(true);
  };

  const handleSaveVariable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formKey.trim()) {
      toast("Numele cheii este obligatoriu.", "error");
      return;
    }
    setSavingVar(true);
    try {
      const res = await apiFetch<{ ok: boolean; deploy?: { action?: string } }>(
        "/admin/env/variables",
        {
          method: "PUT",
          body: JSON.stringify({
            source,
            key: formKey.trim().toUpperCase(),
            value: formValue,
            context: formContext,
            sync_to_local: formSyncLocal,
            trigger_deploy: formTriggerDeploy,
          }),
        }
      );
      toast(
        res.deploy
          ? `Variabila ${formKey.trim().toUpperCase()} salvată și deploy declanșat.`
          : `Variabila ${formKey.trim().toUpperCase()} a fost salvată.`,
        "success"
      );
      setEditModalOpen(false);
      await loadVariables(source);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Eroare la salvarea variabilei.",
        "error"
      );
    } finally {
      setSavingVar(false);
    }
  };

  const handleDeleteVariable = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(
        `/admin/env/variables?source=${deleteTarget.source}&key=${encodeURIComponent(
          deleteTarget.key
        )}`,
        { method: "DELETE" }
      );
      toast(`Variabila ${deleteTarget.key} a fost ștearsă.`, "success");
      setDeleteTarget(null);
      await loadVariables(source);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Eroare la ștergerea variabilei.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const openCredentialsModal = (provider: "render" | "netlify") => {
    setCredModalProvider(provider);
    setCredToken("");
    setCredResourceId(
      provider === "render"
        ? status?.render.service_id || ""
        : status?.netlify.site_id || "licentaradu.netlify.app"
    );
    setCredPushRender(provider === "netlify");
  };

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credModalProvider) return;
    setSavingCreds(true);
    try {
      const res = await apiFetch<{
        ok: boolean;
        synced_to_render?: boolean;
        status: ProvidersStatus;
      }>("/admin/env/credentials", {
        method: "POST",
        body: JSON.stringify({
          provider: credModalProvider,
          token: credToken.trim(),
          resource_id: credResourceId.trim(),
          push_to_render: credPushRender,
        }),
      });
      setStatus(res.status);
      toast(
        credModalProvider === "netlify" && res.synced_to_render
          ? "Netlify conectat și sincronizat automat pe Render!"
          : `${credModalProvider === "render" ? "Render" : "Netlify"} conectat cu succes!`,
        "success"
      );
      setCredModalProvider(null);
      if (source === credModalProvider || source === "local") {
        await loadVariables(source);
      }
    } catch (err) {
      toast(
        err instanceof Error
          ? err.message
          : "Credențialele nu au putut fi validate.",
        "error"
      );
    } finally {
      setSavingCreds(false);
    }
  };

  const handleTriggerDeploy = async (
    provider: "render" | "netlify",
    restartOnly = false
  ) => {
    setDeployingProvider(provider);
    try {
      await apiFetch("/admin/env/deploy", {
        method: "POST",
        body: JSON.stringify({
          provider,
          clear_cache: false,
          restart_only: restartOnly,
        }),
      });
      toast(
        provider === "render"
          ? restartOnly
            ? "Restart serviciu Render inițiat!"
            : "Deploy nou pe Render declanșat!"
          : "Build nou pe Netlify declanșat!",
        "success"
      );
    } catch (err) {
      toast(
        err instanceof Error
          ? err.message
          : "Eroare la declanșarea deploy-ului.",
        "error"
      );
    } finally {
      setDeployingProvider(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Infrastructură"
        title="Variabile de mediu (Render, Netlify)"
        description="Gestionează în timp real toate cheile API, secretele Stripe, SMTP, Supabase, LLM și variabilele de producție direct din panoul administrativ."
        actions={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d2c5c] px-4 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-[#133b78] cursor-pointer"
          >
            <Plus size={15} className="text-sky-300" />
            Adaugă variabilă
          </button>
        }
      />

      {/* ─────────────── PROVIDER STATUS CARDS ─────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ProviderCard
          bar="from-indigo-500 to-blue-500"
          activeRing="ring-2 ring-indigo-500/20 border-indigo-300"
          iconCls="bg-indigo-50 text-indigo-600 border-indigo-200/80"
          icon={Server}
          title="Render Backend"
          subtitle={status?.render.service_name || status?.render.service_id || "Neconfigurat"}
          badge={providerBadge(loadingStatus, status?.render.connected, status?.render.configured)}
          link={status?.render.service_url}
          error={status?.render.error}
          fallback="API Render pentru variabilele backend și restart"
          active={source === "render"}
          onSelect={() => setSource("render")}
        >
          <ProviderBtn onClick={() => openCredentialsModal("render")}>
            <KeyRound size={12} /> Token și ID
          </ProviderBtn>
          <ProviderBtn
            disabled={!status?.render.connected || deployingProvider === "render"}
            onClick={() => void handleTriggerDeploy("render", true)}
          >
            <RotateCw size={12} className={deployingProvider === "render" ? "animate-spin" : ""} /> Restart
          </ProviderBtn>
          <ProviderBtn
            primary
            disabled={!status?.render.connected || deployingProvider === "render"}
            onClick={() => void handleTriggerDeploy("render", false)}
          >
            <Rocket size={12} className="text-sky-300" /> Deploy nou
          </ProviderBtn>
        </ProviderCard>

        <ProviderCard
          bar="from-emerald-500 to-teal-500"
          activeRing="ring-2 ring-emerald-500/20 border-emerald-300"
          iconCls="bg-emerald-50 text-emerald-600 border-emerald-200/80"
          icon={Cloud}
          title="Netlify Frontend"
          subtitle={status?.netlify.site_name || status?.netlify.site_id || "Neconfigurat"}
          badge={providerBadge(loadingStatus, status?.netlify.connected, status?.netlify.configured)}
          link={status?.netlify.site_url}
          error={status?.netlify.error}
          fallback="Configurează Personal Access Token Netlify"
          active={source === "netlify"}
          onSelect={() => setSource("netlify")}
        >
          <ProviderBtn onClick={() => openCredentialsModal("netlify")}>
            <KeyRound size={12} /> {status?.netlify.configured ? "Editează token" : "Conectează Netlify"}
          </ProviderBtn>
          <ProviderBtn
            primary
            disabled={!status?.netlify.connected || deployingProvider === "netlify"}
            onClick={() => void handleTriggerDeploy("netlify", false)}
          >
            <Rocket size={12} className="text-sky-300" /> Build și deploy
          </ProviderBtn>
        </ProviderCard>

        <ProviderCard
          bar="from-sky-500 to-cyan-500"
          activeRing="ring-2 ring-sky-500/20 border-sky-300"
          iconCls="bg-sky-50 text-sky-600 border-sky-200/80"
          icon={HardDrive}
          title="Local și runtime"
          subtitle="Fișier .env + proces + bază DB"
          badge={
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Activ
            </span>
          }
          fallback={
            status?.local.env_file_exists
              ? "Modificările se aplică instant în memoria serverului și în .env"
              : "Modificările runtime se salvează în baza de date"
          }
          active={source === "local"}
          onSelect={() => setSource("local")}
        >
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-emerald-700">
            <ShieldCheck size={14} className="text-emerald-600" /> Auditat în Security Log
          </span>
        </ProviderCard>
      </div>

      {/* ─────────────── KPI STATS PENTRU SURSA ACTIVĂ ─────────────── */}
      {!loadingVars && !varsError && variables.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Variabile",
              value: varStats.total,
              sub: SOURCE_META[source].label,
              bar: "from-[#0d2c5c] to-blue-600",
              iconCls: "bg-slate-100 border-slate-200/90 text-[#0d2c5c]",
              valCls: "text-[#0d2c5c]",
              icon: Layers,
            },
            {
              label: "Configurate",
              value: varStats.set,
              sub: "Valori active în mediu",
              bar: "from-emerald-500 to-teal-500",
              iconCls: "bg-emerald-50 border-emerald-200/80 text-emerald-600",
              valCls: "text-emerald-700",
              icon: CheckCircle2,
            },
            {
              label: "Chei Secrete",
              value: varStats.secret,
              sub: "Mascate implicit",
              bar: "from-violet-500 to-purple-500",
              iconCls: "bg-violet-50 border-violet-200/80 text-violet-600",
              valCls: "text-violet-700",
              icon: Lock,
            },
            {
              label: "Necompletate",
              value: varStats.unset,
              sub: varStats.unset > 0 ? "Necesită configurare" : "Toate completate",
              bar: "from-rose-500 to-pink-500",
              iconCls: "bg-rose-50 border-rose-200/80 text-rose-600",
              valCls: varStats.unset > 0 ? "text-rose-700" : "text-slate-400",
              icon: XCircle,
            },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <Card key={k.label} className="relative overflow-hidden border-slate-200/80 shadow-xs">
                <div className={`h-1 w-full bg-gradient-to-r ${k.bar}`} />
                <div className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                      {k.label}
                    </span>
                    <span className={`mt-1.5 block !font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold leading-none tabular-nums ${k.valCls}`}>
                      {k.value}
                    </span>
                    <span className="mt-1.5 block text-[11.5px] text-slate-500">{k.sub}</span>
                  </div>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${k.iconCls}`}>
                    <Icon size={18} />
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* ─────────────── LISTA VARIABILE ─────────────── */}
      <Card className="overflow-hidden border-slate-200/80 shadow-xs">
        {/* Antet: sursă + căutare */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex flex-wrap rounded-2xl border border-slate-200/80 bg-slate-100/90 p-1 gap-1">
            {(["render", "netlify", "local"] as EnvSource[]).map((src) => {
              const Icon = SOURCE_META[src].icon;
              const active = source === src;
              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSource(src)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[12px] font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#0d2c5c] text-white shadow-xs"
                      : "text-slate-600 hover:bg-white/80 hover:text-slate-900"
                  }`}
                >
                  <Icon size={14} className={active ? "text-sky-300" : "text-slate-400"} />
                  {SOURCE_META[src].label}
                  {active && !loadingVars && (
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10.5px] tabular-nums">
                      {variables.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="w-full lg:w-80">
            <SearchInput value={query} onChange={setQuery} placeholder="Caută după cheie sau descriere..." />
          </div>
        </div>

        {/* Filtre categorie */}
        {categories.length > 1 && !varsError && (
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-3 sm:px-6">
            {categories.map((cat) => {
              const active = categoryFilter === cat;
              const n = cat === "Toate" ? variables.length : variables.filter((v) => v.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs"
                      : "bg-white border-slate-200/90 text-slate-600 hover:border-indigo-300 hover:text-indigo-900"
                  }`}
                >
                  {cat}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums ${
                      active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {n}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Conținut */}
        {loadingVars ? (
          <TableSkeleton rows={6} />
        ) : varsError ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-orange-200/80 bg-orange-50 text-orange-600">
              <AlertTriangle size={24} />
            </div>
            <h4 className="mt-4 !font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
              {source === "netlify"
                ? "Conectează contul Netlify pentru a edita variabilele frontend"
                : source === "render"
                  ? "Conectează serviciul Render"
                  : "Nu s-au putut încărca variabilele"}
            </h4>
            <p className="mx-auto mt-1.5 max-w-lg text-[13px] leading-relaxed text-slate-500">{varsError}</p>
            {(source === "render" || source === "netlify") && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => openCredentialsModal(source)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0d2c5c] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-[#133b78] cursor-pointer"
                >
                  <KeyRound size={14} className="text-sky-300" />
                  Configurează {source === "netlify" ? "Netlify" : "Render"} acum
                </button>
              </div>
            )}
          </div>
        ) : filteredVariables.length === 0 ? (
          <EmptyState title="Nicio variabilă găsită" hint="Modifică filtrul de căutare sau adaugă o variabilă nouă." />
        ) : (
          <div className="p-4 sm:p-6 space-y-6">
            {groupedVariables.map(([cat, items]) => (
              <div key={cat}>
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="text-[11.5px] font-bold uppercase tracking-wider text-slate-600">{cat}</span>
                  <span className="rounded-full bg-slate-100 border border-slate-200/70 px-2 py-0.5 text-[10.5px] font-bold text-slate-600 tabular-nums">
                    {items.length}
                  </span>
                  <span className="h-px flex-1 bg-slate-100" />
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
                  {items.map((item) => {
                    const mk = mapKey(item.source, item.key);
                    const isRevealed = mk in revealedMap;
                    const revealedVal = revealedMap[mk] ?? "";
                    const isBusyReveal = revealingKey === mk;
                    const isCopied = copiedKey === mk;

                    return (
                      <div
                        key={mk}
                        className={`group relative flex flex-col rounded-2xl border bg-white p-4 transition-all hover:shadow-[0_10px_26px_rgba(13,44,92,0.07)] ${
                          item.is_set
                            ? "border-slate-200/80 hover:border-slate-300"
                            : "border-rose-200/90 bg-rose-50/25"
                        }`}
                      >
                        <span
                          className={`absolute left-0 top-4 bottom-4 w-1 rounded-r-full ${
                            !item.is_set ? "bg-rose-500" : item.is_secret ? "bg-violet-500" : "bg-emerald-500"
                          }`}
                        />
                        <div className="flex items-start justify-between gap-3 pl-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <code className="font-mono text-[13px] font-bold text-slate-900 break-all">
                                {item.key}
                              </code>
                              {item.is_secret && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-violet-200/80 bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                                  <Lock size={9} /> Secret
                                </span>
                              )}
                              {!item.is_set && (
                                <span className="inline-flex items-center rounded-full border border-rose-200/80 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                  Nesetată
                                </span>
                              )}
                              {item.context && item.source === "netlify" && (
                                <span className="rounded-full border border-teal-200/80 bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                                  {item.context}
                                </span>
                              )}
                            </div>
                            {item.description && (
                              <p className="mt-1 text-[12px] leading-relaxed text-slate-500">{item.description}</p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void openEditModal(item)}
                              title="Editează"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50/70 text-[#0d2c5c] hover:bg-indigo-100/80 transition cursor-pointer"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              title="Șterge variabila"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 pl-2 flex items-stretch gap-1.5">
                          <div
                            className={`min-w-0 flex-1 overflow-x-auto rounded-xl px-3 py-2 font-mono text-[12px] ${
                              !item.is_set
                                ? "border border-dashed border-rose-200 bg-white text-rose-500"
                                : isRevealed
                                  ? "bg-slate-900 text-sky-300"
                                  : "border border-slate-200/80 bg-slate-50/80 text-slate-600"
                            }`}
                          >
                            {!item.is_set ? (
                              <span>valoare necompletată — apasă pe creion pentru a o seta</span>
                            ) : isRevealed ? (
                              <span className="break-all select-all">{revealedVal || "(gol)"}</span>
                            ) : (
                              <span className="tracking-wider">{item.masked_value}</span>
                            )}
                          </div>
                          {item.is_set && (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleToggleReveal(item)}
                                disabled={isBusyReveal}
                                title={isRevealed ? "Ascunde valoarea" : "Afișează valoarea"}
                                className={`inline-flex w-9 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer disabled:opacity-50 ${
                                  isRevealed
                                    ? "border-[#0d2c5c] bg-[#0d2c5c] text-white"
                                    : "border-slate-200 bg-white text-slate-500 hover:border-indigo-300 hover:text-indigo-700"
                                }`}
                              >
                                {isBusyReveal ? (
                                  <RefreshCw size={13} className="animate-spin" />
                                ) : isRevealed ? (
                                  <EyeOff size={14} />
                                ) : (
                                  <Eye size={14} />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleCopyValue(item)}
                                title="Copiază valoarea"
                                className={`inline-flex w-9 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
                                  isCopied
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    : "border-slate-200 bg-white text-slate-500 hover:border-indigo-300 hover:text-indigo-700"
                                }`}
                              >
                                {isCopied ? <Check size={14} /> : <Copy size={14} />}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* ─────────────── UPSERT MODAL ─────────────── */}
      {passwordAsk && <PasswordConfirmModal onDone={passwordAsk} />}

      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={isNewVar ? "Adaugă variabilă nouă" : `Editează ${formKey}`}
        subtitle={`Țintă: ${SOURCE_META[source].label}`}
      >
        <form onSubmit={handleSaveVariable} className="space-y-4">
          <Field label="Nume cheie (KEY) *">
            <TextInput
              value={formKey}
              onChange={(e) => setFormKey(e.target.value.toUpperCase())}
              placeholder="EX: STRIPE_SECRET_KEY"
              disabled={!isNewVar}
              className="font-mono uppercase"
              required
            />
          </Field>

          <Field label="Valoare variabilă *">
            <textarea
              value={formValue}
              onChange={(e) => setFormValue(e.target.value)}
              rows={3}
              placeholder="Introdu noua valoare..."
              className="w-full rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 font-mono text-[13px] text-[#0f2950] outline-none transition-all focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
            />
          </Field>

          {source === "netlify" && (
            <Field label="Context Netlify">
              <Select
                value={formContext}
                onChange={(e) => setFormContext(e.target.value)}
              >
                <option value="all">Toate mediile (all)</option>
                <option value="production">Doar Producție (production)</option>
                <option value="deploy-preview">Deploy Preview</option>
                <option value="branch-deploy">Branch Deploy</option>
              </Select>
            </Field>
          )}

          {source !== "local" && (
            <div className="space-y-2.5 rounded-2xl border border-sky-200/80 bg-sky-50/55 p-4 text-xs text-[#0f2950]">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formSyncLocal}
                  onChange={(e) => setFormSyncLocal(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#0284c7]"
                />
                <span>
                  Sincronizează automat și în <strong>Local / Runtime (.env)</strong>
                </span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formTriggerDeploy}
                  onChange={(e) => setFormTriggerDeploy(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#0284c7]"
                />
                <span>
                  Declanșează automat{" "}
                  <strong>
                    {source === "netlify"
                      ? "Build Netlify"
                      : "Restart serviciu Render"}
                  </strong>{" "}
                  după salvare
                </span>
              </label>
            </div>
          )}

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <GhostButton onClick={() => setEditModalOpen(false)}>
              Anulează
            </GhostButton>
            <PrimaryButton type="submit" disabled={savingVar}>
              {savingVar ? "Se salvează..." : "Salvează variabila"}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* ─────────────── CREDENTIALS MODAL ─────────────── */}
      <Modal
        open={credModalProvider !== null}
        onClose={() => setCredModalProvider(null)}
        title={
          credModalProvider === "netlify"
            ? "Conectare Netlify Frontend"
            : "Conectare Render Backend"
        }
        subtitle="Token-ul este verificat live și salvat securizat"
      >
        <form onSubmit={handleSaveCredentials} className="space-y-4">
          <Field
            label={
              credModalProvider === "netlify"
                ? "Netlify Personal Access Token *"
                : "Render API Key *"
            }
          >
            <TextInput
              type="password"
              value={credToken}
              onChange={(e) => setCredToken(e.target.value)}
              placeholder={
                credModalProvider === "netlify"
                  ? "nfp_..."
                  : "rnd_..."
              }
              required
            />
          </Field>

          <Field
            label={
              credModalProvider === "netlify"
                ? "Site ID sau Domeniu Netlify *"
                : "Render Service ID *"
            }
          >
            <TextInput
              value={credResourceId}
              onChange={(e) => setCredResourceId(e.target.value)}
              placeholder={
                credModalProvider === "netlify"
                  ? "licentaradu.netlify.app sau UUID"
                  : "srv-..."
              }
              required
            />
          </Field>

          <p className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
            {credModalProvider === "netlify"
              ? "Obții token-ul din Netlify → User Settings → Applications → Personal access tokens. Poți introduce direct numele site-ului (ex: licentaradu.netlify.app) sau Site ID-ul din Site Configuration."
              : "Obții API Key-ul din Render → Account Settings → API Keys, iar Service ID-ul începe cu srv-... din URL-ul serviciului."}
          </p>

          {credModalProvider === "netlify" && (
            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={credPushRender}
                onChange={(e) => setCredPushRender(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
              />
              <span>
                Salvează automat <code className="font-mono font-semibold text-indigo-700">NETLIFY_AUTH_TOKEN</code> și{" "}
                <code className="font-mono font-semibold text-indigo-700">NETLIFY_SITE_ID</code> și pe Render pentru persistență în producție
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <GhostButton onClick={() => setCredModalProvider(null)}>
              Anulează
            </GhostButton>
            <PrimaryButton type="submit" disabled={savingCreds}>
              {savingCreds ? "Se verifică..." : "Verifică și salvează"}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* ─────────────── DELETE CONFIRMATION MODAL ─────────────── */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Confirmare ștergere variabilă"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-700">
            Sigur dorești să ștergi variabila{" "}
            <code className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 font-mono font-bold text-slate-900">
              {deleteTarget?.key}
            </code>{" "}
            din{" "}
            <strong className="text-slate-900">
              {deleteTarget ? SOURCE_META[deleteTarget.source].label : ""}
            </strong>
            ?
          </p>
          <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200/80 rounded-xl px-3.5 py-2.5">
            Atenție: ștergerea unei chei active poate afecta funcționarea serviciului asociat până la re-adăugarea ei.
          </p>
          <div className="flex justify-end gap-2">
            <GhostButton onClick={() => setDeleteTarget(null)}>
              Renunță
            </GhostButton>
            <button
              type="button"
              disabled={deleting}
              onClick={() => void handleDeleteVariable()}
              className="rounded-xl bg-rose-600 px-4 py-2 text-[12.5px] font-bold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
            >
              {deleting ? "Se șterge..." : "Șterge definitiv"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
