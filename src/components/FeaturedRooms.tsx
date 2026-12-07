import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Maximize2, Star, Users } from "lucide-react";
import { apiFetch } from "../lib/api";
import { mapRoom, type ApiRoom, type DisplayRoom } from "../types/roomsPage";
import WaveDivider from "./WaveDivider";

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
    description: "Balcon privat orientat spre răsărit, pat king-size și finisaje calde contemporane.",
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
    description: "Zonă de living separată, terasă generoasă cu vedere panoramică și espressor inclus.",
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
    description: "Lumină naturală din plin, lenjerie din bumbac egiptean și acces rapid spre plajă.",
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
  const [reviews, setReviews] = useState<Record<string, { average: number; count: number }>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Toate");

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiFetch<unknown>("/rooms"),
      apiFetch<Record<string, { average: number; count: number }>>("/reviews/summary"),
    ]).then(([roomsRes, revRes]) => {
      if (!active) return;
      if (roomsRes.status === "fulfilled") {
        const raw = roomsRes.value;
        const arr = Array.isArray(raw)
          ? (raw as ApiRoom[])
          : ((raw as { items?: ApiRoom[] })?.items ?? []);
        const activeRooms = arr.filter((r) => r.is_active !== false).map(mapRoom);
        setRooms(activeRooms.length > 0 ? activeRooms : FALLBACK_ROOMS);
      } else {
        setRooms(FALLBACK_ROOMS);
      }
      if (revRes.status === "fulfilled" && revRes.value && typeof revRes.value === "object") {
        setReviews(revRes.value);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(rooms.map((r) => r.category).filter(Boolean)));
    return ["Toate", ...uniq.slice(0, 5)];
  }, [rooms]);

  const displayed = useMemo(() => {
    const list = activeTab === "Toate" ? rooms : rooms.filter((r) => r.category === activeTab);
    return list.slice(0, 3);
  }, [rooms, activeTab]);

  const getRoomUrl = (room: DisplayRoom) => {
    const isFallbackId =
      typeof room.id === "string" && ["deluxe", "suita", "standard"].includes(room.id);
    return isFallbackId ? "/camere" : `/camere/${room.id}`;
  };

  return (
    <section
      id="camere-acasa"
      className="relative bg-white pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* Subtle artistic ambient watercolor mist */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-8%] w-[520px] h-[520px] rounded-full bg-[#c69a3f]/[0.06] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-32 left-[-8%] w-[480px] h-[480px] rounded-full bg-[#0d2c5c]/[0.04] blur-[120px]"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── ARTISTIC ARCHITECTURAL HEADER (NO ITALICS) ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-[600px]">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#c69a3f]" />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#9c7624]">
                Colecția de cazare · Hotel Radu
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.15rem)] font-extrabold text-[#081c3b] leading-[1.08] tracking-[-0.03em] m-0">
              Spații create pentru{" "}
              <span className="text-[#c69a3f]">liniștea ta</span>
            </h2>
            <p className="mt-3.5 text-[15px] text-slate-500 leading-relaxed max-w-[500px] m-0">
              Fiecare cameră combină lumina naturală a mării, materiale calde și
              acces digital prin cod PIN într-un cadru intim și rafinat.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
                        ? "bg-[#081c3b] text-white border-[#081c3b] shadow-xs"
                        : "bg-white text-slate-600 border-slate-200 hover:border-[#081c3b]/40 hover:text-[#081c3b]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}

            <Link
              to="/camere"
              className="group inline-flex items-center gap-2.5 rounded-full border border-[#081c3b]/15 bg-[#f8f6f1] px-5 py-2.5 text-[12.5px] font-bold text-[#081c3b] transition-all duration-200 hover:bg-[#081c3b] hover:text-white hover:border-[#081c3b] no-underline"
            >
              <span>Vezi toate camerele</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#c69a3f]/20 text-[#9c7624] transition-colors group-hover:bg-[#c69a3f] group-hover:text-[#081c3b]">
                <ArrowUpRight size={12.5} />
              </span>
            </Link>
          </div>
        </div>

        {/* ── ARTISTIC GALLERY SHOWCASE ── */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7">
            <div className="lg:col-span-7 min-h-[460px] rounded-tl-[120px] rounded-tr-[28px] rounded-br-[96px] rounded-bl-[28px] bg-slate-100 animate-pulse" />
            <div className="lg:col-span-5 flex flex-col gap-6 lg:gap-7">
              <div className="min-h-[250px] rounded-tr-[88px] rounded-bl-[88px] rounded-tl-[24px] rounded-br-[24px] bg-slate-100 animate-pulse" />
              <div className="min-h-[250px] rounded-tl-[88px] rounded-br-[88px] rounded-tr-[24px] rounded-bl-[24px] bg-slate-100 animate-pulse" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
            {/* ── 01 · FEATURED HERO ROOM (LEFT LARGE SCULPTED ART FRAME) ── */}
            {displayed[0] && (() => {
              const room = displayed[0];
              const rev = reviews[String(room.id)];
              const targetUrl = getRoomUrl(room);
              return (
                <motion.div
                  key={String(room.id)}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.65 }}
                  className={`relative ${displayed.length === 1 ? "lg:col-span-12" : "lg:col-span-7"}`}
                >
                  {/* Offset delicate gold architectural contour */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 rounded-tl-[128px] rounded-tr-[32px] rounded-br-[96px] rounded-bl-[32px] border border-[#c69a3f]/30 hidden sm:block"
                  />

                  <Link
                    to={targetUrl}
                    className="group relative flex min-h-[460px] lg:min-h-[560px] h-full w-full flex-col justify-between overflow-hidden rounded-tl-[120px] rounded-tr-[28px] rounded-br-[88px] rounded-bl-[28px] bg-[#081c3b] p-6 sm:p-8 shadow-[0_28px_70px_-24px_rgba(8,28,59,0.38)] transition-all duration-500 hover:-translate-y-1 no-underline"
                  >
                    <img
                      src={room.images[0]}
                      alt={room.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06142c]/92 via-[#06142c]/25 to-[#06142c]/20" />

                    {/* Top badges */}
                    <div className="relative z-10 flex items-center justify-between gap-3 pl-6 sm:pl-10">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/92 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#081c3b] shadow-xs">
                          <span className="text-[#c69a3f]">01</span>
                          <span className="opacity-30">·</span>
                          <span>{room.badge || room.category}</span>
                        </span>
                        {rev && rev.count > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#081c3b]/75 backdrop-blur-md border border-white/15 px-3 py-1.5 text-[11.5px] font-bold text-white tabular-nums">
                            <Star size={11.5} className="fill-[#e2be70] text-[#e2be70]" />
                            {rev.average.toFixed(1)}
                          </span>
                        )}
                      </div>

                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white transition-all duration-300 group-hover:bg-[#c69a3f] group-hover:border-[#c69a3f] group-hover:text-[#081c3b]">
                        <ArrowUpRight size={18} />
                      </span>
                    </div>

                    {/* Floating glass editorial info plinth */}
                    <div className="relative z-10 mt-auto rounded-2xl rounded-br-[60px] bg-[#081c3b]/72 backdrop-blur-xl border border-white/15 p-5 sm:p-6 text-white">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-3 text-[12px] font-medium text-white/75 mb-2">
                            <span className="inline-flex items-center gap-1.5">
                              <Users size={13} className="text-[#e2be70]" />
                              {room.guests} oaspeți
                            </span>
                            <span className="opacity-35">·</span>
                            <span className="inline-flex items-center gap-1.5">
                              <Maximize2 size={12} className="text-[#e2be70]" />
                              {room.size}
                            </span>
                            {room.amenities[0] && (
                              <>
                                <span className="opacity-35">·</span>
                                <span>{room.amenities[0]}</span>
                              </>
                            )}
                          </div>

                          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] sm:text-[28px] font-extrabold text-white leading-tight tracking-[-0.02em] m-0">
                            {room.title}
                          </h3>
                          <p className="mt-1.5 text-[13.5px] text-white/75 leading-relaxed line-clamp-2 max-w-[440px] m-0">
                            {room.description ||
                              "Cameră spațioasă cu lumină naturală și finisaje rafinate la doi pași de mare."}
                          </p>
                        </div>

                        <div className="shrink-0 sm:text-right sm:pr-4">
                          <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#e2be70]">
                            Tarif de la
                          </span>
                          <div className="mt-0.5 flex items-baseline sm:justify-end gap-1 whitespace-nowrap">
                            <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold tracking-tight text-white tabular-nums">
                              {formatPriceRon(room.price)}
                            </span>
                            {room.price > 0 && (
                              <span className="text-[12px] font-medium text-white/65">
                                / noapte
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })()}

            {/* ── 02 & 03 · COMPANION SCULPTED GALLERY ROOMS (RIGHT STACK) ── */}
            {displayed.length > 1 && (
              <div className="lg:col-span-5 flex flex-col gap-6 lg:gap-7">
                {displayed.slice(1, 3).map((room, idx) => {
                  const rev = reviews[String(room.id)];
                  const targetUrl = getRoomUrl(room);
                  const num = idx === 0 ? "02" : "03";
                  const shape =
                    idx === 0
                      ? "rounded-tr-[92px] rounded-bl-[72px] rounded-tl-[24px] rounded-br-[24px]"
                      : "rounded-tl-[72px] rounded-br-[92px] rounded-tr-[24px] rounded-bl-[24px]";

                  return (
                    <motion.div
                      key={String(room.id)}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-60px" }}
                      transition={{ duration: 0.65, delay: (idx + 1) * 0.08 }}
                      className="relative flex-1"
                    >
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -inset-1.5 border border-[#c69a3f]/25 hidden sm:block ${shape}`}
                      />

                      <Link
                        to={targetUrl}
                        className={`group relative flex min-h-[266px] h-full w-full flex-col justify-between overflow-hidden bg-[#081c3b] p-6 shadow-[0_22px_54px_-20px_rgba(8,28,59,0.34)] transition-all duration-500 hover:-translate-y-1 no-underline ${shape}`}
                      >
                        <img
                          src={room.images[0]}
                          alt={room.title}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#06142c]/92 via-[#06142c]/30 to-[#06142c]/15" />

                        {/* Top bar */}
                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-md px-3 py-1 text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#081c3b]">
                              <span className="text-[#c69a3f]">{num}</span>
                              <span className="opacity-30">·</span>
                              <span>{room.badge || room.category}</span>
                            </span>
                            {rev && rev.count > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#081c3b]/75 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums">
                                <Star size={10.5} className="fill-[#e2be70] text-[#e2be70]" />
                                {rev.average.toFixed(1)}
                              </span>
                            )}
                          </div>

                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white transition-all duration-300 group-hover:bg-[#c69a3f] group-hover:border-[#c69a3f] group-hover:text-[#081c3b] mr-3">
                            <ArrowUpRight size={15} />
                          </span>
                        </div>

                        {/* Bottom info */}
                        <div className="relative z-10 mt-10 flex items-end justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2.5 text-[11.5px] font-medium text-white/75 mb-1.5">
                              <span className="inline-flex items-center gap-1">
                                <Users size={12} className="text-[#e2be70]" />
                                {room.guests} oaspeți
                              </span>
                              <span className="opacity-35">·</span>
                              <span className="inline-flex items-center gap-1">
                                <Maximize2 size={11} className="text-[#e2be70]" />
                                {room.size}
                              </span>
                            </div>
                            <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] sm:text-[22px] font-extrabold text-white leading-snug tracking-[-0.02em] m-0">
                              {room.title}
                            </h3>
                          </div>

                          <div className="shrink-0 text-right pr-2">
                            <span className="block text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#e2be70]">
                              De la
                            </span>
                            <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold tracking-tight text-white tabular-nums whitespace-nowrap">
                              {formatPriceRon(room.price)}
                            </span>
                            {room.price > 0 && (
                              <span className="block text-[10.5px] text-white/65 -mt-0.5">
                                / noapte
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── FLUID WAVE TRANSITION INTO DARK COASTAL NAVY ── */}
      <WaveDivider to="dark" variant="b" />
    </section>
  );
}
