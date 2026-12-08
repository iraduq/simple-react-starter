import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ImageOff, CalendarX, ChevronLeft, ChevronRight, KeyRound, ShieldCheck, Sparkles, Waves } from "lucide-react";
import { hasCookieConsent, PREF_ROOMS_FILTER_KEY } from "../components/CookieConsentBanner";
import { nightsBetween } from "../lib/format";
import RoomReviewsModal from "../components/reviews/RoomReviewsModal";
import GuestFeedbackModal from "../components/reviews/GuestFeedbackModal";
import WaveDivider from "../components/WaveDivider";

import type { DisplayRoom } from "../types/roomsPage";
import RoomsHero from "../components/rooms/RoomsHero";
import RoomsFilterTabs, { type RoomSortKey } from "../components/rooms/RoomsFilterTabs";
import RoomListingCard from "../components/rooms/RoomListingCard";
import RoomSkeleton from "../components/rooms/RoomSkeleton";
import { useRoomsData } from "../hooks/useRoomsData";

export default function Rooms() {
  const [params] = useSearchParams();
  const checkIn = params.get("check_in") ?? "";
  const checkOut = params.get("check_out") ?? "";
  const adults = Number(params.get("adults")) || 2;
  const children = Number(params.get("children")) || 0;

  const listRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState(() =>
    hasCookieConsent("preferences")
      ? localStorage.getItem(PREF_ROOMS_FILTER_KEY) || "Toate"
      : "Toate",
  );
  const [sortBy, setSortBy] = useState<RoomSortKey>("recommended");

  useEffect(() => {
    if (hasCookieConsent("preferences")) {
      try {
        localStorage.setItem(PREF_ROOMS_FILTER_KEY, activeTab);
      } catch {}
    }
  }, [activeTab]);

  const [selectedRoomForReviews, setSelectedRoomForReviews] = useState<DisplayRoom | null>(null);
  const [selectedRoomForFeedback, setSelectedRoomForFeedback] = useState<DisplayRoom | null>(null);

  const {
    allRooms,
    results,
    searched,
    loading,
    searching,
    error,
    reviewsSummary,
    loadReviewsSummary,
    clearSearch,
  } = useRoomsData(checkIn, checkOut, adults, children, setActiveTab);

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(6);

  const nights = searched ? nightsBetween(searched.in, searched.out).length : 0;
  const source = results ?? allRooms;
  const categories = useMemo(
    () => ["Toate", ...Array.from(new Set(source.map((r: any) => r.category)))],
    [source],
  );

  const filtered = useMemo(() => {
    const base =
      activeTab === "Toate"
        ? [...source]
        : source.filter((r: any) => r.category === activeTab);

    if (sortBy === "price_asc") {
      base.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === "price_desc") {
      base.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sortBy === "guests_desc") {
      base.sort((a, b) => (b.guests || 0) - (a.guests || 0));
    }
    return base;
  }, [source, activeTab, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pagedRooms = filtered.slice((page - 1) * perPage, page * perPage);
  const bookingQuery = searched
    ? `?check_in=${searched.in}&check_out=${searched.out}&adults=${adults}&children=${children}`
    : "";

  useEffect(() => {
    setPage(1);
  }, [activeTab, searched, sortBy]);

  return (
    <div className="relative bg-white text-[#1a1a1a] overflow-hidden">
      <RoomsHero
        initialCheckIn={checkIn}
        initialCheckOut={checkOut}
        initialAdults={adults}
        initialChildren={children}
      />

      <section
        ref={listRef}
        className="relative scroll-mt-24 pt-12 sm:pt-16 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 bg-white overflow-hidden"
      >
        {/* ── SUBTLE SUNLIT COASTAL ELEMENTS ON CRISP WHITE BACKGROUND ── */}
        {/* Soft sunlit champagne & coastal sky ambient watercolor glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 right-[-6%] w-[520px] h-[520px] rounded-full bg-[#e2be70]/[0.13] blur-[130px] z-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[32%] left-[-10%] w-[560px] h-[520px] rounded-full bg-[#38bdf8]/[0.09] blur-[140px] z-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[18%] right-[-8%] w-[540px] h-[500px] rounded-full bg-[#c69a3f]/[0.11] blur-[140px] z-0"
        />

        {/* Flowing coastal silk wave contours across white canvas */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 1200"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full z-0 opacity-[0.42]"
        >
          <defs>
            <linearGradient id="roomsWaveGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#c69a3f" stopOpacity="0" />
              <stop offset="50%" stopColor="#c69a3f" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="roomsWaveSea" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
              <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#c69a3f" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-60,160 C280,60 580,260 920,145 C1180,55 1340,180 1500,115"
            stroke="url(#roomsWaveGold)"
            strokeWidth="1.6"
          />
          <path
            d="M-60,210 C300,110 600,310 940,195 C1200,105 1360,230 1500,165"
            stroke="url(#roomsWaveSea)"
            strokeWidth="1.1"
          />
          <path
            d="M-60,640 C260,540 540,740 880,625 C1140,535 1320,660 1500,595"
            stroke="url(#roomsWaveSea)"
            strokeWidth="1.4"
          />
          <path
            d="M-60,695 C280,595 560,795 900,680 C1160,590 1340,715 1500,650"
            stroke="url(#roomsWaveGold)"
            strokeWidth="1.1"
          />
          <path
            d="M-60,1020 C310,930 620,1110 960,1005 C1210,925 1360,1040 1500,985"
            stroke="url(#roomsWaveGold)"
            strokeWidth="1.3"
          />
        </svg>

        {/* Subtle warm sand dot-grid accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-[0.22]"
          style={{
            backgroundImage:
              "radial-gradient(#c69a3f 1px, transparent 1px)",
            backgroundSize: "34px 34px",
            maskImage:
              "radial-gradient(ellipse 65% 45% at 88% 12%, black 0%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 65% 45% at 88% 12%, black 0%, transparent 72%)",
          }}
        />

        <div className="relative z-10 max-w-[1280px] mx-auto">
          {/* Sleek Unified Architectural Direct-Booking Perks Bar */}
          <div className="relative mb-12 overflow-hidden rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/85 shadow-[0_16px_42px_-24px_rgba(19,52,102,0.18)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#c69a3f]/55 to-transparent"
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-100">
              {[
                {
                  icon: Waves,
                  title: "La 150 m de plajă",
                  sub: "Acces rapid spre mare",
                },
                {
                  icon: KeyRound,
                  title: "Smart Lock cu PIN",
                  sub: "Check-in fără așteptare",
                },
                {
                  icon: ShieldCheck,
                  title: "Cel mai bun tarif",
                  sub: "Direct, fără comisioane",
                },
                {
                  icon: Sparkles,
                  title: "Puncte VIP incluse",
                  sub: "Beneficii la fiecare sejur",
                },
              ].map(({ icon: Icon, title, sub }) => (
                <div
                  key={title}
                  className="flex items-center gap-3.5 px-5 py-4 transition-colors hover:bg-slate-50/70"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#133466]/[0.07] text-[#133466]">
                    <Icon size={16} strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[13px] font-semibold text-[#132f57] truncate">
                      {title}
                    </span>
                    <span className="block text-[11.5px] text-slate-500 truncate">
                      {sub}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <RoomsFilterTabs
            searched={searched}
            nights={nights}
            clearSearch={clearSearch}
            categories={categories}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            sortBy={sortBy}
            setSortBy={setSortBy}
            totalCount={filtered.length}
            loading={loading}
            error={error}
          />

          {error ? (
            <div className="rounded-3xl border border-slate-200 bg-slate-50/70 py-20 px-6 text-center max-w-xl mx-auto">
              <ImageOff size={32} className="mx-auto mb-4 text-slate-400" />
              <p className="text-[17px] font-bold text-[#081c3b] m-0">
                Nu am putut încărca camerele
              </p>
              <p className="text-[14px] text-slate-500 mt-1.5 m-0">{error}</p>
            </div>
          ) : loading || searching ? (
            <div className="flex flex-col gap-8">
              {Array.from({ length: 2 }).map((_, i) => (
                <RoomSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-[#f8f6f1]/60 p-12 md:p-16 text-center max-w-2xl mx-auto">
              <CalendarX size={34} strokeWidth={1.6} className="mx-auto mb-4 text-[#c69a3f]" />
              <p className="text-[24px] font-extrabold text-[#081c3b] mb-2 m-0">
                Nicio cameră disponibilă
              </p>
              <p className="text-[14.5px] text-slate-500 m-0">
                Încearcă alte date sau alt număr de oaspeți din bara de căutare de sus.
              </p>
              {searched && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="mt-5 inline-flex items-center rounded-xl bg-[#081c3b] px-5 py-2.5 text-[12.5px] font-bold text-white hover:bg-[#143c7a] transition cursor-pointer"
                >
                  Vezi toate camerele
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-10 lg:gap-12">
              <AnimatePresence mode="popLayout" initial={false}>
                {pagedRooms.map((room: DisplayRoom, idx: number) => (
                  <RoomListingCard
                    key={room.id}
                    room={room}
                    index={(page - 1) * perPage + idx}
                    searched={Boolean(searched)}
                    nights={nights}
                    bookingQuery={bookingQuery}
                    reviewsSummary={reviewsSummary}
                    onOpenReviews={setSelectedRoomForReviews}
                    onOpenFeedback={setSelectedRoomForFeedback}
                  />
                ))}
              </AnimatePresence>

              {filtered.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-8 text-[13px] text-slate-500">
                  <div className="flex items-center gap-2">
                    <span>Afișează</span>
                    <select
                      value={perPage}
                      onChange={(e) => {
                        setPerPage(Number(e.target.value));
                        setPage(1);
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-bold text-[#081c3b] outline-none cursor-pointer"
                    >
                      {[4, 6, 12, 24].map((n) => (
                        <option key={n} value={n}>
                          {n} / pagină
                        </option>
                      ))}
                    </select>
                    <span>din {filtered.length} camere</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-bold text-[#081c3b] hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition"
                    >
                      <ChevronLeft size={15} /> Anterior
                    </button>
                    <span className="px-2.5 font-bold text-[#081c3b] tabular-nums">
                      {page} / {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-bold text-[#081c3b] hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition"
                    >
                      Următor <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Fluid wave transition into dark coastal Footer */}
        <WaveDivider to="dark" variant="c" />
      </section>

      {selectedRoomForReviews && (
        <RoomReviewsModal
          isOpen={Boolean(selectedRoomForReviews)}
          onClose={() => setSelectedRoomForReviews(null)}
          roomId={selectedRoomForReviews.id}
          roomTitle={selectedRoomForReviews.title}
          onOpenAddReview={() => {
            setSelectedRoomForFeedback(selectedRoomForReviews);
            setSelectedRoomForReviews(null);
          }}
        />
      )}
      {selectedRoomForFeedback && (
        <GuestFeedbackModal
          isOpen={Boolean(selectedRoomForFeedback)}
          onClose={() => setSelectedRoomForFeedback(null)}
          roomId={String(selectedRoomForFeedback.id)}
          roomTitle={selectedRoomForFeedback.title}
          onSubmitted={() => {
            void loadReviewsSummary();
          }}
        />
      )}
    </div>
  );
}
