import { useMemo, useState } from "react";
import type { SessionUser } from "../../../lib/auth";
import type { Booking, TabKey } from "../../../types/profile";
import LoyaltyCard, { type LoyaltyAccountData } from "../../loyalty/LoyaltyCard";
import UpsellSuggestions from "../../upsell/UpsellSuggestions";
import MaintenanceReportModal from "../../maintenance/MaintenanceReportModal";
import GuestFeedbackModal from "../../reviews/GuestFeedbackModal";
import NextStayCard from "./NextStayCard";
import AccountBalanceCard, { type UserBalanceSummary } from "../AccountBalanceCard";
import ProfileCoastalJourney from "../ProfileCoastalJourney";

interface OverviewTabProps {
  user: NonNullable<SessionUser>;
  bookings: Booking[];
  balanceSummary?: UserBalanceSummary | null;
  vipTier?: string;
  onBalanceChange?: () => void;
  goToTab: (t: TabKey) => void;
  onLoyaltyChange: (acc: LoyaltyAccountData | null) => void;
}

export default function OverviewTab({
  user,
  bookings,
  balanceSummary = null,
  vipTier = "Bronze",
  onBalanceChange,
  goToTab,
  onLoyaltyChange,
}: OverviewTabProps) {
  const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);

  const next = useMemo(() => {
    return (
      bookings
        .filter(
          (b) =>
            b.status !== "cancelled" &&
            b.status !== "completed" &&
            new Date(b.check_out) >= new Date(),
        )
        .sort((a, b) => +new Date(a.check_in) - +new Date(b.check_in))[0] || null
    );
  }, [bookings]);

  const stayDays = useMemo(() => {
    if (!next) return [];
    const out: Date[] = [];
    const cur = new Date(next.check_in);
    const end = new Date(next.check_out);
    while (cur <= end && out.length < 7) {
      out.push(new Date(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return out;
  }, [next]);

  const fullName =
    [user.first_name, user.last_name].filter(Boolean).join(" ") ||
    user.email.split("@")[0];

  const hasDebt = Boolean(balanceSummary && balanceSummary.total_balance_due > 0);

  return (
    <div className="space-y-6">
      {/* Bespoke Hotel Radu nautical journey trail (rare & unique to Overview) */}
      <ProfileCoastalJourney
        vipTier={vipTier}
        hasDebt={hasDebt}
        hasActiveStay={Boolean(next)}
      />

      {/* Full-width 2-column Bento Row: Privilège Pass (6) + Financial Balance (6) */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <LoyaltyCard
            bookings={bookings.map((b) => ({
              id: b.id,
              booking_code: b.booking_code,
              check_in: b.check_in,
              check_out: b.check_out,
              status: b.status,
              room_title: b.room?.title,
            }))}
            onAccountChange={onLoyaltyChange}
          />
        </div>
        <div className="lg:col-span-6">
          <AccountBalanceCard summary={balanceSummary} />
        </div>
      </div>

      {/* Active / Upcoming Stay Showcase */}
      <NextStayCard
        next={next}
        stayDays={stayDays}
        goToTab={setTabSafe(goToTab)}
        onOpenFeedback={() => setFeedbackModalOpen(true)}
        onOpenMaintenance={() => setMaintenanceModalOpen(true)}
      />

      {/* Personalized Stay Enhancements (only renders when offers exist) */}
      {next && (
        <UpsellSuggestions
          key={String(next.id)}
          bookingId={String(next.id)}
          onAdded={() => onBalanceChange?.()}
        />
      )}

      <MaintenanceReportModal
        isOpen={maintenanceModalOpen}
        onClose={() => setMaintenanceModalOpen(false)}
        bookingCode={next?.booking_code}
        unitNumber={next?.unit_number}
        defaultGuestName={fullName}
      />

      <GuestFeedbackModal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        roomId={
          next?.room && "id" in next.room && next.room.id
            ? String(next.room.id)
            : undefined
        }
        roomTitle={next?.room?.title}
        bookingCode={next?.booking_code}
        unitNumber={next?.unit_number}
        defaultGuestName={fullName}
      />
    </div>
  );
}

function setTabSafe(goToTab: (t: TabKey) => void) {
  return goToTab;
}
