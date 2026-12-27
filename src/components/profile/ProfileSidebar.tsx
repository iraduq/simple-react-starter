import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Crown,
  MapPin,
  MessageSquare,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import type { SessionUser } from "../../lib/auth";
import type { LoyaltyAccountData } from "../loyalty/LoyaltyCard";
import { getInitials, type Booking } from "../../types/profile";

interface ProfileSidebarProps {
  user: NonNullable<SessionUser>;
  fullName: string;
  loyaltyAccount: LoyaltyAccountData | null;
  bookings: Booking[];
  balanceDue?: number | null;
  onOpenPersonalTab: () => void;
  onAvatarClick?: () => void;
}

export default function ProfileSidebar({
  user,
  fullName,
  loyaltyAccount,
  bookings,
  balanceDue = null,
  onOpenPersonalTab,
  onAvatarClick,
}: ProfileSidebarProps) {
  const validBookings = bookings.filter((b) => b.status !== "cancelled");
  const points = loyaltyAccount?.points_balance ?? 0;
  const vipTier = loyaltyAccount?.tier || "Bronze";
  const hasDebt = typeof balanceDue === "number" && balanceDue > 0;

  return (
    <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
      <div className="overflow-hidden rounded-[28px] border border-[#dce6f2] bg-white shadow-[0_24px_60px_-28px_rgba(8,28,59,0.16)]">
        {/* Refined coastal gradient hairline */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#081c3b] via-[#0284c7] to-[#38bdf8]" />

        <div className="p-6">
          {/* Top badges */}
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-1 text-[11px] font-semibold text-[#0f2950]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0284c7]" />
              Cont verificat
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
              <MapPin className="h-3 w-3 text-[#0284c7]" />
              Eforie Nord
            </span>
          </div>

          {/* Avatar + Identity */}
          <div className="mt-5 flex flex-col items-center text-center">
            <div className="relative">
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-[#081c3b] via-[#133466] to-[#0284c7] p-[3px] shadow-[0_14px_30px_-14px_rgba(2,132,199,0.5)]">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#081c3b] text-[28px] font-bold text-white ring-2 ring-white">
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

            <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-[11.5px] font-semibold text-[#0f2950]">
              <Crown className="h-3.5 w-3.5 text-[#0284c7]" />
              <span>Privilège · {vipTier}</span>
            </div>
          </div>

          {/* 3-Column Metrics Strip */}
          <div className="mt-6 grid grid-cols-3 divide-x divide-[#dce6f2] rounded-2xl border border-[#dce6f2] bg-[#f5f8fc] py-3 text-center">
            <div className="px-2">
              <p className="m-0 text-[18px] font-extrabold text-[#081c3b] tabular-nums">
                {validBookings.length}
              </p>
              <p className="m-0 mt-0.5 text-[11px] font-medium text-slate-500">
                Sejururi
              </p>
            </div>
            <div className="px-2">
              <p className="m-0 text-[18px] font-extrabold text-[#0284c7] tabular-nums">
                {points.toLocaleString("ro-RO")}
              </p>
              <p className="m-0 mt-0.5 text-[11px] font-medium text-slate-500">
                Puncte
              </p>
            </div>
            <div className="px-2">
              <p
                className={`m-0 text-[15px] font-extrabold tabular-nums leading-tight ${
                  hasDebt ? "text-amber-700" : "text-emerald-700"
                }`}
              >
                {typeof balanceDue === "number"
                  ? `${balanceDue.toLocaleString("ro-RO")} L`
                  : "0 L"}
              </p>
              <p className="m-0 mt-0.5 text-[11px] font-medium text-slate-500">
                Sold
              </p>
            </div>
          </div>

          {/* Clean status & actions */}
          <div className="mt-5 space-y-2">
            <button
              type="button"
              onClick={onOpenPersonalTab}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#dce6f2] bg-white px-4 py-2.5 text-[12.5px] font-semibold text-[#0f2950] transition hover:border-[#0284c7]/40 hover:bg-[#f5f8fc]"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#0284c7]" />
                <span>Editează datele personale</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
            </button>

            <Link
              to="/contact"
              className="flex w-full items-center justify-between rounded-xl border border-[#dce6f2] bg-[#f5f8fc] px-4 py-2.5 text-[12.5px] font-semibold text-[#0f2950] transition hover:border-[#0284c7]/40 hover:bg-[#eef6ff] no-underline"
            >
              <span className="inline-flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#0284c7]" />
                <span>Contactează recepția 24/7</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-[11.5px] text-slate-500">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Sincronizat live
            </span>
            <span
              className="text-[16px] text-[#0284c7]"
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
