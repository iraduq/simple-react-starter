import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Calendar,
  Camera,
  Check,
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
  onOpenPersonalTab: () => void;
  onAvatarClick?: () => void;
}

const TIER_THEME: Record<
  string,
  { pill: string; dot: string; text: string; bar: string }
> = {
  Bronze: {
    pill: "bg-amber-50 text-amber-800 border-amber-200/80",
    dot: "bg-amber-500",
    text: "text-amber-700",
    bar: "from-[#0284c7] via-[#38bdf8] to-[#133466]",
  },
  Silver: {
    pill: "bg-slate-100 text-slate-700 border-slate-300/80",
    dot: "bg-slate-500",
    text: "text-slate-700",
    bar: "from-[#0284c7] via-[#60a5fa] to-[#334155]",
  },
  Gold: {
    pill: "bg-amber-50 text-amber-800 border-amber-300/80",
    dot: "bg-amber-500",
    text: "text-amber-700",
    bar: "from-[#0284c7] via-[#f59e0b] to-[#133466]",
  },
  Platinum: {
    pill: "bg-sky-50 text-sky-800 border-sky-200/90",
    dot: "bg-sky-500",
    text: "text-[#0284c7]",
    bar: "from-[#0284c7] via-[#38bdf8] to-[#1d4ed8]",
  },
};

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
  const tierTheme = TIER_THEME[vipTier] || TIER_THEME.Bronze;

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
      {/* ── EXECUTIVE DIGITAL GUEST PASSPORT CARD ── */}
      <div className="overflow-hidden rounded-[28px] bg-white border border-slate-200/85 shadow-[0_24px_64px_-26px_rgba(19,52,102,0.22)]">
        {/* Sculpted Coastal Cover Mini-Banner */}
        <div className="relative h-[112px] w-full overflow-hidden bg-[#081c3b]">
          <img
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80"
            alt="Litoral Mamaia – Hotel Radu"
            loading="lazy"
            className="h-full w-full object-cover opacity-75 saturate-110"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#081c3b]/45 via-[#081c3b]/35 to-[#081c3b]/80" />

          {/* Verified status badge */}
          <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0f2950] shadow-xs">
              <ShieldCheck size={12} className="text-[#0284c7]" />
              <span>Cont verificat</span>
            </span>
            <span className="rounded-full bg-[#081c3b]/60 backdrop-blur-md border border-white/20 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-sky-200">
              HR · 3★
            </span>
          </div>
        </div>

        {/* Floating Avatar Medallion + Identity */}
        <div className="px-6 pb-6">
          <div className="flex flex-col items-center text-center -mt-12 relative z-10">
            <div className="relative group">
              <div className="w-24 h-24 sm:w-[104px] sm:h-[104px] rounded-full p-[3.5px] bg-gradient-to-br from-[#38bdf8] via-[#0284c7] to-[#133466] shadow-[0_14px_30px_-10px_rgba(2,132,199,0.55)] ring-4 ring-white">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#0f2950] to-[#133466] overflow-hidden flex items-center justify-center !font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[34px] font-bold text-white">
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
                  className="absolute bottom-0.5 right-0.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#0284c7] hover:bg-[#0369a1] text-white shadow-md transition-transform hover:scale-110 cursor-pointer"
                >
                  <Camera size={13} />
                </button>
              )}
            </div>

            <h2 className="mt-3.5 !font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.025em] text-[24px] font-extrabold text-[#0f2950] leading-tight m-0">
              {fullName}
            </h2>
            <p className="text-[12.5px] text-slate-500 mt-1 truncate max-w-full m-0">
              {user.email}
            </p>

            {/* Chromatic VIP Tier Pill + Location */}
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold tracking-[0.1em] uppercase ${tierTheme.pill}`}
              >
                <Crown size={11.5} />
                <span>Privilège · {vipTier}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50/80 border border-sky-200/70 text-[11px] font-semibold text-[#133466]">
                <MapPin size={11} className="text-[#0284c7]" />
                <span>Mamaia</span>
              </span>
            </div>

            {/* Quick Action Pair */}
            <div className="w-full mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenPersonalTab}
                title="Editează datele personale"
                className="w-11 h-11 rounded-xl bg-sky-50/85 hover:bg-sky-100 border border-sky-200/80 text-[#0284c7] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <SlidersHorizontal size={15.5} />
              </button>
              <Link
                to="/camere"
                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] text-white text-[12.5px] font-bold flex items-center justify-center gap-2 shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] transition-all no-underline"
              >
                <Calendar size={14} className="text-sky-200" />
                <span>Rezervă sejur nou</span>
              </Link>
            </div>
          </div>

          {/* 3-Column Metrics Strip */}
          <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-sky-50/65 border border-sky-100 p-3 text-center">
            <div>
              <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-[#0f2950] leading-none m-0 tabular-nums">
                {validBookings.length}
              </p>
              <p className="text-[10.5px] font-semibold text-slate-500 mt-1 m-0">
                Sejururi
              </p>
            </div>
            <div className="border-x border-sky-200/70">
              <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-[#0284c7] leading-none m-0 tabular-nums">
                {points.toLocaleString("ro-RO")}
              </p>
              <p className="text-[10.5px] font-semibold text-slate-500 mt-1 m-0">
                Puncte
              </p>
            </div>
            <div>
              <p
                className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold leading-none m-0 ${tierTheme.text}`}
              >
                {vipTier}
              </p>
              <p className="text-[10.5px] font-semibold text-slate-500 mt-1 m-0">
                Nivel
              </p>
            </div>
          </div>

          {/* Active Perks */}
          <div className="mt-5 pt-5 border-t border-slate-100">
            <p className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#0369a1] mb-3 m-0">
              <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
              <span>Beneficii incluse</span>
            </p>
            <ul className="space-y-2.5 m-0 p-0 list-none">
              {perks.map((label: string) => (
                <li
                  key={label}
                  className="flex items-start gap-2.5 text-[12.5px] text-slate-600"
                >
                  <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[#0284c7] mt-0.5">
                    <Check size={10.5} strokeWidth={3} />
                  </span>
                  <span className="leading-snug">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Crisp coastal azure bottom accent bar */}
        <div
          aria-hidden="true"
          className={`h-[3.5px] w-full bg-gradient-to-r ${tierTheme.bar}`}
        />
      </div>

      {/* ── BOUTIQUE 24/7 CONCIERGE CARD (DEEP TWILIGHT NAVY) ── */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#0c3d72] p-5 text-white shadow-[0_22px_50px_-20px_rgba(8,28,59,0.55)] border border-[#2a5aa0]/35">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-sky-400/20 blur-2xl"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3.5">
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-sky-200/90 m-0">
              Concierge Dedicat
            </p>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-400/15 text-emerald-300 border border-emerald-400/30 text-[10.5px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              24/7 Activ
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/12 border border-white/20 text-white flex items-center justify-center !font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[16px] font-extrabold shrink-0 backdrop-blur-sm">
              HR
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-bold text-white truncate m-0">
                Recepție Hotel Radu
              </p>
              <p className="text-[11.5px] text-sky-200/80 truncate m-0">
                Asistență imediată pentru sejur
              </p>
            </div>
          </div>

          <Link
            to="/contact"
            className="group mt-4 flex items-center justify-between rounded-xl bg-white/12 hover:bg-white text-white hover:text-[#0f2950] border border-white/15 px-3.5 py-2.5 text-[12px] font-bold transition-all no-underline"
          >
            <span className="inline-flex items-center gap-2">
              <MessageSquare size={14} className="text-sky-300 group-hover:text-[#0284c7]" />
              <span>Contactează recepția</span>
            </span>
            <ArrowUpRight
              size={14}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      </div>
    </aside>
  );
}
