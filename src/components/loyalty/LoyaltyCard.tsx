import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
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

const TIER_CARD_SKINS: Record<
  string,
  {
    surface: string;
    orb: string;
    badge: string;
    bar: string;
    accentText: string;
  }
> = {
  Bronze: {
    surface: "from-[#081c3b] via-[#0f2950] to-[#133466]",
    orb: "bg-[#38bdf8]/22",
    badge: "bg-white/10 text-sky-100 border-sky-300/30",
    bar: "from-[#0284c7] via-[#38bdf8] to-[#bae6fd]",
    accentText: "text-sky-200",
  },
  Silver: {
    surface: "from-[#081c3b] via-[#102d58] to-[#174075]",
    orb: "bg-sky-300/24",
    badge: "bg-white/12 text-sky-100 border-sky-200/35",
    bar: "from-[#38bdf8] via-[#7dd3fc] to-white",
    accentText: "text-sky-200",
  },
  Gold: {
    surface: "from-[#081c3b] via-[#0f2f5e] to-[#0c4a6e]",
    orb: "bg-[#38bdf8]/26",
    badge: "bg-[#0284c7]/30 text-sky-100 border-sky-300/40",
    bar: "from-[#0284c7] via-[#38bdf8] to-white",
    accentText: "text-sky-200",
  },
  Platinum: {
    surface: "from-[#061530] via-[#0e2d62] to-[#0284c7]",
    orb: "bg-cyan-300/30",
    badge: "bg-sky-400/25 text-white border-sky-200/45",
    bar: "from-sky-300 via-cyan-200 to-white",
    accentText: "text-sky-100",
  },
};

