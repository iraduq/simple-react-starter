import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { MapPin, ChevronLeft, ChevronRight, RotateCcw, BedDouble, Crown, Sparkles, UtensilsCrossed } from "lucide-react";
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

export default function Places() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [menu, setMenu] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [open, setOpen] = useState<Place | null>(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(6);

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
    <div className="relative bg-white text-[#081c3b] overflow-x-hidden min-h-screen">
      <PlacesHero videoRef={videoRef} />

      <section className="relative bg-white pt-12 sm:pt-16 pb-32 lg:pb-44 z-10 overflow-hidden">
        {/* ── SUBTLE SUNLIT COASTAL ELEMENTS ON CRISP WHITE BACKGROUND ── */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 right-[-6%] w-[520px] h-[520px] rounded-full bg-[#e2be70]/[0.13] blur-[130px] z-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[35%] left-[-10%] w-[560px] h-[520px] rounded-full bg-[#38bdf8]/[0.09] blur-[140px] z-0"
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
            <linearGradient id="placesWaveGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#c69a3f" stopOpacity="0" />
              <stop offset="50%" stopColor="#c69a3f" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="placesWaveSea" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
              <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#c69a3f" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-60,160 C280,60 580,260 920,145 C1180,55 1340,180 1500,115"
            stroke="url(#placesWaveGold)"
            strokeWidth="1.6"
          />
          <path
            d="M-60,210 C300,110 600,310 940,195 C1200,105 1360,230 1500,165"
            stroke="url(#placesWaveSea)"
            strokeWidth="1.1"
          />
          <path
            d="M-60,640 C260,540 540,740 880,625 C1140,535 1320,660 1500,595"
            stroke="url(#placesWaveSea)"
            strokeWidth="1.4"
          />
          <path
            d="M-60,695 C280,595 560,795 900,680 C1160,590 1340,715 1500,650"
            stroke="url(#placesWaveGold)"
            strokeWidth="1.1"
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

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          {/* Sleek Unified Architectural Perks Bar */}
          <div className="relative mb-12 overflow-hidden rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/85 shadow-[0_16px_42px_-24px_rgba(19,52,102,0.18)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#c69a3f]/55 to-transparent"
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-100">
              {[
                {
                  icon: UtensilsCrossed,
                  title: "Meniu actualizat live",
                  sub: "Preparate proaspete zilnic",
                },
                {
                  icon: BedDouble,
                  title: "Livrare în cameră",
                  sub: "Room Service cu tracking",
                },
                {
                  icon: Crown,
                  title: "Reduceri VIP",
                  sub: "Aplicare automată în coș",
                },
                {
                  icon: Sparkles,
                  title: "Plată flexibilă",
                  sub: "Cont cameră, card sau cash",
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
            <div className="py-16 sm:py-20 px-6 text-center max-w-xl mx-auto rounded-3xl border border-slate-200/85 bg-[#f8fafc]">
              <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[#f8f6f1] border border-[#e7dfd0] text-[#9c7624] flex items-center justify-center">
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
                  className="inline-flex items-center gap-2 rounded-xl bg-[#081c3b] hover:bg-[#143c7a] text-white px-5 py-2.5 text-[12.5px] font-bold tracking-[0.04em] uppercase transition cursor-pointer"
                >
                  <RotateCcw size={14} className="text-[#e2be70]" />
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
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-8 mt-10 text-[13px] text-slate-600">
                  <div className="flex items-center gap-2.5">
                    <span>Afișează</span>
                    <select
                      value={perPage}
                      onChange={(e) => {
                        setPerPage(Number(e.target.value));
                        setPage(1);
                      }}
                      className="rounded-xl border border-slate-200 bg-[#f8fafc] px-3 py-1.5 font-bold text-[#081c3b] outline-none focus:border-[#081c3b] cursor-pointer"
                    >
                      {[6, 12, 24].map((n) => (
                        <option key={n} value={n}>
                          {n} / pagină
                        </option>
                      ))}
                    </select>
                    <span className="tabular-nums">
                      din {filtered.length} {filtered.length === 1 ? "locație" : "locații"}
                    </span>
                  </div>

                  {totalPages > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page <= 1}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-bold text-[#081c3b] hover:border-[#081c3b] hover:bg-[#f8fafc] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition"
                      >
                        <ChevronLeft size={15} /> Anterior
                      </button>
                      <span className="px-3 font-bold text-[#081c3b] tabular-nums">
                        {page} / {totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPage((p) => Math.min(totalPages, p + 1))
                        }
                        disabled={page >= totalPages}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-bold text-[#081c3b] hover:border-[#081c3b] hover:bg-[#f8fafc] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition"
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
