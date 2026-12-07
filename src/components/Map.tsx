import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { AnimatePresence, motion } from "framer-motion";
import {
  MapPin,
  Navigation,
  Phone,
  Clock,
  Waves,
  Utensils,
  Compass,
  Building2,
  Plus,
  Minus,
  Crosshair,
  Moon,
  Sun,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Star,
} from "lucide-react";
import WaveDivider from "./WaveDivider";

function MapResizeFix() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 250);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

type PlaceCategory = "hotel" | "plaja" | "restaurant" | "atractie";

interface MapSpot {
  id: number;
  title: string;
  subtitle: string;
  distance: string;
  walkTime: string;
  category: PlaceCategory;
  categoryLabel: string;
  rating: string;
  lat: number;
  lng: number;
  img: string;
  desc: string;
}

const HOTEL_COORDS: [number, number] = [44.2442, 28.6228];

const SPOTS: MapSpot[] = [
  {
    id: 1,
    title: "Hotel Radu",
    subtitle: "Strada Mării Nr. 123, Mamaia",
    distance: "Punct de pornire",
    walkTime: "Check-in 24/7",
    category: "hotel",
    categoryLabel: "Hotel 3★",
    rating: "4.9",
    lat: 44.2442,
    lng: 28.6228,
    img: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=85",
    desc: "Hotel boutique la 150 m de plajă, cu acces Smart Lock prin PIN, piscină exterioară și recepție non-stop.",
  },
  {
    id: 2,
    title: "Plaja Hotel Radu",
    subtitle: "Zonă de plajă cu nisip fin",
    distance: "150 m",
    walkTime: "2 min pe jos",
    category: "plaja",
    categoryLabel: "Plajă privată",
    rating: "4.9",
    lat: 44.2448,
    lng: 28.6258,
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=85",
    desc: "Șezlonguri rezervate pentru oaspeți, beach bar cu băuturi reci și intrare lină în Marea Neagră.",
  },
  {
    id: 3,
    title: "Terase & Restaurante Locale",
    subtitle: "Gastronomie mediteraneană & pește",
    distance: "240 m",
    walkTime: "3 min pe jos",
    category: "restaurant",
    categoryLabel: "Gastronomie",
    rating: "4.8",
    lat: 44.2468,
    lng: 28.6241,
    img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=85",
    desc: "Preparate pescărești proaspete, terase pe malul apei și meniuri fine pentru prânz sau cină.",
  },
  {
    id: 4,
    title: "Promenada & Faleza Mamaia",
    subtitle: "Plimbări la apus pe malul mării",
    distance: "320 m",
    walkTime: "4 min pe jos",
    category: "atractie",
    categoryLabel: "Promenadă",
    rating: "4.9",
    lat: 44.2414,
    lng: 28.6252,
    img: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=800&q=85",
    desc: "Alee pietonală luminată seara, ideală pentru plimbări, cafea de specialitate și apusuri memorabile.",
  },
  {
    id: 5,
    title: "Bază Sporturi Nautice",
    subtitle: "Paddleboard, caiac & skijet",
    distance: "450 m",
    walkTime: "6 min pe jos",
    category: "plaja",
    categoryLabel: "Activități",
    rating: "4.8",
    lat: 44.2476,
    lng: 28.6263,
    img: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=85",
    desc: "Închirieri de echipamente nautice la răsărit și cursuri ghidate pe apele liniștite ale stațiunii.",
  },
];

const FILTERS: { key: "all" | PlaceCategory; label: string }[] = [
  { key: "all", label: "Toate" },
  { key: "hotel", label: "Hotel" },
  { key: "plaja", label: "Plajă" },
  { key: "restaurant", label: "Restaurante" },
  { key: "atractie", label: "Atracții" },
];

const CATEGORY_ICON: Record<PlaceCategory, typeof MapPin> = {
  hotel: Building2,
  plaja: Waves,
  restaurant: Utensils,
  atractie: Compass,
};

const CATEGORY_ACCENT: Record<PlaceCategory, string> = {
  hotel: "#c69a3f",
  plaja: "#0284c7",
  restaurant: "#ea580c",
  atractie: "#4f46e5",
};