export default function LoyaltyCard({
  bookings = [],
  onAccountChange,
}: LoyaltyCardProps) {
  const { toast } = useToast();
  const [account, setAccount] = useState<LoyaltyAccountData | null>(null);
  const [rewards, setRewards] = useState<LoyaltyRewardItem[]>([]);
  const [transactions, setTransactions] = useState<LoyaltyTx[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [rewardsModalOpen, setRewardsModalOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const loadLoyaltyData = useCallback(async () => {
    try {
      setError(false);
      const [accData, rewardsData, txData] = await Promise.all([
        apiFetch<LoyaltyAccountData>("/loyalty/my-account"),
        apiFetch<LoyaltyRewardItem[]>("/loyalty/rewards").catch(() => []),
        apiFetch<LoyaltyTx[]>("/loyalty/my-transactions").catch(() => []),
      ]);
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
    void loadLoyaltyData();
  }, [loadLoyaltyData]);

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
      <div className="h-56 rounded-[28px] bg-white border border-slate-200/85 animate-pulse" />
    );
  }

  if (error && !account) {
    return (
      <div className="rounded-[26px] bg-white p-6 border border-slate-200/85 shadow-xs flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#0f2950] m-0">
            Hotel Radu Privilège Club
          </p>
          <p className="text-xs text-slate-500 mt-0.5 m-0">
            Nu am putut încărca datele VIP momentan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void loadLoyaltyData();
          }}
          className="px-4 py-2 rounded-xl bg-[#133466] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border-none"
        >
          <RefreshCw size={13} />
          <span>Reîncearcă</span>
        </button>
      </div>
    );
  }

  const tier = account?.tier || "Bronze";
  const TierIcon = TIER_ICONS[tier] || Award;
  const skin = TIER_CARD_SKINS[tier] || TIER_CARD_SKINS.Bronze;
  const coupons = account?.coupons || [];
  const redeemedPerks = account?.redeemed_perks || [];
  const availableCoupons = coupons.filter((c) => c.status === "available");

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-[28px] bg-white border border-[#dce6f2] shadow-[0_20px_50px_-28px_rgba(8,28,59,0.14)]">
        {/* ── SCULPTED DIGITAL METALLIC VIP MEMBERSHIP PASS ── */}
        <div className="p-4 sm:p-5 pb-0">
          <div
            className={`relative overflow-hidden rounded-[22px] bg-gradient-to-br ${skin.surface} p-6 sm:p-7 text-white shadow-[0_22px_50px_-18px_rgba(8,28,59,0.65)]`}
          >
            {/* Ambient diagonal sheen & glow orb */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -right-10 -top-12 h-52 w-52 rounded-full ${skin.orb} blur-3xl`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -bottom-16 h-44 w-44 rounded-full bg-sky-400/15 blur-3xl"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 700 220"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
            >
              <path
                d="M-30,175 C180,95 360,210 560,115 C640,78 690,115 730,98"
                stroke="#ffffff"
                strokeWidth="1.2"
              />
            </svg>

            <div className="relative z-10">
              {/* Pass Top Row */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-sm ${skin.badge}`}
                    >
                      <TierIcon size={12.5} />
                      <span>Privilège · {tier}</span>
                    </span>
                    <span className="inline-flex items-center rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[10.5px] font-bold text-sky-200 tabular-nums">
                      Multiplicator {account?.multiplier || 1.0}x
                    </span>
                  </div>

                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[24px] sm:text-[28px] font-extrabold text-white leading-tight m-0">
                    Hotel Radu Privilège Club
                  </h3>
                  <p className="text-[13px] text-white/75 mt-1.5 max-w-lg leading-relaxed m-0">
                    Acumulezi automat{" "}
                    <strong className="text-white">100 pct / noapte</strong> la
                    sejururi și{" "}
                    <strong className="text-white">1 pct / 10 RON</strong> la
                    comenzi Room Service.
                  </p>
                </div>

                {/* Illuminated Points Balance Tile */}
                <div className="flex items-center gap-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md px-5 py-3.5 shrink-0">
                  <div>
                    <span className="text-[11px] font-medium text-sky-200/85 block">
                      Sold puncte VIP
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold text-white leading-none tracking-tight tabular-nums">
                        {(account?.points_balance ?? 0).toLocaleString("ro-RO")}
                      </span>
                      <span className={`text-xs font-bold ${skin.accentText}`}>
                        pct
                      </span>
                    </div>
                  </div>
                  <div className="pl-4 border-l border-white/15 text-right hidden sm:block">
                    <span className="text-[11px] text-white/65 block font-medium">
                      Total acumulat
                    </span>
                    <span className="text-sm font-bold text-white tabular-nums mt-0.5 block">
                      {(account?.total_points_earned ?? 0).toLocaleString(
                        "ro-RO",
                      )}{" "}
                      pct
                    </span>
                  </div>
                </div>
              </div>

              {/* Illuminated Progress Bar inside Membership Pass */}
              <div className="mt-6 pt-4 border-t border-white/12 space-y-2">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-white/75 font-medium">
                    {account?.next_tier ? (
                      <>
                        Progres către nivelul{" "}
                        <strong className="text-white">
                          {account.next_tier}
                        </strong>
                      </>
                    ) : (
                      <span
                        className={`font-bold inline-flex items-center gap-1.5 ${skin.accentText}`}
                      >
                        <Crown size={14} /> Statut maxim Platinum atins
                      </span>
                    )}
                  </span>
                  {account?.next_tier && (
                    <span
                      className={`font-bold tabular-nums ${skin.accentText}`}
                    >
                      Încă {account.points_to_next_tier} puncte
                    </span>
                  )}
                </div>

                <div className="h-2.5 w-full bg-white/12 rounded-full overflow-hidden p-[2px]">
                  <div
                    className={`h-full bg-gradient-to-r ${skin.bar} rounded-full transition-all duration-700`}
                    style={{
                      width: `${Math.max(5, account?.tier_progress_percent || 0)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── LOWER PURE-WHITE BODY: PERKS, REWARDS, VOUCHERS ── */}
        <div className="p-6 sm:p-7">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#0284c7] mr-1 inline-flex items-center gap-1.5">
                <Sparkles size={13} className="text-[#0284c7]" />
                Privilegii {tier}:
              </span>
              {(account?.tier_perks || []).map((perk, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-medium bg-[#f5f8fc] text-[#081c3b] border border-[#dce6f2]"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#eef6ff] text-[#0284c7]">
                    <Check size={9.5} strokeWidth={3} />
                  </span>
                  <span>{perk}</span>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {rewards.length > 0 && (
                <button
                  type="button"
                  onClick={() => setRewardsModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm transition-all cursor-pointer border-none"
                >
                  <Gift size={13.5} className="text-sky-200" />
                  <span>Recompense VIP</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-sky-50 text-[#0f2950] font-semibold text-xs inline-flex items-center gap-1.5 border border-slate-200 hover:border-sky-300 transition-colors cursor-pointer"
              >
                <History size={14} className="text-[#0284c7]" />
                <span>{showHistory ? "Ascunde istoric" : "Istoric puncte"}</span>
              </button>
            </div>
          </div>

          <p className="mt-4 text-[12.5px] text-slate-500 m-0">
            Poți folosi punctele VIP direct în coș pe pagina{" "}
            <Link
              to="/places"
              className="font-semibold text-[#0284c7] hover:text-[#081c3b] underline decoration-sky-300"
            >
              Locații și Meniu Digital
            </Link>{" "}
            activând opțiunea „Folosește punctele VIP”.
          </p>

          {(coupons.length > 0 || redeemedPerks.length > 0) && (
            <div className="mt-5 pt-5 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0369a1] flex items-center gap-1.5 m-0">
                  <TicketPercent size={14} className="text-[#0284c7]" />
                  <span>Vouchere ({availableCoupons.length} active)</span>
                </p>
                {availableCoupons.length > 0 && (
                  <Link
                    to="/camere"
                    className="text-xs font-bold text-[#0284c7] hover:underline no-underline"
                  >
                    Folosește la o rezervare →
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {coupons.map((cp) => {
                  const isActive = cp.status === "available";
                  return (
                    <div
                      key={cp.code}
                      className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                        isActive
                          ? "bg-sky-50/75 border-dashed border-sky-300"
                          : "bg-slate-50 border-slate-200 opacity-70"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-extrabold text-xs text-[#0f2950]">
                            {cp.code}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              isActive
                                ? "bg-emerald-100 text-emerald-800"
                                : cp.status === "used"
                                  ? "bg-slate-200 text-slate-600"
                                  : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {isActive
                              ? "Activ"
                              : cp.status === "used"
                                ? "Utilizat"
                                : "Expirat"}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-slate-500 truncate mt-1 m-0">
                          Reducere {cp.discount_value}% ·{" "}
                          {cp.valid_until
                            ? `Până la ${new Date(cp.valid_until).toLocaleDateString("ro-RO")}`
                            : "Sejur viitor"}
                        </p>
                      </div>

                      {isActive && (
                        <button
                          type="button"
                          onClick={() => void handleCopyCoupon(cp.code)}
                          className="shrink-0 px-3 py-1.5 rounded-xl bg-white border border-sky-200 hover:border-[#0284c7] text-xs font-bold text-[#0f2950] inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          {copiedCode === cp.code ? (
                            <Check size={13} className="text-emerald-600" />
                          ) : (
                            <Copy size={13} className="text-[#0284c7]" />
                          )}
                          <span>
                            {copiedCode === cp.code ? "Copiat" : "Copiază"}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}

                {redeemedPerks.slice(0, 4).map((pk) => (
                  <div
                    key={pk.id}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0f2950] truncate m-0">
                        {pk.title}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 m-0">
                        {pk.booking_code
                          ? `Asociat sejurului #${pk.booking_code}`
                          : "Activ în cont · Prezintă la recepție"}
                      </p>
                    </div>
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[10.5px] font-bold text-[#0369a1]">
                      Activ
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Points History Card */}
      {showHistory && (
        <div className="rounded-[24px] bg-white border border-slate-200/85 p-5 sm:p-6 shadow-[0_16px_40px_-22px_rgba(19,52,102,0.16)] space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7] border border-sky-100">
                <History size={15} />
              </span>
              <h4 className="text-sm font-bold text-[#0f2950] m-0">
                Istoric puncte VIP
              </h4>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              {transactions.length} înregistrări
            </span>
          </div>

          {transactions.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center m-0">
              Nicio tranzacție înregistrată încă.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {transactions.map((tx) => {
                const isPositive = tx.points > 0;
                return (
                  <div
                    key={tx.id}
                    className="py-2.5 flex items-center justify-between text-xs gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`p-1.5 rounded-lg shrink-0 ${
                          isPositive
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-slate-100 text-[#0f2950]"
                        }`}
                      >
                        {isPositive ? (
                          <ArrowUpRight size={13} />
                        ) : (
                          <ArrowDownRight size={13} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0f2950] truncate m-0">
                          {tx.description}
                        </p>
                        <p className="text-[10.5px] text-slate-400 m-0">
                          {tx.created_at
                            ? new Date(tx.created_at).toLocaleDateString(
                                "ro-RO",
                                {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )
                            : "Recent"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-bold text-sm shrink-0 tabular-nums ${
                        isPositive ? "text-emerald-600" : "text-[#0f2950]"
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
