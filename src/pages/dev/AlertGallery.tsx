import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bell,
  Copy,
  ExternalLink,
  KeyRound,
  Lock,
  Monitor,
  Moon,
  Play,
  Smartphone,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { ToastCard, useToast } from "../../components/Toast";
import {
  Alert,
  Banner,
  ConfirmDialog,
  EmptyState,
  FieldErrorPreview,
  LoadingState,
  Notice,
} from "../../components/feedback";
import {
  ChunkUpdateView,
  ForbiddenView,
  NotFoundView,
  PaymentIssueView,
  RateLimitView,
  SectionErrorCard,
  ServerErrorView,
  ServerWakingView,
} from "../../components/errors/ErrorPageShell";
import ApiErrorSimulatorPanel from "./ApiErrorSimulatorPanel";
import {
  ALERT_CATALOG,
  ALERT_CATEGORIES,
  KIND_LABELS,
  type AlertCatalogItem,
  type AlertFilterId,
} from "./alertCatalog";

function renderErrorPageView(
  key: NonNullable<AlertCatalogItem["errorPageKey"]>,
  compact: boolean,
  onDemoAction: (label: string) => void,
) {
  switch (key) {
    case "404":
      return <NotFoundView compact={compact} />;
    case "403":
      return <ForbiddenView authenticated compact={compact} />;
    case "403-auth":
      return <ForbiddenView authenticated={false} returnTo="/rezervarile-mele" compact={compact} />;
    case "500":
      return (
        <ServerErrorView
          requestId="REQ-9F4A2B1C"
          compact={compact}
          onRetry={() => onDemoAction("Încearcă din nou (500)")}
        />
      );
    case "429":
      return (
        <RateLimitView
          retryAfterSeconds={15}
          compact={compact}
          onRetry={() => onDemoAction("Încearcă din nou (429)")}
        />
      );
    case "503":
      return (
        <ServerWakingView
          autoRetry={false}
          compact={compact}
          onRetry={() => onDemoAction("Reîncercare manuală (503)")}
        />
      );
    case "chunk":
      return <ChunkUpdateView compact={compact} />;
    case "plata":
      return <PaymentIssueView reason="cancelled" compact={compact} />;
    case "plata-esuata":
      return <PaymentIssueView reason="failed" compact={compact} />;
    case "section":
      return (
        <SectionErrorCard
          sectionName="această secțiune"
          onRetry={() => onDemoAction("Reîncarcă această secțiune")}
        />
      );
  }
}