const createModernPin = (spot: MapSpot, active: boolean) => {
  const accent = CATEGORY_ACCENT[spot.category];
  const isHotel = spot.category === "hotel";
  const size = active ? 52 : isHotel ? 46 : 40;

  return L.divIcon({
    className: "modern-map-pin",
    html: `
      <div style="position:relative; width:${size}px; height:${size}px; display:flex; align-items:center; justify-content:center;">
        ${
          active
            ? `<span style="position:absolute; inset:-8px; border-radius:9999px; background:${accent}; opacity:0.28; animation:mapRadar 2s cubic-bezier(0,0,0.2,1) infinite;"></span>`
            : ""
        }
        <div style="
          position:relative;
          width:${size}px;
          height:${size}px;
          border-radius:9999px;
          overflow:hidden;
          border:3px solid ${active ? accent : "#ffffff"};
          box-shadow:${
            active
              ? `0 14px 30px -6px rgba(8,28,59,0.55), 0 0 0 3px rgba(255,255,255,0.9)`
              : "0 8px 20px rgba(8,28,59,0.28)"
          };
          background:#081c3b;
          transition:all .25s ease;
          cursor:pointer;
        ">
          <img src="${spot.img}" style="width:100%; height:100%; object-fit:cover; display:block;" />
        </div>
        ${
          isHotel
            ? `<span style="position:absolute; top:-8px; right:-8px; background:#081c3b; color:#e2be70; font-family:'Plus Jakarta Sans',sans-serif; font-size:9px; font-weight:800; padding:2px 6px; border-radius:999px; border:1.5px solid #e2be70; box-shadow:0 4px 10px rgba(0,0,0,0.25); white-space:nowrap;">★ HR</span>`
            : ""
        }
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

export default function InteractiveMap() {
  const mapRef = useRef<LeafletMap | null>(null);
  const [filter, setFilter] = useState<"all" | PlaceCategory>("all");
  const [activeId, setActiveId] = useState<number>(1);
  const [darkMap, setDarkMap] = useState<boolean>(false);

  const visibleSpots = useMemo(() => {
    if (filter === "all") return SPOTS;
    return SPOTS.filter((s) => s.category === filter || s.category === "hotel");
  }, [filter]);

  const activeSpot = useMemo(
    () => SPOTS.find((s) => s.id === activeId) || SPOTS[0],
    [activeId],
  );

  const flyToSpot = (spot: MapSpot) => {
    setActiveId(spot.id);
    const map = mapRef.current;
    if (!map) return;
    map.flyTo([spot.lat, spot.lng], 16, { duration: 0.65, easeLinearity: 0.25 });
  };

  const handleFilterChange = (nextFilter: "all" | PlaceCategory) => {
    setFilter(nextFilter);
    const matching =
      nextFilter === "all"
        ? SPOTS
        : SPOTS.filter((s) => s.category === nextFilter);
    if (matching.length > 0) {
      flyToSpot(matching[0]);
    }
  };

  const stepSpot = (delta: number) => {
    const idx = visibleSpots.findIndex((s) => s.id === activeId);
    const nextIdx = (idx + delta + visibleSpots.length) % visibleSpots.length;
    flyToSpot(visibleSpots[nextIdx]);
  };

  const recenterHotel = () => {
    flyToSpot(SPOTS[0]);
  };

  const ActiveIcon = CATEGORY_ICON[activeSpot.category];

  return (
    <section
      id="locatie"
      className="relative bg-white pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── MODERN HEADER ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-[600px]">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#c69a3f]" />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#9c7624]">
                Locație & Împrejurimi
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.15rem)] font-extrabold text-[#081c3b] leading-[1.08] tracking-[-0.03em] m-0">
              În inima stațiunii{" "}
              <span className="text-[#c69a3f]">Mamaia</span>
            </h2>
            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#081c3b]">
                <MapPin size={14} className="text-[#c69a3f]" />
                Strada Mării Nr. 123, Mamaia
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13.5} className="text-[#c69a3f]" />
                Recepție 24/7
              </span>
              <a
                href="tel:+40721234567"
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#081c3b] no-underline font-medium"
              >
                <Phone size={13.5} className="text-[#c69a3f]" />
                +40 721 234 567
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://www.google.com/maps/search/?api=1&query=44.2442,28.6228"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#081c3b] px-5 py-2.5 text-[12.5px] font-bold text-white transition-colors hover:bg-[#143c7a] shadow-xs no-underline"
            >
              <Navigation size={13.5} className="text-[#e2be70]" />
              <span>Deschide în Google Maps</span>
            </a>
            <Link
              to="/places"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#f8f6f1] px-5 py-2.5 text-[12.5px] font-bold text-[#081c3b] transition-colors hover:border-[#081c3b] hover:bg-white no-underline"
            >
              Ghid complet locații
            </Link>
          </div>
        </div>

        {/* ── FULL-WIDTH IMMERSIVE INTERACTIVE MAP STAGE ── */}
        <div className="relative h-[560px] sm:h-[600px] w-full rounded-[32px] overflow-hidden border border-slate-200/90 shadow-[0_32px_80px_-24px_rgba(8,28,59,0.28)] bg-[#081c3b]">
          {/* LEAFLET MAP CANVAS */}
          <MapContainer
            center={[44.2444, 28.6242]}
            zoom={15}
            zoomControl={false}
            scrollWheelZoom={false}
            style={{ height: "100%", width: "100%", zIndex: 0 }}
            ref={mapRef}
          >
            <MapResizeFix />

            <TileLayer
              key={darkMap ? "dark" : "voyager"}
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              url={
                darkMap
                  ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              }
            />

            {/* Animated route line from Hotel Radu to selected nearby spot */}
            {activeSpot.id !== 1 && (
              <Polyline
                positions={[HOTEL_COORDS, [activeSpot.lat, activeSpot.lng]]}
                pathOptions={{
                  color: darkMap ? "#e2be70" : "#081c3b",
                  weight: 3,
                  dashArray: "7 8",
                  opacity: 0.85,
                }}
              />
            )}

            {visibleSpots.map((spot) => (
              <Marker
                key={spot.id}
                position={[spot.lat, spot.lng]}
                icon={createModernPin(spot, activeId === spot.id)}
                eventHandlers={{
                  click: () => flyToSpot(spot),
                }}
              />
            ))}
          </MapContainer>

          {/* ── TOP-LEFT FLOATING CATEGORY FILTER BAR ── */}
          <div className="absolute top-4 left-4 right-16 sm:right-auto z-[400] flex items-center gap-1 overflow-x-auto max-w-[calc(100%-88px)] rounded-full bg-white/92 backdrop-blur-xl p-1.5 shadow-[0_12px_32px_-8px_rgba(8,28,59,0.25)] border border-white/80">
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => handleFilterChange(f.key)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap transition-all cursor-pointer border-none ${
                    active
                      ? "bg-[#081c3b] text-white shadow-xs"
                      : "bg-transparent text-slate-600 hover:text-[#081c3b] hover:bg-slate-100"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* ── TOP-RIGHT FLOATING MAP CONTROLS (ZOOM, RECENTER, THEME) ── */}
          <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setDarkMap((v) => !v)}
              title={darkMap ? "Hartă luminoasă" : "Hartă mod noapte"}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/92 backdrop-blur-xl border border-white/80 text-[#081c3b] shadow-lg transition hover:bg-[#081c3b] hover:text-[#e2be70] cursor-pointer"
            >
              {darkMap ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Mărește harta"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/92 backdrop-blur-xl border border-white/80 text-[#081c3b] shadow-lg transition hover:bg-[#081c3b] hover:text-white cursor-pointer"
            >
              <Plus size={16} />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Micșorează harta"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/92 backdrop-blur-xl border border-white/80 text-[#081c3b] shadow-lg transition hover:bg-[#081c3b] hover:text-white cursor-pointer"
            >
              <Minus size={16} />
            </button>
            <button
              type="button"
              onClick={recenterHotel}
              title="Centrează pe Hotel Radu"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#081c3b] border border-[#c69a3f]/40 text-[#e2be70] shadow-lg transition hover:bg-[#143c7a] cursor-pointer"
            >
              <Crosshair size={16} />
            </button>
          </div>

          {/* ── BOTTOM-LEFT DYNAMIC SPOTLIGHT CARD ── */}
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[375px] z-[400]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSpot.id}
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="overflow-hidden rounded-2xl bg-white/95 backdrop-blur-xl border border-white/80 shadow-[0_24px_60px_-14px_rgba(8,28,59,0.42)]"
              >
                <div className="flex items-stretch">
                  <div className="relative w-28 sm:w-32 shrink-0 overflow-hidden bg-[#081c3b]">
                    <img
                      src={activeSpot.img}
                      alt={activeSpot.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#081c3b]/85 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                      <Star size={9.5} className="fill-[#e2be70] text-[#e2be70]" />
                      {activeSpot.rating}
                    </span>
                  </div>

                  <div className="flex-1 p-4 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#9c7624]">
                        <ActiveIcon size={11.5} className="text-[#c69a3f]" />
                        {activeSpot.categoryLabel}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => stepSpot(-1)}
                          aria-label="Locația anterioară"
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-[#081c3b] hover:text-[#081c3b] cursor-pointer bg-white"
                        >
                          <ChevronLeft size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepSpot(1)}
                          aria-label="Locația următoare"
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-[#081c3b] hover:text-[#081c3b] cursor-pointer bg-white"
                        >
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-1 !font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-extrabold text-[#081c3b] leading-snug truncate m-0">
                      {activeSpot.title}
                    </h3>

                    <div className="mt-1 flex items-center gap-2 text-[11.5px] font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1 text-[#081c3b]">
                        <Footprints size={11.5} className="text-[#c69a3f]" />
                        {activeSpot.walkTime}
                      </span>
                      <span className="opacity-40">·</span>
                      <span>{activeSpot.distance}</span>
                    </div>

                    <p className="mt-1.5 text-[12px] text-slate-500 leading-relaxed line-clamp-2 m-0">
                      {activeSpot.desc}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${HOTEL_COORDS[0]},${HOTEL_COORDS[1]}&destination=${activeSpot.lat},${activeSpot.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#081c3b] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#143c7a] transition-colors no-underline"
                      >
                        <Navigation size={11} className="text-[#e2be70]" />
                        <span>Traseu GPS</span>
                      </a>
                      <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                        {visibleSpots.findIndex((s) => s.id === activeSpot.id) + 1} / {visibleSpots.length}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ── BOTTOM-RIGHT QUICK LANDMARK PILLS (DESKTOP) ── */}
          <div className="hidden xl:flex absolute bottom-4 right-4 z-[400] items-center gap-2 max-w-[680px]">
            {visibleSpots.map((spot) => {
              const Icon = CATEGORY_ICON[spot.category];
              const isActive = spot.id === activeId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => flyToSpot(spot)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-bold backdrop-blur-xl transition-all cursor-pointer border shadow-md ${
                    isActive
                      ? "bg-[#081c3b] text-white border-[#c69a3f]/60 scale-[1.03]"
                      : "bg-white/92 text-[#081c3b] border-white/80 hover:bg-white"
                  }`}
                >
                  <Icon
                    size={13}
                    className={isActive ? "text-[#e2be70]" : "text-[#c69a3f]"}
                  />
                  <span className="whitespace-nowrap">{spot.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO DARK CTA ── */}
      <WaveDivider to="dark" variant="c" />

      <style>{`
        @keyframes mapRadar {
          0% { transform: scale(0.85); opacity: 0.45; }
          100% { transform: scale(1.75); opacity: 0; }
        }
        .modern-map-pin {
          background: transparent;
          border: none;
          outline: none;
        }
        .leaflet-control-attribution {
          background: rgba(255, 255, 255, 0.72) !important;
          backdrop-filter: blur(8px);
          border-top-left-radius: 10px;
          font-size: 9.5px !important;
          padding: 2px 8px !important;
        }
      `}</style>
    </section>
  );
}
