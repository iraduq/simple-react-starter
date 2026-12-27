import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  clearSession,
  fetchSession,
  getCachedUser,
  notifySessionChange,
  onSessionChange,
  type SessionUser,
} from "../lib/auth";
import { apiFetch } from "../lib/api";
import { humanizeError } from "../lib/errorMessages";
import { compressImageToWebp } from "../lib/compressImage";
import { useAdminLiveSync } from "../context/AdminLiveSyncContext";
import { useToast } from "../components/Toast";
import type { LoyaltyAccountData } from "../components/loyalty/LoyaltyCard";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";
import WaveDivider from "../components/WaveDivider";

import type { Booking, TabKey } from "../types/profile";
import ProfileHeroBanner from "../components/profile/ProfileHeroBanner";
import ProfileSidebar from "../components/profile/ProfileSidebar";
import ProfileTabBar from "../components/profile/ProfileTabBar";
import OverviewTab from "../components/profile/OverviewTab";
import PersonalTab from "../components/profile/PersonalTab";
import ReservationsTab from "../components/profile/ReservationsTab";
import SecurityTab from "../components/profile/SecurityTab";
import DangerTab from "../components/profile/DangerTab";
import type { UserBalanceSummary } from "../components/profile/AccountBalanceCard";

const VALID_PROFILE_TABS: readonly TabKey[] = ["overview", "personal", "reservations", "security", "danger"];

