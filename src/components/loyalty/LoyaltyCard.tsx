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
      <div className="h-44 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
    );
  }

  if (error && !account) {
    return (
      <div className="rounded-2xl bg-white p-6 border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#0d2c5c] m-0">
            Hotel Radu Privilege Club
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
          className="px-4 py-2 rounded-xl bg-[#0d2c5c] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw size={13} />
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
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-6 sm:p-7 shadow-xs border border-slate-200/80">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 pb-6 border-b border-slate-100">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-[#f8f6f1] text-[#9c7624] border border-[#e7dfd0]">
                <TierIcon size={13} className="text-[#c69a3f]" />
                <span>Statut VIP: {tier}</span>
              </span>
              <span className="text-xs text-slate-500 font-medium">
                · Multiplicator {account?.multiplier || 1.0}x
              </span>
            </div>

            <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[28px] sm:text-[32px] font-semibold text-[#0d2c5c] leading-tight m-0">
              Hotel Radu Privilege Club
            </h3>
            <p className="text-[13.5px] text-slate-500 mt-1.5 max-w-xl leading-relaxed m-0">
              Primești automat <strong className="text-[#0d2c5c]">100 pct / noapte</strong> la sejururi și{" "}
              <strong className="text-[#0d2c5c]">1 pct / 10 RON</strong> la comenzi Room Service, înmulțite cu multiplicatorul statutului tău.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-[#f8f6f1] px-5 py-4 rounded-xl border border-[#e7dfd0] shrink-0">
            <div>
              <span className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider block">
                Sold Puncte VIP
              </span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold text-[#0d2c5c] leading-none tracking-tight tabular-nums">
                  {(account?.points_balance ?? 0).toLocaleString("ro-RO")}
                </span>
                <span className="text-xs text-[#9c7624] font-bold">puncte</span>
              </div>
            </div>
            <div className="pl-4 border-l border-[#e7dfd0] text-right hidden sm:block">
              <span className="text-[10.5px] text-slate-500 block font-medium">
                Total acumulat
              </span>
              <span className="text-sm font-bold text-[#0d2c5c] tabular-nums">
                {(account?.total_points_earned ?? 0).toLocaleString("ro-RO")} pct
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="pt-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">
              {account?.next_tier ? (
                <>
                  Progres către nivelul{" "}
                  <strong className="text-[#0d2c5c]">{account.next_tier}</strong>
                </>
              ) : (
                <span className="text-[#9c7624] font-bold inline-flex items-center gap-1">
                  <Crown size={14} className="text-[#c69a3f]" /> Statut maxim Platinum atins
                </span>
              )}
            </span>
            {account?.next_tier && (
              <span className="font-bold text-[#9c7624]">
                Încă {account.points_to_next_tier} puncte
              </span>
            )}
          </div>

          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0d2c5c] via-[#c69a3f] to-[#e2be70] rounded-full transition-all duration-700"
              style={{
                width: `${Math.max(4, account?.tier_progress_percent || 0)}%`,
              }}
            />
          </div>
        </div>

        {/* Perks & History Toggle */}
        <div className="mt-5 pt-5 border-t border-slate-100 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-[#0d2c5c] mr-1 inline-flex items-center gap-1">
              <Sparkles size={13} className="text-[#c69a3f]" /> Privilegii {tier}:
            </span>
            {(account?.tier_perks || []).map((perk, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold bg-slate-50 text-[#0d2c5c] border border-slate-200/80"
              >
                <Check size={12} className="text-[#c69a3f]" />
                <span>{perk}</span>
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-[#0d2c5c] font-semibold text-xs inline-flex items-center gap-1.5 border border-slate-200 transition-colors cursor-pointer shrink-0"
          >
            <History size={14} className="text-slate-400" />
            <span>{showHistory ? "Ascunde istoric" : "Istoric puncte"}</span>
          </button>
        </div>

        <p className="mt-3 text-[12px] text-slate-500 m-0">
          Poți folosi punctele VIP direct în coș pe pagina{" "}
          <Link
            to="/places"
            className="font-bold text-[#0d2c5c] underline decoration-[#c69a3f]"
          >
            Locații & Meniu Digital
          </Link>{" "}
          activând opțiunea „Folosește punctele VIP”.
        </p>

        {(coupons.length > 0 || redeemedPerks.length > 0) && (
          <div className="mt-5 pt-5 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0d2c5c] flex items-center gap-1.5 m-0">
                <TicketPercent size={14} className="text-[#c69a3f]" />
                <span>Vouchere ({availableCoupons.length} active)</span>
              </p>
              {availableCoupons.length > 0 && (
                <Link
                  to="/camere"
                  className="text-xs font-bold text-[#9c7624] hover:underline no-underline"
                >
                  Folosește la o rezervare →
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {coupons.map((cp) => {
                const isActive = cp.status === "available";
                return (
                  <div
                    key={cp.code}
                    className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${
                      isActive
                        ? "bg-[#f8f6f1] border-[#e7dfd0]"
                        : "bg-slate-50 border-slate-200 opacity-70"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-[#0d2c5c]">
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
                          {isActive ? "Activ" : cp.status === "used" ? "Utilizat" : "Expirat"}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-slate-500 truncate mt-0.5 m-0">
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
                        className="shrink-0 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#c69a3f] text-xs font-bold text-[#0d2c5c] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedCode === cp.code ? (
                          <Check size={13} className="text-emerald-600" />
                        ) : (
                          <Copy size={13} className="text-[#c69a3f]" />
                        )}
                        <span>{copiedCode === cp.code ? "Copiat" : "Copiază"}</span>
                      </button>
                    )}
                  </div>
                );
              })}

              {redeemedPerks.slice(0, 4).map((pk) => (
                <div
                  key={pk.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0d2c5c] truncate m-0">
                      {pk.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 m-0">
                      {pk.booking_code
                        ? `Asociat sejurului #${pk.booking_code}`
                        : "Activ în cont · Prezintă la recepție"}
                    </p>
                  </div>
                  <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[10.5px] font-bold text-[#9c7624]">
                    Activ
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showHistory && (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#f8f6f1] text-[#c69a3f]">
                <History size={15} />
              </span>
              <h4 className="text-sm font-bold text-[#0d2c5c] m-0">
                Istoric puncte
              </h4>
            </div>
            <span className="text-xs text-slate-500">
              {transactions.length} înregistrări
            </span>
          </div>

          {transactions.length === 0 ? (
            <p className="text-xs text-slate-500 py-3 text-center m-0">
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
                            ? "bg-[#f8f6f1] text-[#c69a3f]"
                            : "bg-slate-100 text-[#0d2c5c]"
                        }`}
                      >
                        {isPositive ? (
                          <ArrowUpRight size={13} />
                        ) : (
                          <ArrowDownRight size={13} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0d2c5c] truncate m-0">
                          {tx.description}
                        </p>
                        <p className="text-[10.5px] text-slate-400 m-0">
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
                      className={`font-bold text-sm shrink-0 tabular-nums ${
                        isPositive ? "text-[#9c7624]" : "text-[#0d2c5c]"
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
