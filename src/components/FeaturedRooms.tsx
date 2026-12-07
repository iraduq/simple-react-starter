import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Maximize2, Star, Users } from "lucide-react";
import { apiFetch } from "../lib/api";
import { mapRoom, type ApiRoom, type DisplayRoom } from "../types/roomsPage";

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
    amenities: ["Vedere la mare", "Balcon privat", "WiFi", "Smart Lock"],
    images: [
      "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1000&h=750&fit=crop",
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
    amenities: ["WiFi", "Aer condiționat", "Baie privată"],
    images: [
      "https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=1000&h=750&fit=crop",
    ],
  },
];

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

  return (
    <section id="camere-acasa" className="bg-white py-20 lg:py-28 px-4 sm:px-6 lg:px-10">
      <div className="max-w-[1280px] mx-auto">
        {/* ── HEADER ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-[560px]">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#c69a3f] mb-3">
              Cazare · Selecție Hotel Radu
            </p>
            <h2 className="font-['Cormorant_Garamond',serif] text-[clamp(2.2rem,4.2vw,3.4rem)] font-normal text-[#0d2c5c] leading-[1.08] tracking-[-0.01em] m-0">
              Camere create pentru <em className="italic text-[#c69a3f]">odihnă</em>
            </h2>
            <p className="mt-3 text-[15px] text-slate-500 leading-relaxed m-0">
              Spații aerisite cu lumină naturală, lenjerii fine și acces securizat prin cod PIN — gata să-ți transforme sejurul la mare.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.length > 2 &&
              categories.map((cat) => {
                const active = activeTab === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveTab(cat)}
                    className={`px-4 py-2 rounded-xl text-[12.5px] font-semibold transition-all duration-200 cursor-pointer border ${
                      active
                        ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-[#0d2c5c]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            <Link
              to="/camere"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12.5px] font-bold text-[#0d2c5c] hover:text-[#c69a3f] transition-colors no-underline"
            >
              <span>Toate camerele</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* ── CARDS GRID ── */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 overflow-hidden bg-white"
              >
                <div className="aspect-[4/3] bg-slate-100 animate-pulse" />
                <div className="p-6 space-y-3">
                  <div className="h-5 w-2/3 rounded bg-slate-100 animate-pulse" />
                  <div className="h-4 w-full rounded bg-slate-100 animate-pulse" />
                  <div className="h-8 w-1/2 rounded bg-slate-100 animate-pulse mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
            {displayed.map((room, idx) => {
              const rev = reviews[String(room.id)];
              const isFallbackId = typeof room.id === "string" && ["deluxe", "suita", "standard"].includes(room.id);
              const targetUrl = isFallbackId ? "/camere" : `/camere/${room.id}`;

              return (
                <motion.article
                  key={String(room.id)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.55, delay: idx * 0.08 }}
                  className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-slate-300/90 hover:shadow-[0_20px_50px_-20px_rgba(13,44,92,0.18)]"
                >
                  <Link
                    to={targetUrl}
                    className="relative aspect-[4/3] overflow-hidden bg-slate-100 block"
                  >
                    <img
                      src={room.images[0]}
                      alt={room.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/45 via-transparent to-transparent" />

                    <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                      <span className="rounded-lg bg-white/92 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#0d2c5c] shadow-xs">
                        {room.category}
                      </span>
                      {room.badge && (
                        <span className="rounded-lg bg-[#c69a3f] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shadow-xs">
                          {room.badge}
                        </span>
                      )}
                    </div>

                    {rev && rev.count > 0 && (
                      <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-lg bg-[#081c3b]/80 backdrop-blur-md px-2.5 py-1 text-[11.5px] font-bold text-white">
                        <Star size={11} className="fill-[#e2be70] text-[#e2be70]" />
                        <span>{rev.average.toFixed(1)}</span>
                        <span className="text-white/65 font-normal">({rev.count})</span>
                      </div>
                    )}

                    <div className="absolute bottom-3 left-3.5 flex items-center gap-3 text-[11.5px] font-semibold text-white/95">
                      <span className="inline-flex items-center gap-1">
                        <Users size={12.5} className="text-[#e2be70]" />
                        {room.guests} oaspeți
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Maximize2 size={11.5} className="text-[#e2be70]" />
                        {room.size}
                      </span>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-6">
                    <Link to={targetUrl} className="no-underline">
                      <h3 className="font-['Cormorant_Garamond',serif] text-[24px] font-semibold text-[#0d2c5c] leading-snug group-hover:text-[#1e4d8c] transition-colors m-0">
                        {room.title}
                      </h3>
                    </Link>

                    <p className="mt-2 text-[13.5px] text-slate-500 leading-relaxed line-clamp-2 flex-1">
                      {room.description ||
                        "Cameră confortabilă și luminoasă, la câteva minute de plajă, dotată cu toate facilitățile moderne."}
                    </p>

                    {room.amenities.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {room.amenities.slice(0, 3).map((a) => (
                          <span
                            key={a}
                            className="rounded-md bg-slate-50 border border-slate-200/70 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                          Tarif de la
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-[20px] font-extrabold text-[#0d2c5c] tabular-nums">
                            {room.price > 0 ? `${room.price} lei` : "La cerere"}
                          </span>
                          {room.price > 0 && (
                            <span className="text-[12px] text-slate-400">/ noapte</span>
                          )}
                        </div>
                      </div>

                      <Link
                        to={targetUrl}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d2c5c] px-4 py-2.5 text-[12px] font-bold text-white transition-all duration-200 hover:bg-[#143c7a] no-underline"
                      >
                        <span>Detalii</span>
                        <ArrowRight
                          size={13.5}
                          className="text-[#e2be70] transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