function renderItemComponent(
  item: AlertCatalogItem,
  dark: boolean,
  onDemoAction: (label: string) => void,
) {
  const primaryAction = item.actionLabel
    ? {
        label: item.actionLabel,
        onClick: () => onDemoAction(item.actionLabel ?? "Acțiune"),
      }
    : undefined;

  const secondaryAction = item.secondaryActionLabel
    ? {
        label: item.secondaryActionLabel,
        onClick: () => onDemoAction(item.secondaryActionLabel ?? "Anulează"),
      }
    : undefined;

  switch (item.kind) {
    case "toast":
      return (
        <ToastCard
          type={item.variant}
          title={item.title}
          message={item.message}
          progressPercent={72}
          action={primaryAction}
          secondaryAction={secondaryAction}
          onClose={() => onDemoAction("Închis")}
          dark={dark}
        />
      );

    case "banner":
      if (item.pinCode) {
        return (
          <Alert
            variant={item.variant}
            title={item.title}
            message={item.message}
            badgeText="Smart Lock"
            icon={KeyRound}
            action={primaryAction}
            dark={dark}
            extra={
              <div
                className={`inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2 ${
                  dark
                    ? "bg-white/5 border-emerald-400/35 text-emerald-200"
                    : "bg-white border-emerald-200 text-[#0f2950]"
                }`}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">
                  Cod PIN ușă
                </span>
                <code className="text-[17px] font-black tracking-[0.2em] tabular-nums">
                  {item.pinCode}
                </code>
                <Copy size={13.5} aria-hidden="true" className="opacity-65" />
              </div>
            }
          />
        );
      }
      return (
        <Banner
          variant={item.variant}
          title={item.title}
          message={item.message}
          action={primaryAction}
          secondaryAction={secondaryAction}
          onDismiss={() => onDemoAction("Banner închis")}
          dark={dark}
        />
      );

    case "field-error":
      return (
        <FieldErrorPreview
          label={item.fieldLabel ?? item.title}
          inputValue={item.fieldValue ?? ""}
          errorMessage={item.message}
          errorHint={item.fieldHint}
          dark={dark}
        />
      );

    case "confirm":
      return (
        <ConfirmDialog
          open
          inlinePreview
          tone={item.confirmTone ?? "standard"}
          title={item.title}
          description={item.message}
          confirmLabel={item.confirmLabel ?? "Confirmă"}
          cancelLabel={item.cancelLabel ?? "Renunț"}
          onConfirm={() => onDemoAction(item.confirmLabel ?? "Confirmat")}
          onCancel={() => onDemoAction(item.cancelLabel ?? "Anulat")}
          dark={dark}
          extraContent={
            item.requirePasswordPreview ? (
              <div>
                <label
                  htmlFor={`reauth-preview-${item.id}`}
                  className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${
                    dark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  Parola contului administrator
                </label>
                <div className="relative">
                  <Lock
                    size={14}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id={`reauth-preview-${item.id}`}
                    type="password"
                    readOnly
                    value="••••••••••••"
                    className={`w-full rounded-xl border pl-9 pr-3 py-2 text-[13px] outline-none ${
                      dark
                        ? "bg-white/5 border-white/15 text-white"
                        : "bg-[#f5f8fc] border-slate-200 text-[#0f2950]"
                    }`}
                  />
                </div>
              </div>
            ) : undefined
          }
        />
      );

    case "notice":
      return (
        <Notice
          variant={item.variant}
          title={item.title}
          message={item.message}
          badgeText={item.badgeText}
          countdownSeconds={item.countdownSeconds}
          action={primaryAction}
          secondaryAction={secondaryAction}
          onDismiss={() => onDemoAction("Notificare ascunsă")}
          dark={dark}
        />
      );

    case "loading":
      return (
        <LoadingState
          title={item.title}
          message={item.message}
          dark={dark}
        />
      );

    case "empty":
      return (
        <EmptyState
          title={item.title}
          message={item.message}
          action={primaryAction}
          dark={dark}
        />
      );

    case "error-page":
      return item.errorPageKey ? (
        renderErrorPageView(item.errorPageKey, true, onDemoAction)
      ) : null;
  }
}

export default function AlertGallery() {
  const { toast } = useToast();
  const reducedMotion = useReducedMotion();

  const [activeFilter, setActiveFilter] = useState<AlertFilterId>("toate");
  const [darkTheme, setDarkTheme] = useState(false);
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");

  // Live triggered states
  const [activeDialogItem, setActiveDialogItem] = useState<AlertCatalogItem | null>(null);
  const [liveStageItem, setLiveStageItem] = useState<AlertCatalogItem | null>(null);
  const [activeErrorModal, setActiveErrorModal] = useState<AlertCatalogItem | null>(null);

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = { toate: ALERT_CATALOG.length };
    for (const item of ALERT_CATALOG) {
      map[item.category] = (map[item.category] ?? 0) + 1;
    }
    return map;
  }, []);

  const visibleCategories = useMemo(
    () =>
      activeFilter === "toate"
        ? ALERT_CATEGORIES
        : ALERT_CATEGORIES.filter((c) => c.id === activeFilter),
    [activeFilter],
  );

  const handleDemoAction = (label: string) => {
    toast(`Acțiune demonstrativă: „${label}”.`, "info", {
      title: "Previzualizare interactivă",
      duration: 2600,
    });
  };

  const handleTrigger = (item: AlertCatalogItem) => {
    if (item.kind === "toast") {
      toast(item.message, item.variant, {
        title: item.title,
        duration: 4800,
        action: item.actionLabel
          ? {
              label: item.actionLabel,
              onClick: () => handleDemoAction(item.actionLabel ?? "Acțiune"),
            }
          : undefined,
        secondaryAction: item.secondaryActionLabel
          ? {
              label: item.secondaryActionLabel,
              onClick: () => handleDemoAction(item.secondaryActionLabel ?? "Renunț"),
            }
          : undefined,
      });
      return;
    }

    if (item.kind === "notice") {
      toast(item.message, item.variant, {
        title: item.title,
        persistent: true,
        action: item.actionLabel
          ? {
              label: item.actionLabel,
              onClick: () => handleDemoAction(item.actionLabel ?? "Acțiune"),
            }
          : undefined,
        secondaryAction: item.secondaryActionLabel
          ? {
              label: item.secondaryActionLabel,
              onClick: () => handleDemoAction(item.secondaryActionLabel ?? "Anulează"),
            }
          : undefined,
      });
      return;
    }

    if (item.kind === "confirm") {
      setActiveDialogItem(item);
      return;
    }

    if (item.kind === "error-page") {
      setActiveErrorModal(item);
      return;
    }

    // Banner, FieldError, LoadingState, EmptyState → live top showcase stage
    setLiveStageItem(item);
  };

  const pageBg = darkTheme
    ? "bg-[#071429] text-white"
    : "bg-[#f5f8fc] text-[#0f2950]";

  const headerBg = darkTheme
    ? "bg-[#0b1b36]/95 border-white/10"
    : "bg-white/95 border-slate-200/85";

  const cardSurface = darkTheme
    ? "bg-[#0b1c36] border-white/10"
    : "bg-white border-slate-200/85";

  return (
    <div className={`min-h-screen overflow-x-hidden transition-colors duration-200 ${pageBg}`}>
      {/* ── LIVE INLINE STAGE (for triggered banners, field errors, loading & empty states) ── */}
      <AnimatePresence>
        {liveStageItem && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
            transition={{ duration: reducedMotion ? 0.1 : 0.22 }}
            className="fixed inset-x-0 top-3 z-[9000] px-3 sm:px-6 pointer-events-none"
          >
            <div
              className={`pointer-events-auto mx-auto max-w-2xl rounded-2xl border p-3.5 shadow-[0_24px_64px_-16px_rgba(8,28,59,0.45)] ${
                darkTheme
                  ? "bg-[#0d2140] border-sky-400/35"
                  : "bg-white border-sky-200"
              }`}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0284c7]">
                  <Sparkles size={12.5} aria-hidden="true" />
                  Previzualizare live · {liveStageItem.situation}
                </span>
                <button
                  type="button"
                  onClick={() => setLiveStageItem(null)}
                  aria-label="Închide previzualizarea live"
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border-none bg-transparent cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${
                    darkTheme
                      ? "text-slate-300 hover:bg-white/10 hover:text-white"
                      : "text-slate-500 hover:bg-slate-100 hover:text-[#0f2950]"
                  }`}
                >
                  <X size={15} />
                </button>
              </div>
              {renderItemComponent(liveStageItem, darkTheme, handleDemoAction)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── STICKY TOP CONTROL BAR ── */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-md ${headerBg}`}>
        <div className="mx-auto max-w-[1320px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#0284c7]">
                <Bell size={13} aria-hidden="true" />
                <span>Hotel Radu · Eforie Nord · Dev Preview</span>
              </div>
              <h1
                className={`mt-1 text-[22px] sm:text-[28px] font-extrabold tracking-[-0.03em] leading-tight m-0 ${
                  darkTheme ? "text-white" : "text-[#0f2950]"
                }`}
              >
                Galerie alerte și notificări
              </h1>
              <p
                className={`mt-1 text-[13px] m-0 ${
                  darkTheme ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {ALERT_CATALOG.length} situații reale ale site-ului — inspectează
                designul, testează la 375 px și declanșează live fiecare componentă.
              </p>
            </div>

            {/* Theme & Viewport Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Alege tema"
                className={`inline-flex rounded-xl border p-1 ${
                  darkTheme
                    ? "border-white/15 bg-white/5"
                    : "border-slate-200 bg-[#f5f8fc]"
                }`}
              >
                <button
                  type="button"
                  aria-pressed={!darkTheme}
                  onClick={() => setDarkTheme(false)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-bold transition-all cursor-pointer border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${
                    !darkTheme
                      ? "bg-[#0f2950] text-white shadow-xs"
                      : "bg-transparent text-slate-300 hover:text-white"
                  }`}
                >
                  <Sun size={13.5} aria-hidden="true" />
                  <span>Luminoasă</span>
                </button>
                <button
                  type="button"
                  aria-pressed={darkTheme}
                  onClick={() => setDarkTheme(true)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-bold transition-all cursor-pointer border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${
                    darkTheme
                      ? "bg-[#0284c7] text-white shadow-xs"
                      : "bg-transparent text-slate-600 hover:text-[#0f2950]"
                  }`}
                >
                  <Moon size={13.5} aria-hidden="true" />
                  <span>Întunecată</span>
                </button>
              </div>

              <div
                role="group"
                aria-label="Alege lățimea de previzualizare"
                className={`inline-flex rounded-xl border p-1 ${
                  darkTheme
                    ? "border-white/15 bg-white/5"
                    : "border-slate-200 bg-[#f5f8fc]"
                }`}
              >
                <button
                  type="button"
                  aria-pressed={viewportMode === "desktop"}
                  onClick={() => setViewportMode("desktop")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-bold transition-all cursor-pointer border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${
                    viewportMode === "desktop"
                      ? "bg-[#0f2950] text-white shadow-xs"
                      : darkTheme
                        ? "bg-transparent text-slate-300 hover:text-white"
                        : "bg-transparent text-slate-600 hover:text-[#0f2950]"
                  }`}
                >
                  <Monitor size={13.5} aria-hidden="true" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewportMode === "mobile"}
                  onClick={() => setViewportMode("mobile")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-bold transition-all cursor-pointer border-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${
                    viewportMode === "mobile"
                      ? "bg-[#0284c7] text-white shadow-xs"
                      : darkTheme
                        ? "bg-transparent text-slate-300 hover:text-white"
                        : "bg-transparent text-slate-600 hover:text-[#0f2950]"
                  }`}
                >
                  <Smartphone size={13.5} aria-hidden="true" />
                  <span>Telefon (375 px)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter Bar */}
          <nav
            aria-label="Filtre pe categorii"
            className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {(
              [
                { id: "toate" as const, label: "Toate" },
                ...ALERT_CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
              ] as Array<{ id: AlertFilterId; label: string }>
            ).map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`filter-${tab.id}`}
                  aria-pressed={active}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[12.5px] font-bold transition-all cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${
                    active
                      ? "bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] text-white border-transparent shadow-[0_8px_18px_-8px_rgba(2,132,199,0.55)]"
                      : darkTheme
                        ? "bg-white/5 border-white/15 text-slate-200 hover:border-sky-400/50 hover:text-white"
                        : "bg-white border-slate-200 text-slate-600 hover:border-sky-300 hover:text-[#0f2950]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-extrabold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : darkTheme
                          ? "bg-white/10 text-sky-200"
                          : "bg-sky-50 text-[#0284c7]"
                    }`}
                  >
                    {countsByCategory[tab.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ── MAIN GALLERY CANVAS (full desktop or 375px simulated mobile frame) ── */}
      <main className="mx-auto max-w-[1320px] px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div
          data-testid="gallery-viewport"
          className={
            viewportMode === "mobile"
              ? `mx-auto w-[375px] max-w-full rounded-[32px] border-[6px] p-3.5 shadow-[0_28px_80px_-24px_rgba(8,28,59,0.45)] overflow-x-hidden ${
                  darkTheme
                    ? "border-[#1b355e] bg-[#071429]"
                    : "border-[#0f2950] bg-[#f5f8fc]"
                }`
              : "w-full"
          }
        >
          {viewportMode === "mobile" && (
            <div className="mb-4 flex items-center justify-center">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] ${
                  darkTheme
                    ? "bg-white/10 text-sky-200"
                    : "bg-[#0f2950]/10 text-[#0f2950]"
                }`}
              >
                <Smartphone size={11.5} aria-hidden="true" />
                Previzualizare 375 px
              </span>
            </div>
          )}

          {(activeFilter === "toate" || activeFilter === "erori") && (
            <ApiErrorSimulatorPanel dark={darkTheme} />
          )}

          <div className="space-y-10">
            {visibleCategories.map((cat) => {
              const items = ALERT_CATALOG.filter((i) => i.category === cat.id);
              return (
                <section
                  key={cat.id}
                  data-testid={`category-section-${cat.id}`}
                  aria-labelledby={`heading-${cat.id}`}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b pb-3 border-slate-200/70 dark:border-white/10">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="h-px w-6 bg-[#0284c7]" aria-hidden="true" />
                        <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#0284c7]">
                          {items.length} componente
                        </span>
                      </div>
                      <h2
                        id={`heading-${cat.id}`}
                        className={`mt-1 text-[20px] sm:text-[23px] font-extrabold tracking-[-0.025em] m-0 ${
                          darkTheme ? "text-white" : "text-[#0f2950]"
                        }`}
                      >
                        {cat.label}
                      </h2>
                      <p
                        className={`mt-0.5 text-[13px] m-0 ${
                          darkTheme ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  <div
                    className={
                      viewportMode === "mobile"
                        ? "grid grid-cols-1 gap-4"
                        : "grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5"
                    }
                  >
                    {items.map((item) => (
                      <article
                        key={item.id}
                        data-testid={`alert-card-${item.id}`}
                        className={`flex flex-col justify-between rounded-2xl border p-4 sm:p-5 shadow-[0_10px_28px_-20px_rgba(15,41,80,0.18)] ${cardSurface}`}
                      >
                        {/* Card Header: Situation + Location + Trigger Button */}
                        <div className="mb-3.5 flex items-start justify-between gap-2.5">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h3
                                className={`text-[14.5px] font-extrabold leading-snug m-0 ${
                                  darkTheme ? "text-white" : "text-[#0f2950]"
                                }`}
                              >
                                {item.situation}
                              </h3>
                              <span
                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                  darkTheme
                                    ? "bg-white/10 text-sky-200"
                                    : "bg-[#f5f8fc] text-[#133466] border border-slate-200/80"
                                }`}
                              >
                                {KIND_LABELS[item.kind]}
                              </span>
                            </div>
                            <p
                              className={`mt-0.5 text-[12px] leading-snug m-0 ${
                                darkTheme ? "text-slate-400" : "text-slate-500"
                              }`}
                            >
                              {item.where}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            {item.devRoute && (
                              <Link
                                to={item.devRoute}
                                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-[11px] font-bold no-underline transition ${
                                  darkTheme
                                    ? "border-white/15 bg-white/5 text-sky-200 hover:bg-white/10"
                                    : "border-slate-200 bg-white text-[#0f2950] hover:border-sky-300 hover:bg-sky-50"
                                }`}
                              >
                                <ExternalLink size={11.5} aria-hidden="true" />
                                <span>Pagină</span>
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => handleTrigger(item)}
                              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border-none bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] px-3 py-2 text-[11.5px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(2,132,199,0.55)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] focus-visible:ring-offset-1"
                            >
                              <Play size={11.5} aria-hidden="true" />
                              <span>Declanșează</span>
                            </button>
                          </div>
                        </div>

                        {/* Rendered real component preview */}
                        <div
                          className={`rounded-xl border p-3 sm:p-3.5 ${
                            darkTheme
                              ? "border-white/10 bg-[#071429]/80"
                              : "border-slate-100 bg-[#f5f8fc]/70"
                          }`}
                        >
                          {renderItemComponent(item, darkTheme, handleDemoAction)}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </main>

      {/* ── LIVE CONFIRMATION DIALOG (when triggered from any ConfirmDialog card) ── */}
      <ConfirmDialog
        open={Boolean(activeDialogItem)}
        tone={activeDialogItem?.confirmTone ?? "standard"}
        title={activeDialogItem?.title ?? ""}
        description={activeDialogItem?.message ?? ""}
        confirmLabel={activeDialogItem?.confirmLabel ?? "Confirmă"}
        cancelLabel={activeDialogItem?.cancelLabel ?? "Renunț"}
        dark={darkTheme}
        extraContent={
          activeDialogItem?.requirePasswordPreview ? (
            <div>
              <label
                htmlFor="live-reauth-password"
                className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${
                  darkTheme ? "text-slate-300" : "text-slate-600"
                }`}
              >
                Parola contului administrator
              </label>
              <div className="relative">
                <Lock
                  size={14}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="live-reauth-password"
                  type="password"
                  placeholder="Introdu parola curentă…"
                  className={`w-full rounded-xl border pl-9 pr-3 py-2.5 text-[13.5px] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/20 ${
                    darkTheme
                      ? "bg-white/5 border-white/15 text-white placeholder:text-slate-400"
                      : "bg-[#f5f8fc] border-slate-200 text-[#0f2950] placeholder:text-slate-400"
                  }`}
                />
              </div>
            </div>
          ) : undefined
        }
        onConfirm={() => {
          const item = activeDialogItem;
          setActiveDialogItem(null);
          if (item) {
            toast(`Confirmat: „${item.confirmLabel ?? item.situation}”.`, "success", {
              title: "Acțiune confirmată (demo)",
            });
          }
        }}
        onCancel={() => {
          setActiveDialogItem(null);
        }}
      />

      {/* ── FULL ERROR PAGE PREVIEW OVERLAY ── */}
      {activeErrorModal && activeErrorModal.errorPageKey && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Previzualizare ${activeErrorModal.situation}`}
          className="fixed inset-0 z-[9500] overflow-y-auto bg-[#071429]/75 p-4 backdrop-blur-sm flex items-start sm:items-center justify-center"
          onClick={() => setActiveErrorModal(null)}
        >
          <div
            className="relative my-6 w-full max-w-2xl rounded-3xl bg-[#f5f8fc] p-2 sm:p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between gap-2 px-2 pt-1">
              <span className="text-[12px] font-bold text-[#0f2950]">
                Previzualizare live · {activeErrorModal.situation}
              </span>
              <div className="flex items-center gap-2">
                {activeErrorModal.devRoute && (
                  <Link
                    to={activeErrorModal.devRoute}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0f2950] px-2.5 py-1 text-[11.5px] font-bold text-white no-underline hover:bg-[#0284c7]"
                  >
                    <ExternalLink size={12} aria-hidden="true" />
                    Deschide pagina reală
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setActiveErrorModal(null)}
                  aria-label="Închide previzualizarea"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>
            {renderErrorPageView(activeErrorModal.errorPageKey, true, handleDemoAction)}
          </div>
        </div>
      )}
    </div>
  );
}
