import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, ChevronLeft, ChevronRight, MapPin, RotateCcw } from "lucide-react";
import {
  hasCookieConsent,
  PREF_PLACES_FILTER_KEY,
} from "../components/CookieConsentBanner";
import type { MenuCategory, Place } from "../types/places";
import {
  getFullMenu,
  listPlaces,
  menuForPlace,
  placeDescription,
} from "../services/placesService";
import PlacesHero from "../components/places/PlacesHero";
import PlacesFilterBar from "../components/places/PlacesFilterBar";
import PlaceRowItem from "../components/places/PlaceRowItem";
import PlaceSlideOverModal from "../components/places/PlaceSlideOverModal";
import WaveDivider from "../components/WaveDivider";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";
import CoastalSideMargins from "../components/delight/CoastalSideMargins";

export default function Places() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [menu, setMenu] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [open, setOpen] = useState<Place | null>(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(6);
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

  const [category, setCategory] = useState(() => {
    if (hasCookieConsent("preferences")) {
      return localStorage.getItem(PREF_PLACES_FILTER_KEY) || "toate";
    }
    return "toate";
  });

  useEffect(() => {
    if (!hasCookieConsent("preferences")) return;
    try {
      localStorage.setItem(PREF_PLACES_FILTER_KEY, category);
    } catch {}
  }, [category]);

  const reloadPlaces = () => {
    Promise.allSettled([listPlaces(), getFullMenu()]).then(([p, m]) => {
      if (p.status === "fulfilled") {
        const cleanPlaces = (p.value || []).filter(
          (item) => !/sezlong|șezlong/i.test(item.title || ""),
        );
        setPlaces(cleanPlaces);
      }
      if (m.status === "fulfilled") setMenu(m.value);
      setLoading(false);
    });
  };

  useEffect(() => {
    reloadPlaces();
    const onLiveSync = () => reloadPlaces();
    window.addEventListener("live-places-sync", onLiveSync);
    return () => window.removeEventListener("live-places-sync", onLiveSync);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      document.body.dataset.placeModalOpen = "true";
    } else {
      delete document.body.dataset.placeModalOpen;
    }
    window.dispatchEvent(
      new CustomEvent("place-modal-toggle", { detail: Boolean(open) }),
    );
    return () => {
      document.body.style.overflow = "";
      delete document.body.dataset.placeModalOpen;
      window.dispatchEvent(
        new CustomEvent("place-modal-toggle", { detail: false }),
      );
    };
  }, [open]);

  const filtered = useMemo(() => {
    let list = places;
    if (category !== "toate") {
      list = list.filter((p) => p.category?.toLowerCase() === category);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          placeDescription(p).toLowerCase().includes(q) ||
          p.badge?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q),
      );
    }
    return list;
  }, [places, category, searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [category, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pagedPlaces = filtered.slice((page - 1) * perPage, page * perPage);

  const getPlaceItemsCount = (p: Place) =>
    menuForPlace(menu, p).reduce((s, c) => s + (c.items?.length ?? 0), 0);

  return (
    <div className="relative bg-white text-[#081c3b] overflow-x-clip min-h-screen">
      <PlacesHero videoRef={videoRef} />

      <section className="relative bg-white pt-12 sm:pt-16 pb-32 lg:pb-44 z-10 overflow-x-clip">
        {/* Sunlit coastal decorative elements on crisp white background */}
        <CoastalLightBackdrop idPrefix="placesPage" />
        <CoastalSideMargins theme="places" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <PlacesFilterBar
            category={category}
            setCategory={setCategory}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            totalCount={loading ? undefined : filtered.length}
          />

          {loading ? (
            <div className="space-y-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="grid grid-cols-1 lg:grid-cols-12 rounded-tl-[28px] rounded-br-[28px] rounded-tr-[16px] rounded-bl-[16px] border border-slate-200/80 bg-white overflow-hidden animate-pulse"
                >
                  <div className="lg:col-span-5 h-[260px] lg:h-[300px] bg-slate-200/75" />
                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <div className="h-3.5 w-36 rounded-full bg-slate-200" />
                      <div className="h-7 w-2/3 rounded-lg bg-slate-200" />
                      <div className="h-4 w-full rounded bg-slate-100" />
                      <div className="h-4 w-5/6 rounded bg-slate-100" />
                      <div className="flex gap-2 pt-2">
                        <div className="h-7 w-24 rounded-lg bg-slate-100" />
                        <div className="h-7 w-28 rounded-lg bg-slate-100" />
                      </div>
                    </div>
                    <div className="pt-5 border-t border-slate-100 flex items-center justify-between">
                      <div className="h-4 w-44 rounded bg-slate-100" />
                      <div className="h-11 w-40 rounded-xl bg-slate-200" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 sm:py-20 px-6 text-center max-w-xl mx-auto rounded-3xl border border-sky-200/80 bg-sky-50/50">
              <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-white border border-sky-200 text-[#0284c7] flex items-center justify-center shadow-2xs">
                <MapPin size={24} strokeWidth={1.8} />
              </div>
              <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold tracking-[-0.02em] text-[#081c3b] mb-2">
                Nicio locație găsită
              </p>
              <p className="text-[14.5px] text-slate-500 leading-relaxed mb-6">
                Încearcă un alt termen de căutare sau resetează filtrul pentru a
                vedea toate locațiile Hotel Radu.
              </p>
              {(category !== "toate" || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory("toate");
                    setSearchQuery("");
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0f2950] hover:bg-[#0284c7] text-white px-5 py-2.5 text-[12.5px] font-bold tracking-[0.04em] transition-colors cursor-pointer border-none"
                >
                  <RotateCcw size={14} className="text-sky-200" />
                  <span>Resetează filtrele</span>
                </button>
              )}
            </div>
          ) : (
            <div>
              <div className="space-y-6 lg:space-y-7">
                {pagedPlaces.map((p, idx) => (
                  <PlaceRowItem
                    key={p.id}
                    place={p}
                    index={(page - 1) * perPage + idx}
                    itemsCount={getPlaceItemsCount(p)}
                    onOpen={setOpen}
                  />
                ))}
              </div>

              {filtered.length > 0 && (
                <div className="mt-8 sm:mt-10 rounded-2xl border border-[#cde0f3] bg-[#f6faff] px-4 py-3 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[13.5px] text-slate-600 shadow-[0_10px_28px_-18px_rgba(8,28,59,0.12)]">
                  <div className="flex items-center justify-center sm:justify-start gap-2.5 leading-none">
                    <span className="font-medium text-slate-600">Afișează</span>
                    {/* Custom Coastal Per-Page Dropdown */}
                    <div ref={perPageRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setPerPageOpen((o) => !o)}
                        aria-expanded={perPageOpen}
                        aria-label="Număr de locații pe pagină"
                        className={`inline-flex h-9 items-center gap-1.5 rounded-xl border bg-white px-3 text-[13.5px] font-semibold text-[#081c3b] shadow-2xs transition-colors cursor-pointer ${
                          perPageOpen
                            ? "border-[#0284c7] ring-2 ring-sky-500/15"
                            : "border-[#c7dcf2] hover:border-[#0284c7]"
                        }`}
                      >
                        <span className="tabular-nums">{perPage} / pagină</span>
                        <ChevronDown
                          size={14}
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
                            {[6, 12, 24].map((n) => {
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
                                  className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer border-none ${
                                    active
                                      ? "bg-sky-50 text-[#081c3b]"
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
                    <span className="font-medium text-slate-600 tabular-nums">
                      din <strong className="font-bold text-[#081c3b]">{filtered.length}</strong>{" "}
                      {filtered.length === 1 ? "locație" : "locații"}
                    </span>
                  </div>

                  {totalPages > 1 && (
                    <div className="grid grid-cols-[1fr_auto_1fr] sm:flex items-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page <= 1}
                        className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-[#c7dcf2] bg-white px-3.5 text-[13.5px] font-semibold text-[#081c3b] shadow-2xs hover:border-[#0284c7] hover:bg-[#eef6ff] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition"
                      >
                        <ChevronLeft size={14} /> Anterior
                      </button>
                      <span className="inline-flex h-9 items-center justify-center min-w-[58px] rounded-xl bg-[#eef6ff] border border-[#bfd7f0] px-3 text-[13.5px] font-bold text-[#081c3b] tabular-nums">
                        {page} / {totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPage((p) => Math.min(totalPages, p + 1))
                        }
                        disabled={page >= totalPages}
                        className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-[#c7dcf2] bg-white px-3.5 text-[13.5px] font-semibold text-[#081c3b] shadow-2xs hover:border-[#0284c7] hover:bg-[#eef6ff] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition"
                      >
                        Următor <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Fluid wave transition into dark Footer */}
        <WaveDivider to="dark" variant="c" />
      </section>

      <AnimatePresence>
        {open && (
          <PlaceSlideOverModal
            open={open}
            menu={menu}
            onClose={() => setOpen(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
