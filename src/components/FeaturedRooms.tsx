import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Maximize2, Star, Users, Sparkles } from "lucide-react";
import { apiFetch } from "../lib/api";
import { mapRoom, type ApiRoom, type DisplayRoom } from "../types/roomsPage";
import WaveDivider from "./WaveDivider";
import CoastalLightBackdrop from "./CoastalLightBackdrop";
import HandDrawnNote from "./delight/HandDrawnNote";

const FALLBACK_ROOMS: DisplayRoom[] = [
  {
    id: "deluxe",
    category: "Deluxe",
    title: "Cameră Deluxe Vedere la Mare",
    price: 340,
    total: null,
    guests: 2,
    size: "32 m²",
    badge: "Cel mai ales",
    description:
      "Balcon privat orientat spre răsărit, pat king-size și finisaje calde contemporane.",
    amenities: ["Vedere la mare", "Balcon privat", "Wi-Fi", "Smart Lock"],
    images: [
      "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop",
    ],
  },
  {
    id: "suita",
    category: "Suită",
    title: "Suită Panoramică Mamaia",
    price: 590,
    total: null,
    guests: 4,
    size: "52 m²",
    badge: "Premium",
    description:
      "Zonă de living separată, terasă generoasă cu vedere panoramică și espressor inclus.",
    amenities: ["Terasă panoramică", "Living separat", "Espressor", "Smart Lock"],
    images: [
      "https://images.pexels.com/photos/1743229/pexels-photo-1743229.jpeg?auto=compress&cs=tinysrgb&w=1000&h=750&fit=crop",
    ],
  },
  {
    id: "standard",
    category: "Standard",
    title: "Cameră Dublă Confort",
    price: 220,
    total: null,
    guests: 2,
    size: "26 m²",
    badge: undefined,
    description:
      "Lumină naturală din plin, lenjerie din bumbac egiptean și acces rapid spre plajă.",
    amenities: ["Wi-Fi", "Aer condiționat", "Baie privată"],
    images: [
      "https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=1000&h=750&fit=crop",
    ],
  },
];

function formatPriceRon(price: number): string {
  const rounded = Math.round(Number(price) || 0);
  if (rounded <= 0) return "La cerere";
  return `${rounded.toLocaleString("ro-RO")} lei`;
}

