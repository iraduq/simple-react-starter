import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapPin,
  Navigation,
  Phone,
  Clock,
  Plus,
  Minus,
  Crosshair,
  Layers,
  Map as MapIcon,
  Waves,
  Compass,
  Car,
  Plane,
} from "lucide-react";
import WaveDivider from "./WaveDivider";
import CoastalLightBackdrop from "./CoastalLightBackdrop";

function MapResizeFix() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
      map.setView(HOTEL_COORDS, 15, { animate: false });
    }, 250);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

const HOTEL_COORDS: [number, number] = [44.2442, 28.6228];

const hotelPin = L.divIcon({
  className: "hotel-clean-pin",
  html: `
    <div style="position:relative; width:44px; height:44px; display:flex; align-items:center; justify-content:center;">
      <span style="position:absolute; inset:-6px; border-radius:9999px; background:#c69a3f; opacity:0.28; animation:hotelPulse 2.2s cubic-bezier(0,0,0.2,1) infinite;"></span>
      <div style="
        position:relative;
        width:40px;
        height:40px;
        border-radius:9999px;
        background:#081c3b;
        border:3px solid #ffffff;
        box-shadow:0 10px 24px -4px rgba(8,28,59,0.5);
        display:flex;
        align-items:center;
        justify-content:center;
        color:#e2be70;
        font-family:'Plus Jakarta Sans',sans-serif;
        font-size:12px;
        font-weight:800;
        letter-spacing:-0.02em;
        cursor:pointer;
      ">HR</div>
    </div>
  `,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  popupAnchor: [0, -24],
});

