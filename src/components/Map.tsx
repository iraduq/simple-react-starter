import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import type { Marker as LeafletMarker, Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { motion } from "framer-motion";
import {
  MapPin,
  Navigation,
  Phone,
  Clock,
  Waves,
  Utensils,
  Compass,
  Building2,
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

function ClickAwayHandler({ onClickAway }: { onClickAway: () => void }) {
  useMapEvents({
    click: () => onClickAway(),
  });
  return null;
}

type PlaceCategory = "hotel" | "plaja" | "restaurant" | "atractie";

interface MapSpot {
  id: number;
  title: string;
  subtitle: string;
  distance: string;
  category: PlaceCategory;
  lat: number;
  lng: number;
  img: string;
  desc: string;
}

const SPOTS: MapSpot[] = [
  {
    id: 1,
    title: "Hotel Radu",
    subtitle: "Strada Mării Nr. 123, Mamaia",
    distance: "Punct de pornire",
    category: "hotel",
    lat: 44.2442,
    lng: 28.6228,
    img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
    desc: "Boutique hotel pe malul Mării Negre, cu recepție 24/7 și acces Smart Lock.",
  },
  {
    id: 2,
    title: "Plaja Hotel Radu",
    subtitle: "Zonă de plajă cu nisip fin",
    distance: "150 m · 2 min pe jos",
    category: "plaja",
    lat: 44.2448,
    lng: 28.6256,
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
    desc: "Șezlonguri, beach bar și intrare lină în apă la doi pași de hotel.",
  },
  {
    id: 3,
    title: "Promenada & Faleza Mamaia",
    subtitle: "Plimbări la apus pe malul mării",
    distance: "320 m · 4 min pe jos",
    category: "atractie",
    lat: 44.2419,
    lng: 28.6249,
    img: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=600&q=80",
    desc: "Alee pietonală luminată seara, ideală pentru plimbări și cafea cu vedere la mare.",
  },
  {
    id: 4,
    title: "Terase & Restaurante Locale",
    subtitle: "Gastronomie mediteraneană & pescărească",
    distance: "240 m · 3 min pe jos",
    category: "restaurant",
    lat: 44.2465,
    lng: 28.6238,
    img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=600&q=80",
    desc: "Preparate pescărești proaspete, terase pe nisip și baruri de seară.",
  },
];

const CATEGORY_ICON: Record<PlaceCategory, typeof MapPin> = {
  hotel: Building2,
  plaja: Waves,
  restaurant: Utensils,
  atractie: Compass,
};

const CATEGORY_COLOR: Record<PlaceCategory, string> = {
  hotel: "#c69a3f",
  plaja: "#0284c7",
  restaurant: "#d97706",
  atractie: "#0d2c5c",
};

const createCleanPin = (spot: MapSpot, active: boolean) => {
  const color = CATEGORY_COLOR[spot.category];
  const isHotel = spot.category === "hotel";
  const size = isHotel ? 44 : 36;

  return L.divIcon({
    className: "custom-clean-marker",
    html: `
      <div style="position:relative; width:${size}px; height:${size}px; display:flex; align-items:center; justify-content:center;">
        <div style="
          width:${size}px;
          height:${size}px;
          border-radius:50%;
          overflow:hidden;
          border:${active || isHotel ? "3px" : "2.5px"} solid ${active ? color : "#ffffff"};
          box-shadow:${active ? `0 8px 22px -4px rgba(13,44,92,0.55), 0 0 0 4px ${color}33` : "0 6px 16px rgba(13,44,92,0.3)"};
          background:#0d2c5c;
          transition:transform .2s ease, box-shadow .2s ease;
          transform:${active ? "scale(1.1)" : "scale(1)"};
          cursor:pointer;
        ">
          <img src="${spot.img}" style="width:100%; height:100%; object-fit:cover; display:block;" />
        </div>
        <div style="
          position:absolute;
          bottom:-6px;
          left:50%;
          transform:translateX(-50%);
          width:0;
          height:0;
          border-left:6px solid transparent;
          border-right:6px solid transparent;
          border-top:7px solid ${active ? color : "#ffffff"};
        "></div>
      </div>
    `,
    iconSize: [size, size + 8],
    iconAnchor: [size / 2, size + 8],
    popupAnchor: [0, -(size + 10)],
  });
};

export default function InteractiveMap() {
  const markerRefs = useRef<Record<number, LeafletMarker | null>>({});
  const mapRef = useRef<LeafletMap | null>(null);
  const [activeId, setActiveId] = useState<number>(1);

  const selectSpot = (spot: MapSpot) => {
    setActiveId(spot.id);
    const map = mapRef.current;
    if (!map) return;

    const targetZoom = 16;
    const targetPoint = map.project([spot.lat, spot.lng], targetZoom);
    const shiftedPoint = targetPoint.subtract([0, 95]);
    const shiftedLatLng = map.unproject(shiftedPoint, targetZoom);

    map.once("moveend", () => {
      markerRefs.current[spot.id]?.openPopup();
    });
    map.flyTo(shiftedLatLng, targetZoom, { duration: 0.5 });
  };

  const closeAll = () => {
    Object.values(markerRefs.current).forEach((m) => m?.closePopup());
  };

  return (
    <section
      id="locatie"
      className="relative bg-white pt-16 sm:pt-20 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── HEADER ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-[560px]">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.22em] uppercase text-[#c69a3f] mb-3 m-0">
              <span className="w-7 h-px bg-[#c69a3f]" />
              Locație & Împrejurimi
            </p>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.15rem)] font-extrabold text-[#081c3b] leading-[1.08] tracking-[-0.03em] m-0">
              În inima stațiunii <span className="text-[#c69a3f]">Mamaia</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://www.google.com/maps/search/?api=1&query=44.2442,28.6228"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0d2c5c] px-5 py-3 text-[12.5px] font-bold text-white transition-colors hover:bg-[#143c7a] no-underline"
            >
              <Navigation size={14} className="text-[#e2be70]" />
              <span>Deschide în Google Maps</span>
            </a>
            <Link
              to="/places"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300/90 bg-white px-5 py-3 text-[12.5px] font-bold text-[#0d2c5c] transition-colors hover:border-[#0d2c5c] no-underline"
            >
              Ghid complet locații
            </Link>
          </div>
        </div>

        {/* ── SPLIT LAYOUT: INFO + INTERACTIVE MAP ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.65 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* LEFT PANEL: ADDRESS & LANDMARK LIST */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-5 rounded-tl-[36px] rounded-br-[36px] rounded-tr-[16px] rounded-bl-[16px] border border-slate-200/90 bg-white p-6 shadow-sm">
            <div>
              <div className="pb-5 border-b border-slate-100">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#c69a3f]">
                  <MapPin size={12} /> Adresă hotel
                </span>
                <p className="mt-1.5 text-[15px] font-bold text-[#0d2c5c] m-0">
                  Strada Mării Nr. 123, Mamaia, Constanța
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={12.5} className="text-[#c69a3f]" />
                    Recepție 24/7
                  </span>
                  <a
                    href="tel:+40721234567"
                    className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0d2c5c] no-underline font-medium"
                  >
                    <Phone size={12.5} className="text-[#c69a3f]" />
                    +40 721 234 567
                  </a>
                </div>
              </div>

              <div className="mt-5">
                <span className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-3">
                  Puncte de interes în apropiere
                </span>
                <div className="space-y-2">
                  {SPOTS.map((spot) => {
                    const Icon = CATEGORY_ICON[spot.category];
                    const isActive = activeId === spot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => selectSpot(spot)}
                        className={`w-full text-left flex items-center gap-3.5 rounded-xl p-3 border transition-all duration-200 cursor-pointer ${
                          isActive
                            ? "border-[#0d2c5c]/25 bg-[#f4f7fb] shadow-2xs"
                            : "border-transparent bg-transparent hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                            isActive
                              ? "bg-[#0d2c5c] text-[#e2be70]"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <Icon size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block text-[13.5px] font-bold text-[#0d2c5c] truncate">
                            {spot.title}
                          </span>
                          <span className="block text-[11.5px] text-slate-500 truncate">
                            {spot.distance}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#f8f6f1] border border-[#e7dfd0] px-4 py-3 text-[12px] text-slate-600 leading-relaxed">
              Apasă pe orice punct din listă sau de pe hartă pentru a vizualiza
              traseul rapid și detaliile locației.
            </div>
          </div>

          {/* RIGHT PANEL: SCULPTED LEAFLET MAP */}
          <div className="lg:col-span-8 min-h-[420px] lg:min-h-[510px] rounded-tr-[44px] rounded-bl-[44px] rounded-tl-[18px] rounded-br-[18px] overflow-hidden border border-slate-200/90 shadow-md bg-white relative z-0">
            <MapContainer
              center={[44.2442, 28.6238]}
              zoom={15}
              scrollWheelZoom={false}
              style={{ height: "100%", width: "100%", minHeight: "420px" }}
              ref={mapRef}
            >
              <MapResizeFix />
              <ClickAwayHandler onClickAway={closeAll} />

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {SPOTS.map((spot) => (
                <Marker
                  key={spot.id}
                  position={[spot.lat, spot.lng]}
                  icon={createCleanPin(spot, activeId === spot.id)}
                  bubblingMouseEvents={false}
                  ref={(el) => {
                    markerRefs.current[spot.id] = el;
                  }}
                  eventHandlers={{
                    click: (e) => {
                      L.DomEvent.stopPropagation(e.originalEvent);
                      selectSpot(spot);
                    },
                  }}
                >
                  <Popup
                    closeButton={false}
                    autoPan={false}
                    keepInView={false}
                    maxWidth={260}
                    minWidth={230}
                    offset={[0, -4]}
                  >
                    <div className="w-[240px] overflow-hidden rounded-xl bg-white shadow-xl border border-slate-200/90">
                      <div className="relative h-28 w-full">
                        <img
                          src={spot.img}
                          alt={spot.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#091f42]/85 via-[#091f42]/20 to-transparent" />
                        <div className="absolute bottom-2.5 left-3 right-3">
                          <span className="block text-[9.5px] font-bold uppercase tracking-widest text-[#e2be70]">
                            {spot.distance}
                          </span>
                          <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-white leading-tight m-0">
                            {spot.title}
                          </h4>
                        </div>
                      </div>
                      <div className="p-3.5">
                        <p className="text-[12.5px] text-slate-600 leading-relaxed m-0">
                          {spot.desc}
                        </p>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lng}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#0d2c5c] py-2 text-[11px] font-bold uppercase tracking-wider !text-white no-underline hover:bg-[#143c7a] transition-colors"
                        >
                          <Navigation size={11} />
                          <span>Deschide GPS</span>
                        </a>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </motion.div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO DARK CTA ── */}
      <WaveDivider to="dark" variant="c" />

      <style>{`
        .leaflet-popup-content-wrapper {
          padding: 0;
          border-radius: 12px;
          overflow: hidden;
          background: transparent;
          box-shadow: none;
        }
        .leaflet-popup-content { margin: 0; width: auto !important; }
        .leaflet-popup-tip { display: none; }
        .custom-clean-marker { background: transparent; border: none; outline: none; }
      `}</style>
    </section>
  );
}