export default function FeaturedRooms() {
  const [rooms, setRooms] = useState<DisplayRoom[]>([]);
  const [reviews, setReviews] = useState<
    Record<string, { average: number; count: number }>
  >({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Toate");

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiFetch<unknown>("/rooms"),
      apiFetch<Record<string, { average: number; count: number }>>(
        "/reviews/summary",
      ),
    ]).then(([roomsRes, revRes]) => {
      if (!active) return;
      if (roomsRes.status === "fulfilled") {
        const raw = roomsRes.value;
        const arr = Array.isArray(raw)
          ? (raw as ApiRoom[])
          : ((raw as { items?: ApiRoom[] })?.items ?? []);
        const activeRooms = arr
          .filter((r) => r.is_active !== false)
          .map(mapRoom);
        setRooms(activeRooms.length > 0 ? activeRooms : FALLBACK_ROOMS);
      } else {
        setRooms(FALLBACK_ROOMS);
      }
      if (
        revRes.status === "fulfilled" &&
        revRes.value &&
        typeof revRes.value === "object"
      ) {
        setReviews(revRes.value);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const uniq = Array.from(
      new Set(rooms.map((r) => r.category).filter(Boolean)),
    );
    return ["Toate", ...uniq.slice(0, 5)];
  }, [rooms]);

  const displayed = useMemo(() => {
    const list =
      activeTab === "Toate"
        ? rooms
        : rooms.filter((r) => r.category === activeTab);
    return list.slice(0, 3);
  }, [rooms, activeTab]);

  const getRoomUrl = (room: DisplayRoom) => {
    const isFallbackId =
      typeof room.id === "string" &&
      ["deluxe", "suita", "standard"].includes(room.id);
    return isFallbackId ? "/camere" : `/camere/${room.id}`;
  };

  return (
    <section
      id="camere-acasa"
      className="relative bg-white pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* Sunlit coastal decorative accents on crisp white canvas */}
      <CoastalLightBackdrop idPrefix="featuredRooms" />

      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── SECTION HEADER ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 mb-10 sm:mb-14">
          <div className="max-w-[600px]">
            <div className="inline-flex items-center gap-3 mb-3.5 sm:mb-4">
              <span className="h-px w-8 bg-[#0284c7]" />
              <span className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.22em] sm:tracking-[0.24em] uppercase text-[#0369a1]">
                Colecția de cazare · Hotel Radu
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.75rem,7vw,3.1rem)] font-extrabold text-[#132f57] leading-[1.08] tracking-[-0.03em] m-0">
              Spații create pentru{" "}
              <span className="text-[#0284c7]">liniștea ta</span>
            </h2>
            <p className="mt-3 text-[14px] sm:text-[15px] text-slate-500 leading-relaxed max-w-[500px] m-0">
              Fiecare cameră combină lumina naturală a mării, materiale calde și
              acces digital prin cod PIN într-un cadru intim și rafinat.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2.5 w-full lg:w-auto">
            {categories.length > 2 &&
              categories.map((cat) => {
                const active = activeTab === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveTab(cat)}
                    className={`px-4 py-2 rounded-full text-[12.5px] font-semibold transition-all duration-200 cursor-pointer border ${
                      active
                        ? "bg-[#133466] text-white border-[#133466] shadow-xs"
                        : "bg-white text-slate-600 border-slate-200 hover:border-[#133466]/40 hover:text-[#132f57]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}

            <Link
              to="/camere"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full border border-sky-200/90 bg-sky-50/85 px-5 py-2.5 sm:py-3 text-[12.5px] font-bold text-[#132f57] transition-all duration-200 hover:bg-[#133466] hover:text-white hover:border-[#133466] no-underline"
            >
              <span>Vezi toate camerele</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-200/70 text-[#0369a1] transition-colors group-hover:bg-white group-hover:text-[#133466]">
                <ArrowUpRight size={12.5} />
              </span>
            </Link>
          </div>
        </div>

        {/* ── CLEAN 3-COLUMN BOUTIQUE ROOM CARDS ── */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-[26px] border border-slate-200/80 bg-white p-3 animate-pulse"
              >
                <div className="h-[250px] rounded-[20px] bg-slate-100" />
                <div className="p-4 space-y-3">
                  <div className="flex gap-2">
                    <div className="h-6 w-20 rounded-lg bg-slate-100" />
                    <div className="h-6 w-16 rounded-lg bg-slate-100" />
                  </div>
                  <div className="h-6 w-3/4 rounded-lg bg-slate-200" />
                  <div className="h-4 w-full rounded bg-slate-100" />
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="h-7 w-28 rounded-lg bg-slate-200" />
                    <div className="h-10 w-10 rounded-full bg-slate-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8 items-stretch">
            {displayed.map((room, idx) => {
              const rev = reviews[String(room.id)];
              const targetUrl = getRoomUrl(room);
              const num = String(idx + 1).padStart(2, "0");

              return (
                <motion.div
                  key={String(room.id)}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{
                    duration: 0.55,
                    ease: [0.22, 1, 0.36, 1],
                    delay: idx * 0.08,
                  }}
                  className="relative flex"
                >
                  {idx === 0 && (
                    <HandDrawnNote
                      text="Cel mai rezervat vara asta"
                      arrow="down-left"
                      className="absolute -top-[68px] right-6 z-10 hidden sm:block"
                    />
                  )}
                  <Link
                    to={targetUrl}
                    className="group flex flex-col w-full rounded-[26px] border border-slate-200/90 bg-white p-2.5 shadow-[0_14px_40px_-24px_rgba(8,28,59,0.16)] transition-all duration-300 hover:-translate-y-1.5 hover:border-sky-300 hover:shadow-[0_28px_60px_-24px_rgba(2,132,199,0.22)] no-underline"
                  >
                    {/* Crisp inset gallery photo */}
                    <div className="relative h-[240px] sm:h-[260px] w-full overflow-hidden rounded-[20px] bg-slate-100">
                      <img
                        src={room.images[0]}
                        alt={room.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                      {/* Very gentle top vignette only for badge legibility */}
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#081c3b]/35 to-transparent" />

                      {/* Top badges */}
                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#132f57] shadow-sm">
                          <span className="text-[#0284c7]">{num}</span>
                          <span className="opacity-30">·</span>
                          <span>{room.badge || room.category}</span>
                        </span>

                        {rev && rev.count > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#081c3b]/80 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums shadow-sm">
                            <Star
                              size={11}
                              className="fill-sky-300 text-sky-300"
                            />
                            {rev.average.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Clean editorial content */}
                    <div className="flex flex-1 flex-col justify-between px-3.5 pt-5 pb-3">
                      <div>
                        {/* Specs micro-chips */}
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50/80 border border-sky-200/75 px-2.5 py-1 text-[11.5px] font-semibold text-[#132f57]">
                            <Users size={12} className="text-[#0284c7]" />
                            {room.guests} oaspeți
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50/80 border border-sky-200/75 px-2.5 py-1 text-[11.5px] font-semibold text-[#132f57]">
                            <Maximize2 size={11.5} className="text-[#0284c7]" />
                            {room.size}
                          </span>
                          {room.amenities[0] && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-1 text-[11.5px] font-medium text-slate-600 truncate max-w-[140px]">
                              <Sparkles
                                size={11}
                                className="text-[#0284c7] shrink-0"
                              />
                              <span className="truncate">
                                {room.amenities[0]}
                              </span>
                            </span>
                          )}
                        </div>

                        <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[19.5px] sm:text-[21px] font-bold text-[#132f57] group-hover:text-[#081c3b] leading-snug tracking-[-0.02em] transition-colors mb-2 m-0">
                          {room.title}
                        </h3>

                        <p className="text-[13.5px] text-slate-500 leading-[1.65] line-clamp-2 m-0">
                          {room.description ||
                            "Cameră luminoasă cu finisaje calde, acces rapid spre plajă și confort modern."}
                        </p>
                      </div>

                      {/* Price & action footer */}
                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#0284c7]">
                            Tarif de la
                          </span>
                          <div className="mt-0.5 flex items-baseline gap-1 whitespace-nowrap">
                            <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-bold tracking-[-0.02em] text-[#132f57] tabular-nums">
                              {formatPriceRon(room.price)}
                            </span>
                            {room.price > 0 && (
                              <span className="text-[12px] font-medium text-slate-400">
                                / noapte
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200/80 pl-3.5 pr-1.5 py-1.5 text-[12px] font-semibold text-[#132f57] transition-all duration-300 group-hover:bg-[#133466] group-hover:border-[#133466] group-hover:text-white">
                          <span>Detalii</span>
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0284c7] shadow-2xs transition-colors duration-300 group-hover:bg-sky-200 group-hover:text-[#081c3b]">
                            <ArrowUpRight
                              size={14}
                              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </span>
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── FLUID WAVE TRANSITION INTO DARK COASTAL NAVY ── */}
      <WaveDivider to="dark" variant="b" />
    </section>
  );
}
