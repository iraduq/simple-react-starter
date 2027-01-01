import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays,
  BedDouble,
  Tags,
  DollarSign,
  MapPin,
  Users,
  Shield,
  LogOut,
  X,
  Menu,
  DoorOpen,
  TrendingUp,
  UtensilsCrossed,
  KeyRound,
  LayoutDashboard,
  PackageSearch, Mail, QrCode, MessageSquare, CalendarRange, ChefHat, Coffee, TicketPercent, Star, Radio, Globe, Wrench, Crown, SlidersHorizontal, Sparkles, Activity, HeartHandshake, LineChart, Map, Gauge, Command, Brain, ClipboardCheck, Scale, FileSpreadsheet,
} from "lucide-react";
import { fetchSession, clearSession, getCachedUser } from "../../lib/auth";
import { useToast } from "../Toast";
import { SectionHeader } from "./ui";
import SystemHealthWidget from "./SystemHealthWidget";
import ErrorBoundary from "../ErrorBoundary";
import { ForbiddenView } from "../errors/ErrorPageShell";

import BookingsTab from "./BookingsTab";
import RoomsTab from "./RoomsTab";
import Housekeeping from "../../pages/Housekeeping";
import NomenclatureTab from "./NomenclatureTab";
import PricingTab from "./PricingTab";
import AdminPlacesTab from "./AdminPlacesTab";
import AdminMenuTab from "./AdminMenuTab";
import UsersTab from "./UsersTab";
import AuditLogsTab from "./AuditLogsTab";
import UnitsTab from "./UnitsTab";
import SmartLockTab from "./SmartLockTab";
import AnalyticsTab from "./AnalyticsTab";
import LostFoundTab from "./LostFoundTab";
import EmailStudioTab from "./EmailStudioTab";
import QrStudioTab from "./QrStudioTab";
import ConversationsTab from "./ConversationsTab";
import OrdersKdsTab from "./OrdersKdsTab";
import TapeChartTab from "./TapeChartTab";
import CouponsTab from "./CouponsTab";
import ReviewsTab from "./ReviewsTab";
import BroadcastTab from "./BroadcastTab";
import ChannelManagerTab from "./ChannelManagerTab";
import RecoveryTab from "./RecoveryTab";
import RevenueAiTab from "./RevenueAiTab";
import MaintenanceTab from "./MaintenanceTab";
import LoyaltyTab from "./LoyaltyTab";
import EnvConfigTab from "./EnvConfigTab";
import FiscalSettingsTab from "./FiscalSettingsTab";
import AccountingTab from "./AccountingTab";
import BreakfastTab from "./BreakfastTab";
import HotelMapTab from "./HotelMapTab";
import PerformanceLabTab from "./PerformanceLabTab";
import StaffCopilotModal from "./StaffCopilotModal";
import MorningBriefingBanner from "./MorningBriefingBanner";
import AiStrip from "./ai/AiStrip";
import AiCorrelationsCard from "./ai/AiCorrelationsCard";
import AiQualityStatsCard from "./ai/AiQualityStatsCard";
import AiThinkingTab from "./ai/AiThinkingTab";
import AiEvalTab from "./ai/AiEvalTab";
import { useAiOverview } from "../../lib/useAiInsights";
import {
  resolveTabForAiSection,
  TAB_TO_AI_SECTION,
  type AiInsightSeverity,
  type AiOverviewSection,
} from "../../lib/aiInsightsTypes";

export type TabKey =
  | "bookings"
  | "housekeeping"
  | "rooms"
  | "units"
  | "smartlocks"
  | "nomenclature"
  | "pricing"
  | "places"
  | "menu"
  | "analytics"
  | "users"
  | "audit"
  | "lost_found"
  | "email_studio"
  | "qr_studio"
  | "conversations"
  | "tape_chart"
  | "hotel_map"
  | "orders_kds"
  | "breakfast"
  | "coupons"
  | "reviews"
  | "broadcast"
  | "channel_manager"
  | "recovery"
  | "revenue_ai"
  | "maintenance"
  | "loyalty"
  | "fiscal_settings"
  | "accounting"
  | "env_config"
  | "load_testing"
  | "system_health"
  | "ai_thinking"
  | "ai_eval";

