import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import LoyaltyCard from "../components/loyalty/LoyaltyCard";
import UpsellSuggestions from "../components/upsell/UpsellSuggestions";
import MaintenanceReportModal from "../components/maintenance/MaintenanceReportModal";
import GuestFeedbackModal from "../components/reviews/GuestFeedbackModal";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";
import CoastalSideMargins from "../components/delight/CoastalSideMargins";
import WaveDivider from "../components/WaveDivider";

import type { Booking } from "../types/profile";
import ProfileHeroBanner from "../components/profile/ProfileHeroBanner";
import AccountBalanceCard, {
  type UserBalanceSummary,
} from "../components/profile/AccountBalanceCard";
import NextStayCard from "../components/profile/OverviewTab/NextStayCard";
import ReservationsTab from "../components/profile/ReservationsTab";
import PersonalTab from "../components/profile/PersonalTab";
import SecurityTab from "../components/profile/SecurityTab";
import DangerTab from "../components/profile/DangerTab";

export default function Profile() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<SessionUser>(getCachedUser());
  const [loading, setLoading] = useState(!user);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [balanceSummary, setBalanceSummary] = useState<UserBalanceSummary | null>(null);
  const [loyaltyAccount, setLoyaltyAccount] = useState<LoyaltyAccountData | null>(null);

  const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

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

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const nextStay = useMemo(() => {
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
    if (!nextStay) return [];
    const out: Date[] = [];
    const cur = new Date(nextStay.check_in);
    const end = new Date(nextStay.check_out);
    while (cur <= end && out.length < 7) {
      out.push(new Date(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return out;
  }, [nextStay]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#081c3b] pt-20 text-xs font-semibold text-sky-200">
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

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white font-sans text-[#081c3b] antialiased">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
      />

      {/* ═══ HERO: Centered Editorial Coastal Banner (exact match with Home / Rooms / Contact) ═══ */}
      <ProfileHeroBanner
        firstName={firstName}
        fullName={fullName}
        email={user.email}
        avatarUrl={user.avatar_url}
        vipTier={loyaltyAccount?.tier || "Bronze"}
        points={loyaltyAccount?.points_balance ?? 0}
        multiplier={loyaltyAccount?.multiplier ?? 1}
        staysCount={validBookingsCount}
        balanceDue={balanceSummary ? balanceSummary.total_balance_due : null}
        onAvatarClick={() => fileInputRef.current?.click()}
        onJumpTo={scrollToSection}
      />

      {/* ═══ BAND 1 (WHITE): Privilège Club, Balance & Active Stay ═══ */}
      <section
        id="club"
        className="relative scroll-mt-24 overflow-x-clip bg-white pt-14 pb-28 sm:pt-20 sm:pb-36"
      >
        <CoastalLightBackdrop idPrefix="profileBandClub" />
        <CoastalSideMargins theme="profile" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
          <div className="mx-auto mb-10 max-w-[680px] text-center sm:mb-12">
            <div className="mb-3 inline-flex items-center gap-2.5">
              <span className="h-[1.5px] w-6 bg-[#0284c7]" />
              <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#0284c7]">
                Sejur și club privat
              </span>
              <span className="h-[1.5px] w-6 bg-[#0284c7]" />
            </div>
            <h2 className="m-0 text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#081c3b]">
              Privilegiile și soldul contului tău
            </h2>
            <p className="m-0 mt-2.5 text-[15px] leading-relaxed text-slate-600">
              Urmărește punctele acumulate, eventualele restanțe și detaliile
              următorului sejur la Eforie Nord.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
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
                onAccountChange={setLoyaltyAccount}
              />
            </div>

            <div className="lg:col-span-6">
              <AccountBalanceCard summary={balanceSummary} />
            </div>
          </div>

          <div className="mt-6 lg:mt-8">
            <NextStayCard
              next={nextStay}
              stayDays={stayDays}
              goToTab={() => scrollToSection("rezervari")}
              onOpenFeedback={() => setFeedbackModalOpen(true)}
              onOpenMaintenance={() => setMaintenanceModalOpen(true)}
            />
          </div>

          {nextStay && (
            <div className="mt-6 lg:mt-8">
              <UpsellSuggestions
                key={String(nextStay.id)}
                bookingId={String(nextStay.id)}
                onAdded={() => void loadBalance()}
              />
            </div>
          )}
        </div>

        <WaveDivider to="dark" variant="b" goldAccent={false} />
      </section>

      {/* ═══ BAND 2 (DEEP COASTAL NAVY): Stay History & Invoices (like AboutSection!) ═══ */}
      <section
        id="rezervari"
        className="relative scroll-mt-24 overflow-x-clip bg-[#081c3b] pt-16 pb-28 text-white sm:pt-24 sm:pb-36"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-24 left-[8%] h-[420px] w-[420px] rounded-full bg-[#0284c7]/20 blur-[130px]" />
          <div className="absolute -bottom-24 right-[6%] h-[380px] w-[380px] rounded-full bg-[#38bdf8]/16 blur-[125px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
          <div className="mx-auto mb-10 max-w-[680px] text-center sm:mb-12">
            <div className="mb-3 inline-flex items-center gap-2.5">
              <span className="h-[1.5px] w-6 bg-sky-300" />
              <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-sky-300">
                Jurnalul vacanțelor
              </span>
              <span className="h-[1.5px] w-6 bg-sky-300" />
            </div>
            <h2 className="m-0 text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-white">
              Istoricul rezervărilor și facturile PDF
            </h2>
            <p className="m-0 mt-2.5 text-[15px] leading-relaxed text-sky-100/80">
              Toate sejururile tale active, viitoare și trecute, cu statusul de
              plată actualizat în timp real.
            </p>
          </div>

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
        </div>

        <WaveDivider to="white" variant="c" goldAccent={false} />
      </section>

      {/* ═══ BAND 3 (WHITE): Personal Data & Account Security (exact Contact.tsx 5+7 split!) ═══ */}
      <section className="relative overflow-x-clip bg-white pt-16 pb-32 sm:pt-24 sm:pb-40">
        <CoastalLightBackdrop idPrefix="profileBandAccount" flip />

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
          <div className="mx-auto mb-10 max-w-[680px] text-center sm:mb-12">
            <div className="mb-3 inline-flex items-center gap-2.5">
              <span className="h-[1.5px] w-6 bg-[#0284c7]" />
              <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#0284c7]">
                Date și protecție
              </span>
              <span className="h-[1.5px] w-6 bg-[#0284c7]" />
            </div>
            <h2 className="m-0 text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#081c3b]">
              Setările personale și securitatea contului
            </h2>
            <p className="m-0 mt-2.5 text-[15px] leading-relaxed text-slate-600">
              Actualizează datele de contact, activează autentificarea în doi pași
              și gestionează dispozitivele conectate.
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-10">
            <div id="date" className="scroll-mt-24 lg:col-span-5">
              <PersonalTab
                user={user}
                setUser={setUser}
                onAvatarClick={() => fileInputRef.current?.click()}
                onRemoveAvatar={handleRemoveAvatar}
                uploadingAvatar={uploadingAvatar}
              />
            </div>

            <div id="securitate" className="scroll-mt-24 lg:col-span-7">
              <SecurityTab user={user} onLogout={handleLogout} />
            </div>
          </div>

          <div className="mt-10">
            <DangerTab onDeleted={handleLogout} />
          </div>
        </div>

        <WaveDivider to="dark" variant="a" goldAccent={false} />
      </section>

      <MaintenanceReportModal
        isOpen={maintenanceModalOpen}
        onClose={() => setMaintenanceModalOpen(false)}
        bookingCode={nextStay?.booking_code}
        unitNumber={nextStay?.unit_number}
        defaultGuestName={fullName}
      />

      <GuestFeedbackModal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        roomId={
          nextStay?.room && "id" in nextStay.room && nextStay.room.id
            ? String(nextStay.room.id)
            : undefined
        }
        roomTitle={nextStay?.room?.title}
        bookingCode={nextStay?.booking_code}
        unitNumber={nextStay?.unit_number}
        defaultGuestName={fullName}
      />
    </div>
  );
}
