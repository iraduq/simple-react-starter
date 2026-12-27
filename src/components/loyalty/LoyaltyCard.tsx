import { useState, useEffect, useCallback, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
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

  // Tactile 3D pointer tilt & specular sheen for the metallic coastal pass
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 180, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 180, damping: 24 });
  const [sheen, setSheen] = useState({ x: 50, y: 50, active: false });

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRy.set((px - 0.5) * 6);
    rawRx.set(-(py - 0.5) * 5);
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
      <div className="h-full min-h-[280px] rounded-[28px] border border-[#e2ebf5] bg-white animate-pulse" />
    );
  }

  if (error && !account) {
    return (
      <div className="flex h-full items-center justify-between gap-4 rounded-[28px] border border-[#e2ebf5] bg-white p-6">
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
    );
  }

  const tier = account?.tier || "Bronze";
  const TierIcon = TIER_ICONS[tier] || Award;
  const coupons = account?.coupons || [];
  const redeemedPerks = account?.redeemed_perks || [];
  const availableCoupons = coupons.filter((c) => c.status === "available");

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-[#c7dbf0] bg-white p-5 shadow-[0_18px_42px_-24px_rgba(8,28,59,0.16)] sm:p-6">
        {/* Tactile 3D Coastal Privilège Membership Pass */}
        <div style={{ perspective: 1100 }}>
          <motion.div
            ref={cardRef}
            onMouseMove={handleCardMove}
            onMouseLeave={handleCardLeave}
            style={
              reduced
                ? undefined
                : { rotateX, rotateY, transformStyle: "preserve-3d" }
            }
            className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#0c4a6e] p-6 text-white shadow-[0_22px_48px_-22px_rgba(8,28,59,0.65)] will-change-transform"
          >
            {!reduced && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
                style={{
                  opacity: sheen.active ? 1 : 0,
                  background: `radial-gradient(300px circle at ${sheen.x}% ${sheen.y}%, rgba(56, 189, 248, 0.2), transparent 65%)`,
                }}
              />
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-[#38bdf8]/20 blur-3xl"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 640 200"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
            >
              <path
                d="M-20 155 C160 80, 340 190, 520 100 C590 70, 630 105, 670 85"
                stroke="#7dd3fc"
                strokeWidth="1.2"
              />
            </svg>

            <div className="relative z-20">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300">
                    <TierIcon className="h-3.5 w-3.5" />
                    Hotel Radu · Privilège {tier}
                  </span>
                  <div className="mt-2.5 flex items-baseline gap-2">
                    <span className="text-[36px] font-bold leading-none tracking-[-0.03em] text-white tabular-nums">
                      {(account?.points_balance ?? 0).toLocaleString("ro-RO")}
                    </span>
                    <span className="text-sm font-semibold text-sky-300">
                      puncte
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-100 tabular-nums">
                    Multiplicator {account?.multiplier || 1.0}×
                  </span>
                  <span
                    className="mt-2 block text-[19px] text-sky-200/80"
                    style={{ fontFamily: "'Caveat', cursive" }}
                  >
                    Eforie Nord
                  </span>
                </div>
              </div>

              {/* Progress toward next tier */}
              <div className="mt-6 border-t border-white/12 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-sky-100/80">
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

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/14">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-white transition-all duration-700"
                    style={{
                      width: `${Math.max(5, account?.tier_progress_percent || 0)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Clean perks + uniform h-10 actions */}
        <div className="mt-4 flex flex-col justify-between gap-4 px-1 pt-1 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {(account?.tier_perks || []).slice(0, 3).map((perk, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfd6ee] bg-[#f0f7ff] px-3 py-1.5 text-[12px] font-semibold text-[#081c3b]"
              >
                <Check className="h-3.5 w-3.5 text-[#0284c7]" />
                <span>{perk}</span>
              </span>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {rewards.length > 0 && (
              <button
                type="button"
                onClick={() => setRewardsModalOpen(true)}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0284c7]"
              >
                <Gift className="h-4 w-4 text-sky-300" />
                <span>Recompense</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7]/45 hover:bg-[#f5f8fc]"
            >
              <History className="h-4 w-4 text-[#0284c7]" />
              <span>{showHistory ? "Ascunde" : "Istoric"}</span>
            </button>
          </div>
        </div>

        {/* Active Vouchers / Perks strip if any */}
        {(coupons.length > 0 || redeemedPerks.length > 0) && (
          <div className="mt-4 border-t border-[#eef3f9] px-1 pt-4">
            <p className="m-0 mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#081c3b]">
              <TicketPercent className="h-3.5 w-3.5 text-[#0284c7]" />
              <span>Vouchere active ({availableCoupons.length})</span>
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {coupons.map((cp) => {
                const isActive = cp.status === "available";
                return (
                  <div
                    key={cp.code}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 ${
                      isActive
                        ? "border-[#cce3f9] bg-[#f5f8fc]"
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
                        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#dce6f2] bg-white px-2.5 text-[11.5px] font-semibold text-[#081c3b] transition hover:border-[#0284c7]"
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
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#e2ebf5] bg-[#f8fbff] px-3 py-2.5"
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

      {/* Expandable Points History */}
      {showHistory && (
        <div className="rounded-[24px] border border-[#e2ebf5] bg-white p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between border-b border-[#eef3f9] pb-3">
            <span className="text-sm font-bold text-[#081c3b]">
              Istoric puncte VIP
            </span>
            <span className="text-xs text-slate-400">
              {transactions.length} înregistrări
            </span>
          </div>

          {transactions.length === 0 ? (
            <p className="m-0 py-3 text-center text-xs text-slate-500">
              Nicio tranzacție înregistrată încă.
            </p>
          ) : (
            <div className="max-h-56 divide-y divide-[#eef3f9] overflow-y-auto">
              {transactions.map((tx) => {
                const isPositive = tx.points > 0;
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`rounded-lg p-1.5 shrink-0 ${
                          isPositive
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-slate-100 text-[#081c3b]"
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
        </div>
      )}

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
