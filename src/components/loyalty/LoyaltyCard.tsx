import { useState, useEffect, useCallback, useRef } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  Award,
  Sparkles,
  History,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Crown,
  Check,
  TicketPercent,
  Copy,
  RefreshCw,
  Gift,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import { useToast } from "../Toast";
import ProfileSpotlightCard from "../profile/ProfileSpotlightCard";
import LoyaltyRewardsModal, {
  type LoyaltyBookingOption,
  type LoyaltyRewardItem,
} from "./LoyaltyRewardsModal";

export interface LoyaltyCouponItem {
  code: string;
  title: string;
  discount_type: string;
  discount_value: number;
  status: "available" | "used" | "expired";
  valid_until?: string | null;
  created_at?: string | null;
}

export interface LoyaltyRedeemedPerkItem {
  id: number;
  title: string;
  booking_code?: string | null;
  points_spent: number;
  created_at?: string | null;
}

export interface LoyaltyAccountData {
  id: string;
  user_id: string;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum";
  points_balance: number;
  total_points_earned: number;
  total_points_spent: number;
  next_tier: string | null;
  points_to_next_tier: number;
  tier_progress_percent: number;
  tier_perks: string[];
  multiplier: number;
  order_discount_percent?: number;
  stay_discount_percent?: number;
  order_discount_reason?: string | null;
  stay_discount_reason?: string | null;
  coupons?: LoyaltyCouponItem[];
  redeemed_perks?: LoyaltyRedeemedPerkItem[];
}

interface LoyaltyTx {
  id: number;
  points: number;
  type: string;
  description: string;
  booking_id?: number | null;
  created_at: string;
}

interface LoyaltyCardProps {
  bookings?: LoyaltyBookingOption[];
  onAccountChange?: (acc: LoyaltyAccountData | null) => void;
}

const TIER_ICONS = {
  Bronze: Award,
  Silver: ShieldCheck,
  Gold: Crown,
  Platinum: Sparkles,
};

const TIER_TRACK: Array<{
  name: "Bronze" | "Silver" | "Gold" | "Platinum";
  mult: string;
}> = [
  { name: "Bronze", mult: "1.0×" },
  { name: "Silver", mult: "1.15×" },
  { name: "Gold", mult: "1.3×" },
  { name: "Platinum", mult: "1.5×" },
];

