import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarX,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  RotateCcw,
} from "lucide-react";
import {
  hasCookieConsent,
  PREF_ROOMS_FILTER_KEY,
} from "../components/CookieConsentBanner";
import { nightsBetween } from "../lib/format";
import RoomReviewsModal from "../components/reviews/RoomReviewsModal";
import GuestFeedbackModal from "../components/reviews/GuestFeedbackModal";
import WaveDivider from "../components/WaveDivider";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";

import type { DisplayRoom } from "../types/roomsPage";
import RoomsHero from "../components/rooms/RoomsHero";
import RoomsFilterTabs, {
  type RoomSortKey,
  type RoomViewMode,
} from "../components/rooms/RoomsFilterTabs";
import RoomListingCard from "../components/rooms/RoomListingCard";
import RoomSkeleton from "../components/rooms/RoomSkeleton";
import { useRoomsData } from "../hooks/useRoomsData";

const PER_PAGE_OPTIONS = [4, 6, 12, 24] as const;

export default function Rooms() {
  const [params] = useSearchParams();
  const checkIn = params.get("check_in") ?? "";
  const checkOut = params.get("check_out") ?? "";
  const adults = Number(params.get("adults") || params.get("guests")) || 2;
  const children = Number(params.get("children")) || 0;

  const listRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState(() =>
    hasCookieConsent("preferences")
      ? localStorage.getItem(PREF_ROOMS_FILTER_KEY) || "Toate"
      : "Toate",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<RoomSortKey>("recommended");
  const [viewMode, setViewMode] = useState<RoomViewMode>("editorial");

  useEffect(() => {
    if (hasCookieConsent("preferences")) {
      try {
        localStorage.setItem(PREF_ROOMS_FILTER_KEY, activeTab);
      } catch {}
    }
  }, [activeTab]);

  const [selectedRoomForReviews, setSelectedRoomForReviews] =
    useState<DisplayRoom | null>(null);
  const [selectedRoomForFeedback, setSelectedRoomForFeedback] =
    useState<DisplayRoom | null>(null);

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
  const [perPage, setPerPage] = useState<number>(6);
  const [perPageOpen, setPerPageOpen] = useState(false);
  const perPageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!perPageOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!perPageRef.current?.contains(e.target as Node)) setPerPageOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPerPageOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [perPageOpen]);

  const nights = searched ? nightsBetween(searched.in, searched.out).length : 0;
  const source = results ?? allRooms;

  const { categories, categoryCounts } = useMemo(() => {
    const counts: Record<string, number> = { Toate: source.length };
    const uniq: string[] = [];
    for (const r of source) {
      const cat = r.category || "Cameră";
      if (!(cat in counts)) uniq.push(cat);
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return { categories: ["Toate", ...uniq], categoryCounts: counts };
  }, [source]);

  const filtered = useMemo(() => {
    let base =
      activeTab === "Toate"
        ? [...source]
        : source.filter((r) => r.category === activeTab);

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      base = base.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          (r.description || "").toLowerCase().includes(q) ||
          r.amenities.some((a) => a.toLowerCase().includes(q)),
      );
    }

    if (sortBy === "price_asc") {
      base.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === "price_desc") {
      base.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sortBy === "guests_desc") {
      base.sort((a, b) => (b.guests || 0) - (a.guests || 0));
    }
    return base;
  }, [source, activeTab, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pagedRooms = filtered.slice((page - 1) * perPage, page * perPage);
  const bookingQuery = searched
    ? `?check_in=${searched.in}&check_out=${searched.out}&adults=${adults}&children=${children}`
    : "";

  useEffect(() => {
    setPage(1);
  }, [activeTab, searched, sortBy, searchQuery]);

  const changePage = (next: number) => {
    setPage(next);
    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetAllFilters = () => {
    setActiveTab("Toate");
    setSearchQuery("");
    setSortBy("recommended");
    if (searched) clearSearch();
  };

  return (
    <div className="relative bg-white text-[#081c3b] overflow-x-clip min-h-screen">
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
        {/* Sunlit coastal decorative elements on crisp white background */}
        <CoastalLightBackdrop idPrefix="roomsPage" />

        <div className="relative z-10 max-w-[1280px] mx-auto">
          <RoomsFilterTabs
            searched={searched}
            nights={nights}
            clearSearch={clearSearch}
            categories={categories}
            categoryCounts={categoryCounts}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            sortBy={sortBy}
            setSortBy={setSortBy}
            viewMode={viewMode}
            setViewMode={setViewMode}
            totalCount={filtered.length}
            loading={loading}
            error={error}
          />

          {error ? (
            <div role="alert" className="rounded-3xl border border-slate-200 bg-white py-14 px-6 text-center max-w-xl mx-auto shadow-xs">
              <ImageOff size={32} className="mx-auto mb-4 text-slate-400" />
              <p className="text-[17px] font-bold text-[#081c3b] m-0">
                Nu am putut încărca camerele
              </p>
              <p className="text-[14px] text-slate-500 mt-1.5 m-0">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0f2950] px-5 py-2.5 text-[12.5px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none"
              >
                Încearcă din nou
              </button>
            </div>
          ) : loading || searching ? (
            <div className="flex flex-col gap-8">
              {Array.from({ length: 2 }).map((_, i) => (
                <RoomSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-sky-200/80 bg-sky-50/50 p-12 md:p-16 text-center max-w-2xl mx-auto">
              <CalendarX
                size={34}
                strokeWidth={1.6}
                className="mx-auto mb-4 text-[#0284c7]"
              />
              <p className="text-[24px] font-extrabold text-[#081c3b] mb-2 m-0">
                Nicio cameră găsită
              </p>
              <p className="text-[14.5px] text-slate-500 m-0">
                {searchQuery
                  ? `Nu am găsit camere care să corespundă căutării „${searchQuery}”.`
                  : "Încearcă alte date sau alt număr de oaspeți din bara de căutare de sus."}
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0f2950] px-5 py-2.5 text-[12.5px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none"
              >
                <RotateCcw size={14} />
                Vezi toate camerele
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-10">
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8 items-stretch"
                    : "flex flex-col gap-8 lg:gap-10"
                }
              >
                {pagedRooms.map((room: DisplayRoom, idx: number) => (
                  <RoomListingCard
                    key={room.id}
                    room={room}
                    index={(page - 1) * perPage + idx}
                    searched={Boolean(searched)}
                    nights={nights}
                    bookingQuery={bookingQuery}
                    viewMode={viewMode}
                    reviewsSummary={reviewsSummary}
                    onOpenReviews={setSelectedRoomForReviews}
                    onOpenFeedback={setSelectedRoomForFeedback}
                  />
                ))}
              </div>

              {filtered.length > 0 && (
                <div className="mt-8 rounded-[22px] border border-slate-200/85 bg-[#f8fbff]/90 p-3.5 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 text-[13px] text-slate-600 shadow-[0_10px_28px_-18px_rgba(8,28,59,0.12)]">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <span>Afișează</span>
                    {/* Custom Coastal Per-Page Dropdown */}
                    <div ref={perPageRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setPerPageOpen((o) => !o)}
                        aria-expanded={perPageOpen}
                        aria-label="Număr de camere pe pagină"
                        className={`inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border bg-white px-3 py-1.5 font-bold text-[#081c3b] shadow-2xs transition-colors cursor-pointer ${
                          perPageOpen
                            ? "border-[#0284c7] ring-2 ring-sky-500/15"
                            : "border-slate-200 hover:border-sky-300"
                        }`}
                      >
                        <span className="tabular-nums">{perPage} / pagină</span>
                        <ChevronDown
                          size={13.5}
                          className={`text-slate-400 transition-transform duration-200 ${
                            perPageOpen ? "rotate-180 text-[#0284c7]" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence>
                        {perPageOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 6, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.97 }}
                            transition={{ duration: 0.14 }}
                            className="absolute left-0 bottom-[calc(100%+8px)] z-40 w-[140px] overflow-hidden rounded-2xl border border-sky-100 bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(8,28,59,0.22)]"
                          >
                            {PER_PAGE_OPTIONS.map((n) => {
                              const active = n === perPage;
                              return (
                                <button
                                  key={n}
                                  type="button"
                                  onClick={() => {
                                    setPerPage(n);
                                    setPage(1);
                                    setPerPageOpen(false);
                                  }}
                                  className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer border-none ${
                                    active
                                      ? "bg-sky-50 text-[#0f2950] font-bold"
                                      : "bg-transparent text-slate-600 hover:bg-slate-50 hover:text-[#081c3b]"
                                  }`}
                                >
                                  <span className="tabular-nums">{n} / pagină</span>
                                  {active && <Check size={13} className="text-[#0284c7]" />}
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <span>
                      din <strong className="text-[#081c3b]">{filtered.length}</strong>{" "}
                      {filtered.length === 1 ? "cameră" : "camere"}
                    </span>
                  </div>

                  {totalPages > 1 && (
                    <div className="grid grid-cols-[1fr_auto_1fr] sm:flex items-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => changePage(Math.max(1, page - 1))}
                        disabled={page <= 1}
                        className="inline-flex items-center justify-center gap-1 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-bold text-[#081c3b] shadow-2xs hover:border-sky-300 hover:bg-sky-50/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition"
                      >
                        <ChevronLeft size={15} /> Anterior
                      </button>
                      <span className="inline-flex items-center justify-center min-w-[56px] min-h-[42px] rounded-xl bg-sky-50 border border-sky-200/80 px-3 font-extrabold text-[#081c3b] tabular-nums">
                        {page} / {totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() => changePage(Math.min(totalPages, page + 1))}
                        disabled={page >= totalPages}
                        className="inline-flex items-center justify-center gap-1 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-bold text-[#081c3b] shadow-2xs hover:border-sky-300 hover:bg-sky-50/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition"
                      >
                        Următor <ChevronRight size={15} />
                      </button>
                    </div>
                  )}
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