const NAV: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "bookings", label: "Rezervări", icon: CalendarDays },
  { key: "tape_chart", label: "Diagramă ocupare", icon: CalendarRange },
  { key: "hotel_map", label: "Harta hotelului", icon: Map },
  { key: "channel_manager", label: "Channel manager", icon: Globe },
  { key: "recovery", label: "Recuperare oaspeți", icon: HeartHandshake },
  { key: "revenue_ai", label: "Manager venituri AI", icon: LineChart },
  { key: "broadcast", label: "Alerte și notificări (Live)", icon: Radio },
  { key: "email_studio", label: "Șabloane email", icon: Mail },
  { key: "maintenance", label: "Mentenanță și tichete", icon: Wrench },
  { key: "loyalty", label: "Program VIP și puncte", icon: Crown },
  { key: "breakfast", label: "Mic dejun și bucătărie", icon: Coffee },
  { key: "orders_kds", label: "Comenzi room service", icon: ChefHat },
  { key: "coupons", label: "Cupoane și reduceri", icon: TicketPercent },
  { key: "reviews", label: "Recenzii oaspeți", icon: Star },
  { key: "housekeeping", label: "Housekeeping", icon: Sparkles },
  { key: "rooms", label: "Camere", icon: BedDouble },
  { key: "units", label: "Unități fizice", icon: DoorOpen },
  { key: "smartlocks", label: "Smart lock și clanțe", icon: KeyRound },
  { key: "lost_found", label: "Obiecte pierdute", icon: PackageSearch },
  { key: "nomenclature", label: "Facilități", icon: Tags },
  { key: "pricing", label: "Prețuri", icon: DollarSign },
  { key: "places", label: "Locații", icon: MapPin },
  { key: "menu", label: "Meniu și bar", icon: UtensilsCrossed },
  { key: "analytics", label: "Rapoarte și indicatori", icon: TrendingUp },
  { key: "ai_thinking", label: "Cum gândește AI-ul", icon: Brain },
  { key: "ai_eval", label: "Evaluare AI", icon: ClipboardCheck },
  { key: "conversations", label: "Interogare DB și chat", icon: MessageSquare },
  { key: "qr_studio", label: "Coduri QR și Wi-Fi", icon: QrCode },
  { key: "fiscal_settings", label: "Setări fiscale", icon: Scale },
  { key: "accounting", label: "Contabilitate & e-Factura", icon: FileSpreadsheet },
  { key: "env_config", label: "Variabile și Cloud", icon: SlidersHorizontal },
  { key: "users", label: "Utilizatori", icon: Users },
  { key: "audit", label: "Jurnal de securitate", icon: Shield },
  { key: "load_testing", label: "Teste și performanță", icon: Gauge },
  { key: "system_health", label: "Starea sistemului", icon: Activity },
];

/* ───────────────────────────────────────────────
   DECORATIVE FLOATING MARINE MOTIFS (WEBSITE THEME)
─────────────────────────────────────────────── */
function SunRing({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className}>
      <circle cx="60" cy="60" r="22" stroke="currentColor" strokeWidth="1.2" />
      <circle
        cx="60"
        cy="60"
        r="34"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeDasharray="2 5"
      />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i * Math.PI * 2) / 16;
        const x1 = 60 + Math.cos(a) * 44;
        const y1 = 60 + Math.sin(a) * 44;
        const x2 = 60 + Math.cos(a) * (i % 2 ? 52 : 58);
        const y2 = 60 + Math.sin(a) * (i % 2 ? 52 : 58);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