export default function LoyaltyCard({
  bookings = [],
  onAccountChange,
}: LoyaltyCardProps) {
  const { toast } = useToast();
  const reduced = useReducedMotion();
  const [account, setAccount] = useState<LoyaltyAccountData | null>(null);
  const [rewards, setRewards] = useState<LoyaltyRewardItem[]>([]);
  const [transactions, setTransactions] = useState<LoyaltyTx[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [rewardsModalOpen, setRewardsModalOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Tactile 3D pointer tilt & holographic coastal sheen
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 190, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 190, damping: 24 });
  const [sheen, setSheen] = useState({ x: 50, y: 50, active: false });

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRy.set((px - 0.5) * 8);
    rawRx.set(-(py - 0.5) * 6.5);
    setSheen({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
  };

  const handleCardLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    setSheen((prev) => ({ ...prev, active: false }));
  };

  const loadLoyaltyData = useCallback(async () => {
    try {
      const [accData, rewardsData, txData] = await Promise.all([
        apiFetch<LoyaltyAccountData>("/loyalty/my-account"),
        apiFetch<LoyaltyRewardItem[]>("/loyalty/rewards").catch(() => []),
        apiFetch<LoyaltyTx[]>("/loyalty/my-transactions").catch(() => []),
      ]);
      setError(false);
      if (accData) {
        setAccount(accData);
        onAccountChange?.(accData);
      }
      if (Array.isArray(rewardsData)) setRewards(rewardsData);
      if (Array.isArray(txData)) setTransactions(txData);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [onAccountChange]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<LoyaltyAccountData>("/loyalty/my-account"),
      apiFetch<LoyaltyRewardItem[]>("/loyalty/rewards").catch(() => []),
      apiFetch<LoyaltyTx[]>("/loyalty/my-transactions").catch(() => []),
    ])
      .then(([accData, rewardsData, txData]) => {
        if (!active) return;
        setError(false);
        if (accData) {
          setAccount(accData);
          onAccountChange?.(accData);
        }
        if (Array.isArray(rewardsData)) setRewards(rewardsData);
        if (Array.isArray(txData)) setTransactions(txData);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onAccountChange]);

  useAdminLiveSync({
    topic: "loyalty",
    onSync: () => {
      void loadLoyaltyData();
    },
  });

  const handleCopyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast(`Codul voucher ${code} a fost copiat!`, "success");
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      toast(`Cod voucher: ${code}`, "info");
    }
  };

  if (loading && !account) {
    return (
      <div className="h-full min-h-[340px] animate-pulse rounded-[30px] border border-[#c7dbf0] bg-white" />
    );
  }

  if (error && !account) {
    return (
      <ProfileSpotlightCard className="h-full">
        <div className="flex h-full items-center justify-between gap-4">
          <div>
            <p className="m-0 text-sm font-bold text-[#081c3b]">
              Hotel Radu Privilège Club
            </p>
            <p className="m-0 mt-0.5 text-xs text-slate-500">
              Nu am putut încărca datele VIP momentan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadLoyaltyData();
            }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0284c7]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reîncearcă</span>
          </button>
        </div>
      </ProfileSpotlightCard>
    );
  }

  const tier = account?.tier || "Bronze";
  const currentTierIndex = Math.max(
    0,
    TIER_TRACK.findIndex((t) => t.name === tier),
  );
  const TierIcon = TIER_ICONS[tier] || Award;
  const coupons = account?.coupons || [];
  const redeemedPerks = account?.redeemed_perks || [];
  const availableCoupons = coupons.filter((c) => c.status === "available");

  return (
    <div className="flex h-full flex-col gap-4">
      <ProfileSpotlightCard className="h-full">
        <div className="flex h-full flex-col justify-between gap-5">
          {/* Top micro-header */}
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                01 //
              </span>
              <span className="text-xs font-bold text-[#0369a1]">
                Program de fidelitate Privilège
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c6ddf4] bg-[#eef6ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#081c3b] tabular-nums">
              <Sparkles className="h-3 w-3 text-[#0284c7]" />
              Total câștigat: {(account?.total_points_earned ?? 0).toLocaleString("ro-RO")} pct
            </span>
          </div>

          {/* Tactile 3D Holographic Coastal Membership Pass */}
          <div style={{ perspective: 1200 }}>
            <motion.div
              ref={cardRef}
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
              style={
                reduced
                  ? undefined
                  : { rotateX, rotateY, transformStyle: "preserve-3d" }
              }
              className="relative overflow-hidden rounded-[24px] border border-sky-300/25 bg-gradient-to-br from-[#05142c] via-[#0b254d] to-[#0369a1] p-6 text-white shadow-[0_26px_54px_-22px_rgba(8,28,59,0.72),inset_0_1px_0_rgba(255,255,255,0.22)] will-change-transform"
            >
              {/* Dynamic pointer-reactive holographic foil sheen */}
              {!reduced && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
                  style={{
                    opacity: sheen.active ? 1 : 0,
                    background: `radial-gradient(320px circle at ${sheen.x}% ${sheen.y}%, rgba(125, 211, 252, 0.26), rgba(56, 189, 248, 0.08) 45%, transparent 70%)`,
                  }}
                />
              )}

              {/* Guilloché engraved coastal wave lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 640 230"
                fill="none"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.2]"
              >
                <path
                  d="M-20 175 C150 95, 330 205, 510 115 C585 80, 625 115, 670 92"
                  stroke="#7dd3fc"
                  strokeWidth="1.2"
                />
                <path
                  d="M-20 192 C160 112, 340 222, 520 132 C595 97, 635 132, 670 110"
                  stroke="#bae6fd"
                  strokeWidth="0.9"
                />
                <path
                  d="M-20 158 C140 78, 320 188, 500 98 C575 63, 615 98, 670 76"
                  stroke="#38bdf8"
                  strokeWidth="0.9"
                  strokeDasharray="5 5"
                />
                <circle
                  cx="560"
                  cy="55"
                  r="88"
                  stroke="#7dd3fc"
                  strokeOpacity="0.4"
                  strokeWidth="0.9"
                />
              </svg>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-14 -right-14 h-52 w-52 rounded-full bg-[#38bdf8]/25 blur-3xl"
              />

              <div className="relative z-20">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {/* Brushed Ice-Silver EMV Club Smart Chip */}
                    <div
                      aria-hidden="true"
                      className="flex h-9 w-11 shrink-0 items-center justify-center rounded-lg border border-sky-200/40 bg-gradient-to-br from-sky-100/30 via-sky-200/15 to-sky-300/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-sm"
                    >
                      <svg width="24" height="18" viewBox="0 0 24 18" fill="none">
                        <rect x="1" y="1" width="22" height="16" rx="3" stroke="#bae6fd" strokeOpacity="0.7" strokeWidth="1" />
                        <line x1="8" y1="1" x2="8" y2="17" stroke="#bae6fd" strokeOpacity="0.55" strokeWidth="0.9" />
                        <line x1="16" y1="1" x2="16" y2="17" stroke="#bae6fd" strokeOpacity="0.55" strokeWidth="0.9" />
                        <line x1="1" y1="9" x2="23" y2="9" stroke="#bae6fd" strokeOpacity="0.55" strokeWidth="0.9" />
                      </svg>
                    </div>

                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-sky-200">
                        <TierIcon className="h-3.5 w-3.5 text-sky-300" />
                        Hotel Radu · Privilège {tier}
                      </span>
                      <span className="block font-mono text-[10.5px] text-sky-200/65">
                        CLUB MEMBER PASS
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-flex rounded-full border border-sky-200/25 bg-white/12 px-3 py-0.5 text-[11px] font-semibold text-sky-100 backdrop-blur-sm tabular-nums">
                      Multiplicator {account?.multiplier || 1.0}×
                    </span>
                    <span
                      className="mt-1.5 block text-[20px] leading-none text-sky-200/85"
                      style={{ fontFamily: "'Caveat', cursive" }}
                    >
                      Eforie Nord
                    </span>
                  </div>
                </div>

                {/* Main Points Readout */}
                <div className="mt-5 flex items-baseline gap-2.5">
                  <span className="text-[40px] font-bold leading-none tracking-[-0.035em] text-white tabular-nums">
                    {(account?.points_balance ?? 0).toLocaleString("ro-RO")}
                  </span>
                  <span className="text-sm font-semibold text-sky-300">
                    puncte disponibile
                  </span>
                </div>

                {/* Progress toward next tier */}
                <div className="mt-5 border-t border-white/14 pt-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-sky-100/85">
                      {account?.next_tier ? (
                        <>
                          Progres către{" "}
                          <strong className="text-white">{account.next_tier}</strong>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-sky-200">
                          <Crown className="h-3.5 w-3.5" />
                          Nivel maxim Platinum atins
                        </span>
                      )}
                    </span>
                    {account?.next_tier && (
                      <span className="font-semibold text-sky-200 tabular-nums">
                        Încă {account.points_to_next_tier} pct
                      </span>
                    )}
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/14 p-[1px]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-[#7dd3fc] to-white shadow-[0_0_12px_rgba(125,211,252,0.75)] transition-all duration-700"
                      style={{
                        width: `${Math.max(6, account?.tier_progress_percent || 0)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Architectural 4-Tier Milestone Stepper */}
          <div className="rounded-2xl border border-[#d9e7f6] bg-[#f5f9ff] px-4 py-3">
            <div className="grid grid-cols-4 gap-2">
              {TIER_TRACK.map((item, idx) => {
                const isCompleted = idx < currentTierIndex;
                const isCurrent = idx === currentTierIndex;
                return (
                  <div
                    key={item.name}
                    className={`relative flex flex-col items-center rounded-xl px-2 py-1.5 text-center transition-colors ${
                      isCurrent
                        ? "border border-[#9ec9f2] bg-white shadow-[0_6px_16px_-8px_rgba(2,132,199,0.35)]"
                        : isCompleted
                          ? "bg-[#e8f3fe]/70"
                          : "opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full text-[9.5px] font-bold ${
                          isCurrent
                            ? "bg-[#0284c7] text-white"
                            : isCompleted
                              ? "bg-[#081c3b] text-white"
                              : "border border-[#bfd6ee] bg-white text-slate-400"
                        }`}
                      >
                        {isCompleted ? <Check className="h-2.5 w-2.5" /> : idx + 1}
                      </span>
                      <span className="text-[11.5px] font-bold text-[#081c3b]">
                        {item.name}
                      </span>
                    </div>
                    <span className="mt-0.5 font-mono text-[10px] font-semibold text-[#0284c7]">
                      {item.mult}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Tier Perks + Uniform h-10 Actions */}
          <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-end">
            <div className="flex flex-wrap items-center gap-1.5">
              {(account?.tier_perks || []).slice(0, 3).map((perk, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#c3daf2] bg-[#eef6ff] px-3 py-1.5 text-[12px] font-semibold text-[#081c3b]"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#0284c7]" />
                  <span>{perk}</span>
                </span>
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {rewards.length > 0 && (
                <button
                  type="button"
                  onClick={() => setRewardsModalOpen(true)}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white shadow-[0_10px_20px_-10px_rgba(8,28,59,0.55)] transition hover:bg-[#0284c7]"
                >
                  <Gift className="h-4 w-4 text-sky-300" />
                  <span>Recompense</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#c7dcf2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7] hover:bg-[#f5f9ff]"
              >
                <History className="h-4 w-4 text-[#0284c7]" />
                <span>{showHistory ? "Ascunde" : "Istoric"}</span>
              </button>
            </div>
          </div>

          {/* Perforated Vouchers / Active Perks Strip */}
          {(coupons.length > 0 || redeemedPerks.length > 0) && (
            <div className="border-t border-dashed border-[#c8dcf2] pt-4">
              <p className="m-0 mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#081c3b]">
                <TicketPercent className="h-3.5 w-3.5 text-[#0284c7]" />
                <span>Vouchere și beneficii active ({availableCoupons.length})</span>
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {coupons.map((cp) => {
                  const isActive = cp.status === "available";
                  return (
                    <div
                      key={cp.code}
                      className={`relative flex items-center justify-between gap-2 rounded-xl border border-dashed px-3.5 py-2.5 ${
                        isActive
                          ? "border-[#96c5f0] bg-[#f4f9ff]"
                          : "border-slate-200 bg-slate-50 opacity-65"
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-xs font-bold text-[#081c3b]">
                          {cp.code}
                        </span>
                        <p className="m-0 truncate text-[11px] text-slate-500">
                          −{cp.discount_value}% ·{" "}
                          {isActive
                            ? cp.valid_until
                              ? `până la ${new Date(cp.valid_until).toLocaleDateString("ro-RO")}`
                              : "activ"
                            : cp.status === "used"
                              ? "utilizat"
                              : "expirat"}
                        </p>
                      </div>
                      {isActive && (
                        <button
                          type="button"
                          onClick={() => void handleCopyCoupon(cp.code)}
                          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#c7dcf2] bg-white px-2.5 text-[11.5px] font-semibold text-[#081c3b] transition hover:border-[#0284c7]"
                        >
                          {copiedCode === cp.code ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3 text-[#0284c7]" />
                          )}
                          <span>{copiedCode === cp.code ? "Copiat" : "Copiază"}</span>
                        </button>
                      )}
                    </div>
                  );
                })}

                {redeemedPerks.slice(0, 2).map((pk) => (
                  <div
                    key={pk.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#d6e6f6] bg-[#f8fbff] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="m-0 truncate text-xs font-semibold text-[#081c3b]">
                        {pk.title}
                      </p>
                      <p className="m-0 text-[11px] text-slate-500">
                        {pk.booking_code ? `Sejur #${pk.booking_code}` : "Activ în cont"}
                      </p>
                    </div>
                    <span className="rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2 py-0.5 text-[10.5px] font-semibold text-[#0f2950]">
                      Activ
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ProfileSpotlightCard>

      {/* Expandable Points History Drawer */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            <ProfileSpotlightCard>
              <div className="mb-3 flex items-center justify-between border-b border-[#e5eef8] pb-3">
                <span className="text-sm font-bold text-[#081c3b]">
                  Registru tranzacții puncte VIP
                </span>
                <span className="rounded-full bg-[#eef6ff] px-2.5 py-0.5 text-xs font-semibold text-[#0369a1] tabular-nums">
                  {transactions.length} înregistrări
                </span>
              </div>

              {transactions.length === 0 ? (
                <p className="m-0 py-4 text-center text-xs text-slate-500">
                  Nicio tranzacție înregistrată încă.
                </p>
              ) : (
                <div className="max-h-56 divide-y divide-[#edf3fa] overflow-y-auto pr-1">
                  {transactions.map((tx) => {
                    const isPositive = tx.points > 0;
                    return (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-3 py-2.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`shrink-0 rounded-lg p-1.5 ${
                              isPositive
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-[#eef6ff] text-[#081c3b]"
                            }`}
                          >
                            {isPositive ? (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            ) : (
                              <ArrowDownRight className="h-3.5 w-3.5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="m-0 truncate font-semibold text-[#081c3b]">
                              {tx.description}
                            </p>
                            <p className="m-0 text-[11px] text-slate-400">
                              {tx.created_at
                                ? new Date(tx.created_at).toLocaleDateString("ro-RO", {
                                    day: "numeric",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : "Recent"}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 text-sm font-bold tabular-nums ${
                            isPositive ? "text-emerald-600" : "text-[#081c3b]"
                          }`}
                        >
                          {isPositive ? `+${tx.points}` : tx.points} pct
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </ProfileSpotlightCard>
          </motion.div>
        )}
      </AnimatePresence>

      <LoyaltyRewardsModal
        isOpen={rewardsModalOpen}
        onClose={() => setRewardsModalOpen(false)}
        userTier={tier}
        userPoints={account?.points_balance || 0}
        rewards={rewards}
        bookings={bookings}
        onRedeemed={() => {
          void loadLoyaltyData();
        }}
      />
    </div>
  );
}
