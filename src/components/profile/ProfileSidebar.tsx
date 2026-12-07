import { Link } from "react-router-dom";
import { MapPin, SlidersHorizontal, Calendar, MessageSquare, Camera, Check } from "lucide-react";
import type { SessionUser } from "../../lib/auth";
import type { LoyaltyAccountData } from "../loyalty/LoyaltyCard";
import { getInitials, type Booking } from "../../types/profile";

interface ProfileSidebarProps {
  user: NonNullable<SessionUser>;
  fullName: string;
  loyaltyAccount: LoyaltyAccountData | null;
  bookings: Booking[];
  onOpenPersonalTab: () => void;
  onAvatarClick?: () => void;
}

export default function ProfileSidebar({
  user,
  fullName,
  loyaltyAccount,
  bookings,
  onOpenPersonalTab,
  onAvatarClick,
}: ProfileSidebarProps) {
  const validBookings = bookings.filter((b) => b.status !== "cancelled");
  const points = loyaltyAccount?.points_balance ?? 0;
  const vipTier = loyaltyAccount?.tier || "Bronze";

  const defaultPerks = [
    "100 Puncte / noapte cazare",
    "1 Punct / 10 RON comenzi",
    "Welcome Drink rece la check-in",
    "Wi-Fi de mare viteză gratuit",
  ];
  const perks = loyaltyAccount?.tier_perks?.length
    ? loyaltyAccount.tier_perks
    : defaultPerks;

  return (
    <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
      {/* User Identity Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
        <div className="flex flex-col items-center text-center">
          <div className="relative group">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-[3px] bg-gradient-to-br from-[#c69a3f] to-[#0d2c5c]/40 shadow-sm">
              <div className="w-full h-full rounded-full bg-[#0d2c5c] overflow-hidden flex items-center justify-center !font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[36px] font-semibold text-white">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={fullName}
                    className="w-full h-full object-cover"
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
                className="absolute bottom-0.5 right-0.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#0d2c5c] text-[#e2be70] shadow-sm transition-transform hover:scale-105 cursor-pointer"
              >
                <Camera size={13} />
              </button>
            )}
          </div>

          <h2 className="mt-4 !font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[28px] font-semibold text-[#0d2c5c] leading-tight m-0">
            {fullName}
          </h2>
          <p className="text-[12.5px] text-slate-500 mt-1 truncate max-w-full m-0">
            {user.email}
          </p>

          <div className="mt-3 flex items-center justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#f8f6f1] text-[#9c7624] border border-[#e7dfd0] text-[11px] font-bold tracking-wider uppercase">
              <span className="text-[#c69a3f]">★</span>
              <span>Privilège · {vipTier}</span>
            </span>
          </div>

          <p className="text-[12px] text-slate-400 mt-2.5 flex items-center justify-center gap-1.5 m-0">
            <MapPin size={12.5} className="text-[#c69a3f]" />
            <span>Mamaia, Constanța</span>
          </p>

          {/* Quick Actions */}
          <div className="w-full mt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenPersonalTab}
              title="Editează datele personale"
              className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-[#0d2c5c] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <SlidersHorizontal size={15} />
            </button>
            <Link
              to="/camere"
              className="flex-1 h-10 rounded-xl bg-[#0d2c5c] hover:bg-[#143c7a] text-white text-[12.5px] font-bold flex items-center justify-center gap-2 transition-colors no-underline"
            >
              <Calendar size={14} className="text-[#e2be70]" />
              <span>Rezervă sejur nou</span>
            </Link>
          </div>
        </div>

        {/* Account Stats */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-3 text-center">
          <div>
            <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-[#0d2c5c] leading-none m-0 tabular-nums">
              {validBookings.length}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 font-medium m-0">
              Sejururi
            </p>
          </div>
          <div className="border-x border-slate-100">
            <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-[#0d2c5c] leading-none m-0 tabular-nums">
              {points.toLocaleString("ro-RO")}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 font-medium m-0">
              Puncte
            </p>
          </div>
          <div>
            <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-[#c69a3f] leading-none m-0">
              {vipTier}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 font-medium m-0">
              Nivel
            </p>
          </div>
        </div>

        {/* Active Perks */}
        <div className="mt-5 pt-5 border-t border-slate-100">
          <p className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-slate-400 mb-3 m-0">
            Beneficii incluse
          </p>
          <ul className="space-y-2 m-0 p-0 list-none">
            {perks.map((label: string) => (
              <li
                key={label}
                className="flex items-start gap-2 text-[12.5px] text-slate-600"
              >
                <Check size={14} className="text-[#c69a3f] shrink-0 mt-0.5" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Concierge Card */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-slate-400 m-0">
            Asistență 24/7
          </p>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10.5px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Activ
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0d2c5c] text-[#e2be70] flex items-center justify-center !font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[17px] font-semibold shrink-0">
            HR
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13.5px] font-bold text-[#0d2c5c] truncate m-0">
              Recepție & Concierge
            </p>
            <p className="text-[11.5px] text-slate-500 truncate m-0">
              Suport dedicat oaspeților
            </p>
          </div>
          <Link
            to="/contact"
            title="Contactează recepția"
            className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-[#0d2c5c] border border-slate-200/90 text-[#0d2c5c] hover:text-white flex items-center justify-center transition-colors shrink-0 no-underline"
          >
            <MessageSquare size={15} />
          </Link>
        </div>
      </div>
    </aside>
  );
}
