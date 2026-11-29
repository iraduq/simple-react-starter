import React from "react";
import { Award, Crown, ShieldCheck, Sparkles } from "lucide-react";

export interface AdminLoyaltyAccount {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum";
  points_balance: number;
  total_points_earned: number;
  total_points_spent: number;
  active_coupons_count?: number;
  redeemed_perks_count?: number;
  created_at: string | null;
}

export interface AdminBookingDetail {
  id: string;
  booking_code: string;
  room_title: string;
  unit_number?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  guests_adults: number;
  guests_children: number;
  total_price: number;
  status: string;
  payment_status?: string | null;
  rate_plan_code?: string | null;
  special_requests?: string | null;
}

export interface AdminOrderDetail {
  id: string;
  order_code: string;
  booking_code?: string | null;
  location_label: string;
  items: Array<{ id?: string; title: string; price: number; qty: number }>;
  subtotal_amount: number;
  discount_percent: number;
  discount_amount: number;
  discount_reason?: string | null;
  total_amount: number;
  payment_method: string;
  notes?: string | null;
  status: string;
  created_at?: string | null;
}

export interface AdminAccountDetails {
  account: AdminLoyaltyAccount & { multiplier?: number };
  transactions: Array<{
    id: number;
    points: number;
    type: string;
    description: string;
    created_at: string | null;
  }>;
  vouchers: {
    coupons: Array<{
      code: string;
      title: string;
      discount_value: number;
      status: string;
      valid_until?: string | null;
    }>;
    perks: Array<{
      id: number;
      title: string;
      booking_code?: string | null;
      points_spent: number;
      created_at?: string | null;
    }>;
  };
  bookings?: AdminBookingDetail[];
  orders?: AdminOrderDetail[];
}

export function getTierPillStyle(tier: string) {
  switch (tier) {
    case "Platinum":
      return {
        pillCls: "bg-indigo-50 text-indigo-700 border border-indigo-200",
        icon: Sparkles,
      };
    case "Gold":
      return {
        pillCls: "bg-amber-50 text-amber-800 border border-amber-200",
        icon: Crown,
      };
    case "Silver":
      return {
        pillCls: "bg-blue-50 text-[#003580] border border-blue-200",
        icon: ShieldCheck,
      };
    case "Bronze":
    default:
      return {
        pillCls: "bg-orange-50 text-orange-800 border border-orange-200",
        icon: Award,
      };
  }
}

export function TierPill({ tier }: { tier: string }) {
  const cfg = getTierPillStyle(tier);
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider ${cfg.pillCls}`}>
      <Icon size={12} />
      <span>{tier}</span>
    </span>
  );
}
