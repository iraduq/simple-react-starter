import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
import CoastalSideMargins from "../components/delight/CoastalSideMargins";
import WaveDivider from "../components/WaveDivider";

import type { Booking, TabKey } from "../types/profile";
import ProfileHeroBanner from "../components/profile/ProfileHeroBanner";
import ProfileTabBar from "../components/profile/ProfileTabBar";
import OverviewTab from "../components/profile/OverviewTab";
import PersonalTab from "../components/profile/PersonalTab";
import ReservationsTab from "../components/profile/ReservationsTab";
import SecurityTab from "../components/profile/SecurityTab";
import DangerTab from "../components/profile/DangerTab";
import type { UserBalanceSummary } from "../components/profile/AccountBalanceCard";

const VALID_PROFILE_TABS: readonly TabKey[] = [
  "overview",
  "personal",
  "reservations",
  "security",
  "danger",
];

export default function Profile() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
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
    let active = true;
    apiFetch<Booking[]>("/bookings/my-bookings")
      .then((d) => {
        if (!active) return;
        setBookings(Array.isArray(d) ? d : []);
        setBookingsError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setBookings([]);
        setBookingsError(humanizeError(err, "booking").message);
      })
      .finally(() => {
        if (active) setBookingsLoading(false);
      });

    apiFetch<UserBalanceSummary>("/bookings/my-balance")
      .then((bal) => {
        if (active) setBalanceSummary(bal);
      })
      .catch(() => {});

    apiFetch<LoyaltyAccountData>("/loyalty/my-account")
      .then((d) => {
        if (active) setLoyaltyAccount(d);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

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
      toast("Fotografia de profil a fost optimizată și salvată!", "success");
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
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#051329] pt-20 text-xs font-semibold text-sky-200">
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-sky-400/30 border-t-sky-300" />
        <span>Se încarcă profilul tău…</span>
      </div>
    );
  }

  const fullName =
    [user.first_name, user.last_name].filter(Boolean).join(" ") ||
    user.email.split("@")[0];
  const firstName = user.first_name?.trim() || fullName.split(" ")[0];
  const validBookingsCount = bookings.filter((b) => b.status !== "cancelled").length;
  const activeBookingsCount = bookings.filter(
    (b) =>
      b.status !== "cancelled" &&
      b.status !== "completed" &&
      new Date(b.check_out) >= new Date(),
  ).length;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#f7faff] font-sans text-[#081c3b] antialiased">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
      />

      {/* Multi-Layer Interactive Coastal Architectural Hero */}
      <ProfileHeroBanner
        firstName={firstName}
        fullName={fullName}
        email={user.email}
        phone={user.phone}
        memberId={user.email.split("@")[0]}
        avatarUrl={user.avatar_url}
        vipTier={loyaltyAccount?.tier || "Bronze"}
        points={loyaltyAccount?.points_balance ?? 0}
        multiplier={loyaltyAccount?.multiplier ?? 1}
        tierProgressPercent={loyaltyAccount?.tier_progress_percent ?? 28}
        nextTier={loyaltyAccount?.next_tier ?? null}
        staysCount={validBookingsCount}
        activeStaysCount={activeBookingsCount}
        balanceDue={balanceSummary ? balanceSummary.total_balance_due : null}
        onAvatarClick={() => fileInputRef.current?.click()}
        onSelectTab={setTab}
      />

      {/* Main Coastal Canvas with Floating Double-Bezel Command Tab Dock */}
      <section className="relative overflow-x-clip bg-gradient-to-b from-white via-[#f7faff] to-white pt-0 pb-32 lg:pb-40">
        <CoastalLightBackdrop idPrefix="profilePortal" />
        <CoastalSideMargins theme="profile" />

        <div className="relative z-20 mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
          <div className="-mt-8 mb-8 flex justify-center sm:mb-10">
            <ProfileTabBar
              currentTab={tab}
              onTabChange={setTab}
              reservationsCount={activeBookingsCount}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {tab === "overview" && (
                <OverviewTab
                  user={user}
                  bookings={bookings}
                  balanceSummary={balanceSummary}
                  vipTier={loyaltyAccount?.tier || "Bronze"}
                  onBalanceChange={() => void loadBalance()}
                  goToTab={setTab}
                  onLoyaltyChange={setLoyaltyAccount}
                />
              )}

              {tab === "personal" && (
                <div className="mx-auto max-w-[960px]">
                  <PersonalTab
                    user={user}
                    setUser={setUser}
                    onAvatarClick={() => fileInputRef.current?.click()}
                    onRemoveAvatar={handleRemoveAvatar}
                    uploadingAvatar={uploadingAvatar}
                  />
                </div>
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
                <div className="mx-auto max-w-[1060px]">
                  <SecurityTab user={user} onLogout={handleLogout} />
                </div>
              )}

              {tab === "danger" && (
                <div className="mx-auto max-w-[860px]">
                  <DangerTab onDeleted={handleLogout} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <WaveDivider to="dark" variant="c" goldAccent={false} />
      </section>
    </div>
  );
}