export default function Profile() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [user, setUser] = useState<SessionUser>(getCachedUser());
  const [loading, setLoading] = useState(!user);
  const initialTab = (() => {
    const raw = searchParams.get("tab") as TabKey | null;
    return raw && VALID_PROFILE_TABS.includes(raw) ? raw : "overview";
  })();
  const [tab, setTabState] = useState<TabKey>(initialTab);
  const setTab = useCallback(
    (next: TabKey) => {
      setTabState(next);
      setSearchParams(next === "overview" ? {} : { tab: next }, { replace: true });
    },
    [setSearchParams],
  );
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [balanceSummary, setBalanceSummary] = useState<UserBalanceSummary | null>(null);
  const [loyaltyAccount, setLoyaltyAccount] = useState<LoyaltyAccountData | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const { toast } = useToast();

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    setBookingsError(null);
    try {
      const d = await apiFetch<Booking[]>("/bookings/my-bookings");
      setBookings(Array.isArray(d) ? d : []);
    } catch (err: unknown) {
      setBookings([]);
      setBookingsError(humanizeError(err, "booking").message);
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  const loadBalance = useCallback(async () => {
    try {
      const bal = await apiFetch<UserBalanceSummary>("/bookings/my-balance");
      setBalanceSummary(bal);
    } catch {
      // silent fallback
    }
  }, []);

  useEffect(() => {
    void loadBookings();
    void loadBalance();
    apiFetch<LoyaltyAccountData>("/loyalty/my-account")
      .then((d) => setLoyaltyAccount(d))
      .catch(() => {});
  }, [loadBookings, loadBalance]);

  useAdminLiveSync({
    topic: "loyalty",
    onSync: () => {
      apiFetch<LoyaltyAccountData>("/loyalty/my-account")
        .then((d) => setLoyaltyAccount(d))
        .catch(() => {});
    },
  });

  useAdminLiveSync({
    topic: "all",
    onSync: () => {
      apiFetch<Booking[]>("/bookings/my-bookings")
        .then((d) => setBookings(Array.isArray(d) ? d : []))
        .catch(() => {});
      void loadBalance();
    },
  });

  useEffect(() => {
    let active = true;
    (async () => {
      const s = await fetchSession(false);
      if (!active) return;
      if (!s) {
        navigate("/login", { replace: true });
        return;
      }
      setUser(s);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    const unsub = onSessionChange(() => {
      const fresh = getCachedUser();
      if (fresh) setUser(fresh);
    });
    return unsub;
  }, []);

  const handleLogout = async () => {
    await clearSession();
    navigate("/");
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type && !file.type.startsWith("image/")) {
      toast("Selectează un fișier imagine valid (JPG, PNG, WebP).", "error");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setUploadingAvatar(true);
    try {
      const optimizedFile = await compressImageToWebp(file, {
        maxSize: 512,
        quality: 0.84,
      });
      if (optimizedFile.size > 10 * 1024 * 1024) {
        toast("Imaginea depășește limita de 10 MB chiar și după compresie.", "error");
        return;
      }
      const formData = new FormData();
      formData.append("file", optimizedFile);
      const res = await apiFetch<{ avatar_url?: string | null }>("/users/me/avatar", {
        method: "POST",
        body: formData,
      });
      setUser((prev) => (prev ? { ...prev, avatar_url: res.avatar_url ?? null } : prev));
      await fetchSession(true);
      notifySessionChange();
      toast("Fotografia de profil a fost optimizată (WebP) și salvată!", "success");
    } catch (err: unknown) {
      toast(humanizeError(err, "profile").message, "error");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    try {
      await apiFetch<unknown>("/users/me/avatar", { method: "DELETE" });
      setUser((prev) => (prev ? { ...prev, avatar_url: null } : prev));
      await fetchSession(true);
      notifySessionChange();
      toast("Fotografia de profil a fost eliminată.", "success");
    } catch (err: unknown) {
      toast(humanizeError(err, "profile").message, "error");
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#081c3b] flex flex-col items-center justify-center gap-3 text-sky-200 text-[12px] font-bold tracking-[0.22em] uppercase pt-20">
        <span className="h-9 w-9 rounded-full border-2 border-sky-400/30 border-t-sky-300 animate-spin" />
        <span>Se încarcă portalul tău…</span>
      </div>
    );
  }

  const fullName =
    [user.first_name, user.last_name].filter(Boolean).join(" ") ||
    user.email.split("@")[0];
  const firstName = user.first_name?.trim() || fullName.split(" ")[0];
  const activeBookingsCount = bookings.filter(
    (b) =>
      b.status !== "cancelled" &&
      b.status !== "completed" &&
      new Date(b.check_out) >= new Date(),
  ).length;

  return (
    <div className="min-h-screen w-full bg-white text-[#0f2950] font-sans antialiased">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
      />

      {/* Coastal Hero Banner with seamless wave into crisp white */}
      <ProfileHeroBanner
        firstName={firstName}
        vipTier={loyaltyAccount?.tier || "Bronze"}
        points={loyaltyAccount?.points_balance ?? 0}
        multiplier={loyaltyAccount?.multiplier ?? 1}
        activeBookingsCount={activeBookingsCount}
        balanceDue={balanceSummary ? balanceSummary.total_balance_due : null}
      />

      {/* Main Coastal Content Area (overflow-x-clip keeps sticky sidebar working) */}
      <section className="relative bg-white overflow-x-clip pt-4 sm:pt-6 pb-32 lg:pb-40">
        <CoastalLightBackdrop idPrefix="profilePortal" />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] xl:grid-cols-[330px_1fr] gap-7 lg:gap-8 items-start -mt-14 sm:-mt-16">
            <ProfileSidebar
              user={user}
              fullName={fullName}
              loyaltyAccount={loyaltyAccount}
              bookings={bookings}
              balanceDue={balanceSummary ? balanceSummary.total_balance_due : null}
              onOpenPersonalTab={() => setTab("personal")}
              onAvatarClick={() => fileInputRef.current?.click()}
            />

            <div className="flex flex-col gap-6 min-w-0">
              <ProfileTabBar
                currentTab={tab}
                onTabChange={setTab}
                reservationsCount={activeBookingsCount}
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  {tab === "overview" && (
                    <OverviewTab
                      user={user}
                      bookings={bookings}
                      balanceSummary={balanceSummary}
                      onBalanceChange={() => void loadBalance()}
                      goToTab={setTab}
                      onLoyaltyChange={setLoyaltyAccount}
                    />
                  )}
                  {tab === "personal" && (
                    <PersonalTab
                      user={user}
                      setUser={setUser}
                      onAvatarClick={() => fileInputRef.current?.click()}
                      onRemoveAvatar={handleRemoveAvatar}
                      uploadingAvatar={uploadingAvatar}
                    />
                  )}
                  {tab === "reservations" && (
                    <ReservationsTab
                      bookings={bookings}
                      balanceByBooking={balanceSummary?.by_booking}
                      loading={bookingsLoading}
                      error={bookingsError}
                      onRetry={() => {
                        void loadBookings();
                        void loadBalance();
                      }}
                    />
                  )}
                  {tab === "security" && (
                    <SecurityTab user={user} onLogout={handleLogout} />
                  )}
                  {tab === "danger" && <DangerTab onDeleted={handleLogout} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Seamless wave transition into dark coastal Footer */}
        <WaveDivider to="dark" variant="c" goldAccent={false} />
      </section>
    </div>
  );
}