export default function InteractiveMap() {
  const mapRef = useRef<LeafletMap | null>(null);
  const [viewMode, setViewMode] = useState<"map" | "satellite">("map");

  const recenter = () => {
    mapRef.current?.flyTo(HOTEL_COORDS, 15, { duration: 0.55 });
  };

  return (
    <section
      id="locatie"
      className="relative bg-white pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      <CoastalLightBackdrop idPrefix="homeMap" />

      {/* Bespoke Nautical Compass Rose SVG watermark top-right */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 220"
        fill="none"
        className="pointer-events-none absolute top-10 right-[4%] w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] z-0 opacity-[0.16] hidden md:block"
      >
        <circle cx="110" cy="110" r="96" stroke="#c69a3f" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="110" cy="110" r="72" stroke="#133466" strokeWidth="0.9" />
        <circle cx="110" cy="110" r="10" stroke="#c69a3f" strokeWidth="1.2" />
        <path d="M110 8 L120 96 L110 110 L100 96 Z" fill="#c69a3f" />
        <path d="M110 212 L120 124 L110 110 L100 124 Z" fill="#133466" opacity="0.45" />
        <path d="M8 110 L96 100 L110 110 L96 120 Z" fill="#133466" opacity="0.45" />
        <path d="M212 110 L124 100 L110 110 L124 120 Z" fill="#133466" opacity="0.45" />
        <path d="M40 40 L98 98 M180 40 L122 98 M40 180 L98 122 M180 180 L122 122" stroke="#c69a3f" strokeWidth="0.9" opacity="0.6" />
      </svg>

      {/* Subtle decorative location coordinates badge bottom-left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-36 left-8 z-0 hidden xl:flex items-center gap-3 text-[11px] font-bold tracking-[0.26em] uppercase text-[#133466]/15 select-none"
      >
        <span>44°14&apos;39&quot;N</span>
        <span className="h-px w-8 bg-[#c69a3f]/30" />
        <span>28°37&apos;22&quot;E</span>
      </div>

      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── HEADER ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-[600px]">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#c69a3f]" />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#9c7624]">
                Locație & Împrejurimi
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.1rem)] font-extrabold text-[#132f57] leading-[1.08] tracking-[-0.03em] m-0">
              În inima stațiunii{" "}
              <span className="text-[#c69a3f]">Mamaia</span>
            </h2>
            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#132f57]">
                <MapPin size={14} className="text-[#c69a3f]" />
                Strada Mării Nr. 123, Mamaia, Constanța
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13.5} className="text-[#c69a3f]" />
                Recepție 24/7
              </span>
              <a
                href="tel:+40721234567"
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#132f57] no-underline font-medium"
              >
                <Phone size={13.5} className="text-[#c69a3f]" />
                +40 721 234 567
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Clean Map / Satellite Switcher outside the map canvas */}
            <div className="inline-flex items-center rounded-xl bg-slate-100/90 p-1 border border-slate-200/80">
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer border-none ${
                  viewMode === "map"
                    ? "bg-[#133466] text-white shadow-xs"
                    : "bg-transparent text-slate-600 hover:text-[#132f57]"
                }`}
              >
                <MapIcon size={13} />
                <span>Hartă</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("satellite")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer border-none ${
                  viewMode === "satellite"
                    ? "bg-[#133466] text-white shadow-xs"
                    : "bg-transparent text-slate-600 hover:text-[#132f57]"
                }`}
              >
                <Layers size={13} />
                <span>Satelit</span>
              </button>
            </div>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${HOTEL_COORDS[0]},${HOTEL_COORDS[1]}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#133466] px-5 py-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1b4685] shadow-xs no-underline"
            >
              <Navigation size={13.5} className="text-[#e2be70]" />
              <span>Deschide în Google Maps</span>
            </a>
          </div>
        </div>

        {/* ── CLEAN, UNOBSTRUCTED, 100% FREE INTERACTIVE MAP (ZERO API KEY) ── */}
        <div className="relative h-[460px] sm:h-[520px] w-full rounded-[28px] overflow-hidden border border-slate-200/90 shadow-[0_24px_60px_-22px_rgba(19,52,102,0.2)] bg-slate-100">
          <MapContainer
            center={HOTEL_COORDS}
            zoom={15}
            zoomControl={false}
            scrollWheelZoom={false}
            style={{ height: "100%", width: "100%", zIndex: 0 }}
            ref={mapRef}
          >
            <MapResizeFix />
            {viewMode === "satellite" ? (
              <>
                <TileLayer
                  key="esri-imagery"
                  attribution="Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics"
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                />
                <TileLayer
                  key="esri-labels"
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                />
              </>
            ) : (
              <TileLayer
                key="esri-street"
                attribution="Tiles &copy; Esri"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
              />
            )}
            <Marker position={HOTEL_COORDS} icon={hotelPin}>
              <Popup closeButton={false} offset={[0, -4]}>
                <div className="w-[220px] p-3.5 rounded-xl bg-white shadow-xl border border-slate-200/90 font-sans">
                  <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#9c7624]">
                    Hotel 3★ · 150 m de plajă
                  </span>
                  <p className="mt-1 text-[15px] font-extrabold text-[#081c3b] m-0">
                    Hotel Radu Mamaia
                  </p>
                  <p className="mt-0.5 text-[12px] text-slate-500 m-0">
                    Strada Mării Nr. 123, Mamaia
                  </p>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${HOTEL_COORDS[0]},${HOTEL_COORDS[1]}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#081c3b] py-2 text-[11px] font-bold !text-white no-underline hover:bg-[#143c7a] transition-colors"
                  >
                    <Navigation size={11} className="text-[#e2be70]" />
                    <span>Navighează cu GPS</span>
                  </a>
                </div>
              </Popup>
            </Marker>
          </MapContainer>

          {/* Minimal top-right zoom & recenter controls */}
          <div className="absolute top-4 right-4 z-[400] flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Mărește harta"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/90 text-[#081c3b] shadow-md transition hover:bg-[#081c3b] hover:text-white cursor-pointer"
            >
              <Plus size={15} />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Micșorează harta"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/90 text-[#081c3b] shadow-md transition hover:bg-[#081c3b] hover:text-white cursor-pointer"
            >
              <Minus size={15} />
            </button>
            <button
              type="button"
              onClick={recenter}
              title="Centrează pe Hotel Radu"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#133466] text-[#e2be70] shadow-md transition hover:bg-[#1b4685] cursor-pointer"
            >
              <Crosshair size={15} />
            </button>
          </div>
        </div>

        {/* ── SLEEK UNIFIED PROXIMITY & DISTANCES BAR ── */}
        <div className="relative mt-6 overflow-hidden rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/85 shadow-[0_16px_42px_-24px_rgba(19,52,102,0.18)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#c69a3f]/55 to-transparent"
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-100">
            {[
              {
                icon: Waves,
                title: "Plajă privată",
                sub: "2 min · 150 m de hotel",
              },
              {
                icon: Compass,
                title: "Promenada Mamaia",
                sub: "3 min · Terase & restaurante",
              },
              {
                icon: Car,
                title: "Centrul Constanței",
                sub: "15 min cu mașina",
              },
              {
                icon: Plane,
                title: "Aeroport Kogălniceanu",
                sub: "25 min · Transfer la cerere",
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
      </div>

      {/* ── FLUID WAVE TRANSITION INTO DARK FOOTER ── */}
      <WaveDivider to="dark" variant="c" />

      <style>{`
        @keyframes hotelPulse {
          0% { transform: scale(0.85); opacity: 0.45; }
          100% { transform: scale(1.75); opacity: 0; }
        }
        .hotel-clean-pin {
          background: transparent;
          border: none;
          outline: none;
        }
        .leaflet-popup-content-wrapper {
          padding: 0;
          border-radius: 12px;
          overflow: hidden;
          background: transparent;
          box-shadow: none;
        }
        .leaflet-popup-content { margin: 0; width: auto !important; }
        .leaflet-popup-tip { display: none; }
      `}</style>
    </section>
  );
}