function Shell({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className}>
      <path
        d="M50 92 L8 44 Q50 -8 92 44 Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {[-30, -15, 0, 15, 30].map((o) => (
        <path
          key={o}
          d={`M50 92 Q${50 + o * 0.4} 50 ${50 + o * 0.7} 22`}
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

function Wave({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 60" fill="none" className={className}>
      {[0, 14, 28].map((o) => (
        <path key={o} d={`M0 ${16 + o} Q25 ${4 + o} 50 ${16 + o} T100 ${16 + o} T150 ${16 + o} T200 ${16 + o}`} stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      ))}
    </svg>
  );
}

function Anchor({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <circle cx="50" cy="16" r="7" />
      <path d="M50 23 V88 M34 36 H66 M16 62 Q22 88 50 88 Q78 88 84 62 M10 66 L16 60 L22 66 M78 66 L84 60 L90 66" />
    </svg>
  );
}

function Compass({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} stroke="currentColor" strokeWidth="1.1">
      <circle cx="50" cy="50" r="40" />
      <circle cx="50" cy="50" r="30" strokeDasharray="1 4" />
      <path d="M50 14 L57 50 L50 86 L43 50 Z M14 50 L50 43 L86 50 L50 57 Z" strokeLinejoin="round" />
    </svg>
  );
}

const float = (duration: number, y: number, rotate: number, delay = 0) => ({
  animate: {
    y: [-y / 2, y / 2, -y / 2],
    rotate: [-rotate / 2, rotate / 2, -rotate / 2],
  },
  transition: {
    duration,
    repeat: Infinity,
    ease: "easeInOut" as const,
    delay,
  },
});

const ALL_TABS: TabKey[] = NAV.map((n) => n.key);

const STAFF_ROLE_CONFIG: Record<
  string,
  { label: string; eyebrow: string; defaultTab: TabKey; allowedTabs: TabKey[] }
> = {
  admin: {
    label: "Administrator",
    eyebrow: "Control Complet",
    defaultTab: "bookings",
    allowedTabs: ALL_TABS,
  },
  owner: {
    label: "Proprietar",
    eyebrow: "Conducere",
    defaultTab: "bookings",
    allowedTabs: ALL_TABS.filter((k) => k !== "ai_eval"),
  },
  manager: {
    label: "Manager",
    eyebrow: "Conducere",
    defaultTab: "bookings",
    allowedTabs: ALL_TABS.filter((k) => k !== "ai_eval"),
  },
  receptionist: {
    label: "Recepție",
    eyebrow: "Operare Zilnică",
    defaultTab: "bookings",
    allowedTabs: [
      "bookings",
      "tape_chart",
      "hotel_map",
      "housekeeping",
      "smartlocks",
      "breakfast",
      "orders_kds",
      "maintenance",
      "recovery",
      "lost_found",
      "qr_studio",
    ],
  },
  menajera: {
    label: "Housekeeping",
    eyebrow: "Igienizare Camere",
    defaultTab: "housekeeping",
    allowedTabs: ["housekeeping", "hotel_map", "lost_found"],
  },
  manajera: {
    label: "Housekeeping",
    eyebrow: "Igienizare Camere",
    defaultTab: "housekeeping",
    allowedTabs: ["housekeeping", "hotel_map", "lost_found"],
  },
  intretinere: {
    label: "Mentenanță",
    eyebrow: "Tichete și Smart Lock",
    defaultTab: "maintenance",
    allowedTabs: ["maintenance", "hotel_map", "smartlocks", "housekeeping"],
  },
  bucatar: {
    label: "Bucătărie și room service",
    eyebrow: "KDS și mic dejun",
    defaultTab: "orders_kds",
    allowedTabs: ["orders_kds", "breakfast", "menu"],
  },
};

