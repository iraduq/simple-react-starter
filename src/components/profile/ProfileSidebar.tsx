import { Camera, CheckCircle2, Crown, MapPin, ShieldCheck } from "lucide-react";
import type { SessionUser } from "../../lib/auth";
import type { LoyaltyAccountData } from "../loyalty/LoyaltyCard";
import { getInitials, type Booking } from "../../types/profile";

interface ProfileSidebarProps {
  user: NonNullable<SessionUser>;
  fullName: string;
  loyaltyAccount: LoyaltyAccountData | null;
  bookings: Booking[];
  balanceDue?: number | null;
  onOpenPersonalTab?: () => void;
  onAvatarClick?: () => void;
}

function fmtRon(amount: number): string {
  return `${amount.toLocaleString("ro-RO", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} RON`;
}

export default function ProfileSidebar({
  user,
  fullName,
  loyaltyAccount,
  bookings,
  balanceDue = null,
  onAvatarClick,
}: ProfileSidebarProps) {
  const validBookings = bookings.filter((b) => b.status !== "cancelled");
  const points = loyaltyAccount?.points_balance ?? 0;
  const vipTier = loyaltyAccount?.tier || "Bronze";
  const resolvedBalance = typeof balanceDue === "number" ? balanceDue : 0;
  const hasDebt = resolvedBalance > 0;

  return (
    <aside className="lg:sticky lg:top-24">
      <div className="overflow-hidden rounded-[28px] border border-[#dce6f2] bg-white shadow-[0_24px_60px_-28px_rgba(8,28,59,0.14)]">
        {/* Crisp coastal accent top line */}
        <div className="h-1 w-full bg-gradient-to-r from-[#081c3b] via-[#0284c7] to-[#38bdf8]" />

        <div className="p-6">
          {/* Top metadata row */}
          <div className="flex items-center justify-between gap-2 text-[11.5px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f2950]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0284c7]" />
              Cont verificat
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <MapPin className="h-3 w-3 text-[#0284c7]" />
              Eforie Nord
            </span>
          </div>

          {/* Centered avatar & identity */}
          <div className="mt-6 flex flex-col items-center text-center">
            <div className="relative">
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-[#081c3b] via-[#133466] to-[#0284c7] p-[2.5px] shadow-[0_14px_30px_-14px_rgba(8,28,59,0.4)]">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#081c3b] text-[26px] font-bold text-white ring-2 ring-white">
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(fullName)
                  )}
                </div>
              </div>
              {onAvatarClick && (
                <button
                  type="button"
                  onClick={onAvatarClick}
                  title="Schimbă fotografia de profil"
                  className="absolute right-0 bottom-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#0284c7] text-white shadow-sm transition hover:bg-[#081c3b]"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <h2 className="m-0 mt-4 text-[21px] font-bold tracking-[-0.02em] text-[#081c3b]">
              {fullName}
            </h2>
            <p className="m-0 mt-1 max-w-full truncate text-[12.5px] text-slate-500">
              {user.email}
            </p>

            <span className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-[11.5px] font-semibold text-[#0f2950]">
              <Crown className="h-3.5 w-3.5 text-[#0284c7]" />
              Privilège · {vipTier}
            </span>
          </div>

          {/* Clean aligned account ledger (no cramped abbreviations) */}
          <div className="mt-6 divide-y divide-slate-100 border-y border-slate-100 text-[13px]">
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-500">Sejururi</span>
              <span className="font-bold text-[#081c3b] tabular-nums">
                {validBookings.length}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-500">Puncte VIP</span>
              <span className="font-bold text-[#0284c7] tabular-nums">
                {points.toLocaleString("ro-RO")} pct
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-500">Sold curent</span>
              <span
                className={`font-bold tabular-nums ${
                  hasDebt ? "text-rose-600" : "text-emerald-700"
                }`}
              >
                {fmtRon(resolvedBalance)}
              </span>
            </div>
          </div>

          {/* Minimalist verified signature footer */}
          <div className="mt-4 flex items-center justify-between text-[11.5px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Sincronizat live
            </span>
            <span
              className="text-[17px] text-[#0284c7]"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              Hotel Radu
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