export default function AdminDashboard({ initialTab }: { initialTab?: TabKey }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(!getCachedUser());
  const [accessState, setAccessState] = useState<"ok" | "unauthenticated" | "forbidden">("ok");
  const [userRole, setUserRole] = useState<string>(() =>
    (getCachedUser()?.role || "").toLowerCase().trim(),
  );

  const roleConfig = STAFF_ROLE_CONFIG[userRole] || STAFF_ROLE_CONFIG.admin;
  const visibleNav = NAV.filter((n) => roleConfig.allowedTabs.includes(n.key));

  const queryTab = searchParams.get("tab") as TabKey | null;
  const [tab, setTab] = useState<TabKey>(
    initialTab || (queryTab && NAV.some((n) => n.key === queryTab) ? queryTab : roleConfig.defaultTab)
  );
  // Sync queryTab with state when search params change
  useEffect(() => {
    if (queryTab && visibleNav.some((n) => n.key === queryTab) && queryTab !== tab) {
      setTab(queryTab);
    }
  }, [queryTab, visibleNav, tab]);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [tabFocusFlash, setTabFocusFlash] = useState(false);
  const mainScrollRef = useRef<HTMLElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);
  const aiOverview = useAiOverview(accessState === "ok" && !loading);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCopilotOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const s = await fetchSession(true);
      if (!active) return;
      const roleKey = (s?.role || "").toLowerCase().trim();
      const cfg = STAFF_ROLE_CONFIG[roleKey];
      if (!s) {
        setAccessState("unauthenticated");
        setLoading(false);
        return;
      }
      if (!cfg) {
        setAccessState("forbidden");
        setLoading(false);
        return;
      }
      setAccessState("ok");
      setUserRole(roleKey);
      setTab((prev) =>
        cfg.allowedTabs.includes(prev) ? prev : cfg.defaultTab,
      );
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectTab = (newTab: TabKey) => {
    setTab(newTab);
    setSearchParams({ tab: newTab });
  };

  const handleAiNavigate = (targetTabOrSection: string, query?: string) => {
    const direct = targetTabOrSection as TabKey;
    const resolved = roleConfig.allowedTabs.includes(direct)
      ? direct
      : (resolveTabForAiSection(targetTabOrSection) as TabKey);
    if (!roleConfig.allowedTabs.includes(resolved)) {
      toast("Rolul tău nu are acces la această secțiune.", "info");
      return;
    }
    const isSameTab = resolved === tab;
    setTab(resolved);
    setSearchParams(query ? { tab: resolved, q: query } : { tab: resolved });

    if (isSameTab) {
      window.requestAnimationFrame(() => {
        tabContentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      setTabFocusFlash(true);
      window.setTimeout(() => setTabFocusFlash(false), 1100);
    }
  };

  const activeAiSection = TAB_TO_AI_SECTION[tab];

  const handleLogout = async () => {
    await clearSession();
    toast("Te-ai deloghat cu succes.", "success");
    navigate("/");
  };

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, left: 0 });
  }, [tab]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-[#6b7c99]">
        <div className="animate-pulse text-sm uppercase tracking-[0.2em] text-[#0d2c5c]">
          Se încarcă panoul…
        </div>
      </div>
    );
  }

  if (accessState === "unauthenticated") {
    return <ForbiddenView authenticated={false} returnTo="/admin" />;
  }

  if (accessState === "forbidden") {
    return <ForbiddenView authenticated />;
  }

  const activeTabLabel = NAV.find((n) => n.key === tab)?.label || "această secțiune";

  return (
    
    <div className="admin-shell relative h-screen w-full bg-white pt-[68px] sm:pt-20 overflow-hidden">
      {/* ── FLOATING LUXURY BACKGROUND MOTIFS (HOTEL RADU THEME) ── */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <motion.div
          {...float(14, 20, 10, 0)}
          className="absolute top-[18%] left-[16%] opacity-[0.035] hidden xl:block"
        >
          <SunRing className="h-56 w-56 text-[#0d2c5c]" />
        </motion.div>
        <motion.div
          {...float(16, 24, -12, 1.5)}
          className="absolute top-[55%] right-[4%] opacity-[0.04] hidden lg:block"
        >
          <Shell className="h-48 w-48 text-indigo-500" />
        </motion.div>
        <motion.div
          {...float(18, 16, 8, 2.5)}
          className="absolute bottom-[8%] left-[24%] opacity-[0.035] hidden md:block"
        >
          <SunRing className="h-44 w-44 text-sky-600" />
        </motion.div>
        <motion.div {...float(20, 18, 4, 0.8)} className="absolute top-[10%] right-[12%] opacity-[0.05] hidden md:block">
          <Wave className="h-16 w-64 text-[#0d2c5c]" />
        </motion.div>
        <motion.div {...float(17, 22, 14, 3)} className="absolute top-[38%] left-[48%] opacity-[0.03] hidden lg:block">
          <Anchor className="h-40 w-40 text-[#0d2c5c]" />
        </motion.div>
        <motion.div {...float(22, 14, 20, 1.2)} className="absolute bottom-[14%] right-[22%] opacity-[0.04] hidden md:block">
          <Compass className="h-36 w-36 text-indigo-600" />
        </motion.div>
        <motion.div {...float(19, 16, -4, 4)} className="absolute bottom-[34%] left-[3%] opacity-[0.045] hidden xl:block">
          <Wave className="h-14 w-56 text-sky-600" />
        </motion.div>
      </div>

      <div className="relative z-10 flex h-full w-full overflow-hidden">
        {/* Sidebar — desktop */}
        <aside className="hidden h-full w-64 shrink-0 overflow-y-auto border-r border-[#e1e8f0] bg-white lg:block">
          <SidebarContent
            navItems={visibleNav}
            roleLabel={roleConfig.label}
            roleEyebrow={roleConfig.eyebrow}
            tab={tab}
            setTab={handleSelectTab}
            aiOverview={aiOverview}
            onOpenCopilot={() => setCopilotOpen(true)}
            onLogout={handleLogout}
          />
        </aside>

        {/* Sidebar — mobile drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-[300] lg:hidden">
            <div
              className="absolute inset-0 bg-[#07203f]/40 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="absolute left-0 top-0 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-[#e1e8f0] bg-white">
              <div className="flex h-14 items-center justify-between border-b border-[#eef2f7] px-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0d2c5c]">
                  {roleConfig.label}
                </span>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="text-[#4f6280] hover:text-[#0d2c5c]"
                  aria-label="Închide meniul"
                >
                  <X size={18} />
                </button>
              </div>
              <SidebarContent
                navItems={visibleNav}
                roleLabel={roleConfig.label}
                roleEyebrow={roleConfig.eyebrow}
                tab={tab}
                setTab={(t) => {
                  handleSelectTab(t);
                  setSidebarOpen(false);
                }}
                aiOverview={aiOverview}
                onOpenCopilot={() => {
                  setSidebarOpen(false);
                  setCopilotOpen(true);
                }}
                onLogout={handleLogout}
              />
            </aside>
          </div>
        )}

        {/* Main content — shifted up and left */}
        <main ref={mainScrollRef} className="flex-1 h-full overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5 overflow-x-hidden w-full max-w-full">
          <div className="w-full max-w-[1400px]">
            <button
              onClick={() => setSidebarOpen(true)}
              className="mb-3 inline-flex items-center gap-2 rounded-xl border border-[#e1e8f0] bg-white px-3.5 py-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#0d2c5c] shadow-sm lg:hidden hover:bg-[#f8fafd]"
            >
              <Menu size={15} /> Meniu
            </button>
            <MorningBriefingBanner
              allowedTabs={roleConfig.allowedTabs}
              onNavigateTab={handleSelectTab}
              onOpenCopilot={() => setCopilotOpen(true)}
            />
            <ErrorBoundary mode="section" sectionName={activeTabLabel} resetKey={tab}>
            {activeAiSection && (
              <AiStrip
                key={tab}
                section={activeAiSection}
                currentTab={tab}
                onNavigate={handleAiNavigate}
              />
            )}
            <div
              ref={tabContentRef}
              className={`rounded-2xl transition-shadow duration-300 ${
                tabFocusFlash ? "ring-2 ring-sky-400/70 ring-offset-4 ring-offset-[#f5f8fc]" : ""
              }`}
            >
            {tab === "bookings" && <BookingsTab />}
            {tab === "housekeeping" && <Housekeeping embedded />}
            {tab === "rooms" && <RoomsTab />}
            {tab === "units" && <UnitsTab />}
            {tab === "smartlocks" && <SmartLockTab />}
            {tab === "nomenclature" && <NomenclatureTab />}
            {tab === "pricing" && <PricingTab />}
            {tab === "places" && <AdminPlacesTab />}
            {tab === "menu" && <AdminMenuTab />}
            {tab === "analytics" && (
              <>
                <AiCorrelationsCard onNavigate={handleAiNavigate} />
                <AnalyticsTab />
                <AiQualityStatsCard />
              </>
            )}
            {tab === "ai_thinking" && (
              <AiThinkingTab onNavigate={handleAiNavigate} />
            )}
            {tab === "ai_eval" && <AiEvalTab />}
            {tab === "users" && <UsersTab />}
            {tab === "audit" && <AuditLogsTab />}
            {tab === "lost_found" && <LostFoundTab />}
            {tab === "email_studio" && (
              <EmailStudioTab onNavigateToBroadcast={() => setTab("broadcast")} />
            )}
            {tab === "qr_studio" && <QrStudioTab />}
            {tab === "conversations" && <ConversationsTab />}
            {tab === "tape_chart" && <TapeChartTab />}
            {tab === "hotel_map" && (
              <HotelMapTab
                onNavigateTab={(t) => handleSelectTab(t)}
                canAccessRecovery={roleConfig.allowedTabs.includes("recovery")}
                canAccessMaintenance={roleConfig.allowedTabs.includes("maintenance")}
              />
            )}
            {tab === "breakfast" && <BreakfastTab />}
            {tab === "orders_kds" && <OrdersKdsTab />}
            {tab === "coupons" && <CouponsTab />}
            {tab === "reviews" && <ReviewsTab />}
            {tab === "broadcast" && (
              <BroadcastTab />
            )}
            {tab === "maintenance" && <MaintenanceTab />}
            {tab === "loyalty" && <LoyaltyTab />}
            {tab === "fiscal_settings" && <FiscalSettingsTab />}
            {tab === "accounting" && <AccountingTab />}
            {tab === "env_config" && <EnvConfigTab />}
            {tab === "load_testing" && <PerformanceLabTab />}
            {tab === "system_health" && (
              <div className="space-y-6">
                <SectionHeader
                  eyebrow="Monitorizare"
                  title="Stare sistem și infrastructură"
                />
                <SystemHealthWidget />
              </div>
            )}
            {tab === "recovery" && <RecoveryTab />}
            {tab === "revenue_ai" && <RevenueAiTab />}
            {tab === "channel_manager" && (
              <ChannelManagerTab onNavigateToTapeChart={() => setTab("tape_chart")} />
            )}
            </div>
            </ErrorBoundary>
          </div>
        </main>
      </div>
      <StaffCopilotModal
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        allowedTabs={roleConfig.allowedTabs}
        onNavigateTab={handleSelectTab}
      />
    </div>
  );
}

/* ─────────────── SIDEBAR EXACT ORIGINAL STYLE + ROLE BADGE ─────────────── */
const SIDEBAR_BADGE_STYLE: Readonly<
  Record<AiInsightSeverity, { dot: string; pill: string; activePill: string }>
> = {
  critical: {
    dot: "bg-rose-500",
    pill: "bg-rose-50 text-rose-700 border-rose-200",
    activePill: "bg-rose-500/25 text-rose-100 border-rose-300/40",
  },
  warning: {
    dot: "bg-amber-500",
    pill: "bg-amber-50 text-amber-800 border-amber-200",
    activePill: "bg-amber-400/25 text-amber-100 border-amber-300/40",
  },
  opportunity: {
    dot: "bg-emerald-500",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
    activePill: "bg-emerald-400/25 text-emerald-100 border-emerald-300/40",
  },
  info: {
    dot: "bg-[#0284c7]",
    pill: "bg-sky-50 text-[#0369a1] border-sky-200",
    activePill: "bg-sky-400/25 text-sky-100 border-sky-300/40",
  },
};

function SidebarContent({
  navItems,
  roleLabel,
  roleEyebrow,
  tab,
  setTab,
  aiOverview,
  onOpenCopilot,
  onLogout,
}: {
  navItems: { key: TabKey; label: string; icon: typeof LayoutDashboard }[];
  roleLabel: string;
  roleEyebrow: string;
  tab: TabKey;
  setTab: (t: TabKey) => void;
  aiOverview: Record<string, AiOverviewSection>;
  onOpenCopilot: () => void;
  onLogout: () => void | Promise<void>;
}) {
  return (
    <nav className="flex flex-col gap-1 px-3 pt-2.5 pb-4 sm:px-4 sm:pt-3 sm:pb-4">
      <div className="relative mb-2.5 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/90 shadow-2xs">
        <div className="h-1 w-full bg-gradient-to-r from-[#0d2c5c] via-indigo-500 to-sky-500" />
        <div className="px-3.5 py-2.5">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {roleEyebrow}
          </span>
          <span className="mt-0.5 block truncate !font-['Plus_Jakarta_Sans',sans-serif] text-[13.5px] font-extrabold text-slate-900">
            {roleLabel}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpenCopilot}
        className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-sky-200/85 bg-gradient-to-r from-[#f3f8ff] to-white px-3 py-2 text-left text-[12.5px] font-bold text-[#0f2950] shadow-2xs hover:border-[#0284c7] hover:bg-sky-50/60 transition cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <Sparkles size={14} className="text-[#0284c7] shrink-0" />
          <span className="truncate">Copilot AI Staff</span>
        </span>
        <span className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 shrink-0">
          <Command size={9} />K
        </span>
      </button>
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = tab === item.key;
        const aiSec = TAB_TO_AI_SECTION[item.key];
        const aiBadge = aiSec ? aiOverview[aiSec] : undefined;
        const badgeStyle = aiBadge
          ? (SIDEBAR_BADGE_STYLE[aiBadge.max_severity] ?? SIDEBAR_BADGE_STYLE.info)
          : null;
        return (
          <button
            key={item.key}
            data-admin-tab={item.key}
            onClick={() => setTab(item.key)}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold transition-all duration-150 sm:text-[13.5px] cursor-pointer ${
              active
                ? "bg-[#0d2c5c] text-white shadow-[0_8px_20px_rgba(13,44,92,0.16)]"
                : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
            }`}
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                active
                  ? "bg-white/15 text-sky-300"
                  : "bg-slate-100/90 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600"
              }`}
            >
              <Icon size={15} strokeWidth={1.85} />
            </span>
            <span className="truncate flex-1">{item.label}</span>
            {aiBadge && aiBadge.count > 0 && badgeStyle && (
              <span
                data-ai-badge={aiSec}
                data-severity={aiBadge.max_severity}
                aria-label={`${aiBadge.count} observații AI`}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums ${
                  active ? badgeStyle.activePill : badgeStyle.pill
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${badgeStyle.dot}`}
                  aria-hidden="true"
                />
                <span>{aiBadge.count}</span>
              </span>
            )}
          </button>
        );
      })}
      <div className="mt-3 border-t border-slate-100 pt-3">
        <button
          onClick={() => void onLogout()}
          className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors group-hover:bg-rose-100 group-hover:text-rose-600">
            <LogOut size={15} strokeWidth={1.85} />
          </span>
          Deconectare
        </button>
      </div>
    </nav>
  );
}
