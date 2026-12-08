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
  ArrowUpRight,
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

const NEARBY_POINTS = [
  { icon: Waves, label: "Plajă privată Hotel Radu", time: "2 min · 150 m" },
  { icon: Compass, label: "Promenada & terase Mamaia", time: "3 min pe jos" },
  { icon: Car, label: "Centrul Constanței", time: "15 min auto" },
  { icon: Plane, label: "Aeroport M. Kogălniceanu", time: "25 min auto" },
];

const hotelPin = L.divIcon({
  className: "hotel-clean-pin",
  html: `
    <div style="position:relative; width:44px; height:44px; display:flex; align-items:center; justify-content:center;">
      <span style="position:absolute; inset:-6px; border-radius:9999px; background:#133466; opacity:0.25; animation:hotelPulse 2.2s cubic-bezier(0,0,0.2,1) infinite;"></span>
      <div style="
        position:relative;
        width:40px;
        height:40px;
        border-radius:9999px;
        background:#133466;
        border:3px solid #ffffff;
        box-shadow:0 10px 24px -4px rgba(19,52,102,0.5);
        display:flex;
        align-items:center;
        justify-content:center;
        color:#ffffff;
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

      {/* Delicate Nautical Compass Rose SVG watermark top-right */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 220"
        fill="none"
        className="pointer-events-none absolute top-10 right-[4%] w-[180px] h-[180px] sm:w-[210px] sm:h-[210px] z-0 opacity-[0.14] hidden md:block"
      >
        <circle
          cx="110"
          cy="110"
          r="96"
          stroke="#c69a3f"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle cx="110" cy="110" r="72" stroke="#133466" strokeWidth="0.9" />
        <circle cx="110" cy="110" r="10" stroke="#c69a3f" strokeWidth="1.2" />
        <path d="M110 8 L120 96 L110 110 L100 96 Z" fill="#c69a3f" />
        <path
          d="M110 212 L120 124 L110 110 L100 124 Z"
          fill="#133466"
          opacity="0.45"
        />
        <path
          d="M8 110 L96 100 L110 110 L96 120 Z"
          fill="#133466"
          opacity="0.45"
        />
        <path
          d="M212 110 L124 100 L110 110 L124 120 Z"
          fill="#133466"
          opacity="0.45"
        />
      </svg>

      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── HEADER ── */}
        <div className="mb-10 sm:mb-12 max-w-[620px]">
          <div className="inline-flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-[#c69a3f]" />
            <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#9c7624]">
              Locație & Împrejurimi
            </span>
          </div>
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.1rem)] font-extrabold text-[#132f57] leading-[1.08] tracking-[-0.03em] m-0">
            În inima stațiunii <span className="text-[#c69a3f]">Mamaia</span>
          </h2>
          <p className="mt-3 text-[15px] text-slate-500 leading-relaxed m-0">
            Poziționat ideal între Marea Neagră și Lacul Siutghiol, cu acces
            direct către plaja privată și parcare securizată în incintă.
          </p>
        </div>

        {/* ── BALANCED EDITORIAL SPLIT (5 COLS INFO CARD + 7 COLS FRAMED MAP) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-stretch">
          {/* LEFT: CRISP PURE-WHITE LOCATION & PROXIMITY CARD */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-[28px] bg-white border border-slate-200/90 p-6 sm:p-8 shadow-[0_24px_60px_-26px_rgba(19,52,102,0.16)]">
            <div>
              {/* Address & Contact header */}
              <div className="flex items-start gap-3.5 pb-6 border-b border-slate-100">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#133466] text-white shadow-sm">
                  <MapPin size={19} />
                </span>
                <div className="min-w-0">
                  <span className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    Hotel Radu · 3★
                  </span>
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] mt-0.5 text-[17px] font-bold text-[#0f2950] leading-snug m-0">
                    Strada Mării Nr. 123, Mamaia
                  </h3>
                  <p className="mt-1 text-[13px] text-slate-500 m-0">
                    Constanța, România · Parcare privată gratuită
                  </p>
                </div>
              </div>

              {/* Quick direct info row */}
              <div className="grid grid-cols-2 gap-3 py-5 border-b border-slate-100">
                <div className="rounded-xl bg-slate-50/90 border border-slate-200/75 px-3.5 py-3">
                  <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    <Clock size={12} className="text-[#133466]" />
                    Recepție
                  </span>
                  <span className="mt-1 block text-[13.5px] font-bold text-[#0f2950]">
                    Non-stop 24/7
                  </span>
                </div>
                <a
                  href="tel:+40721234567"
                  className="rounded-xl bg-slate-50/90 hover:bg-slate-100/80 border border-slate-200/75 px-3.5 py-3 transition no-underline"
                >
                  <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    <Phone size={12} className="text-[#133466]" />
                    Telefon
                  </span>
                  <span className="mt-1 block text-[13.5px] font-bold text-[#0f2950] tabular-nums">
                    +40 721 234 567
                  </span>
                </a>
              </div>

              {/* Clean editorial distances list */}
              <div className="py-5">
                <span className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-3.5">
                  Distanțe utile
                </span>
                <ul className="space-y-3 m-0 p-0 list-none">
                  {NEARBY_POINTS.map(({ icon: Icon, label, time }) => (
                    <li
                      key={label}
                      className="flex items-center justify-between gap-3 text-[13.5px]"
                    >
                      <span className="inline-flex items-center gap-2.5 font-medium text-slate-700 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#133466]">
                          <Icon size={14} />
                        </span>
                        <span className="truncate">{label}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#133466] tabular-nums">
                        {time}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom CTA */}
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${HOTEL_COORDS[0]},${HOTEL_COORDS[1]}`}
              target="_blank"
              rel="noreferrer"
              className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#133466] hover:bg-[#1b4685] px-5 py-3.5 text-[13px] font-semibold text-white transition-all shadow-[0_14px_30px_-12px_rgba(19,52,102,0.45)] no-underline"
            >
              <Navigation size={14.5} />
              <span>Deschide traseul în Google Maps</span>
              <ArrowUpRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </div>

          {/* RIGHT: SCULPTED WHITE-MATTED MAP WITH SOFT FEATHERED EDGES */}
          <div className="lg:col-span-7 flex">
            <div className="w-full rounded-[32px] bg-white p-2.5 border border-slate-200/90 shadow-[0_28px_70px_-26px_rgba(19,52,102,0.22)]">
              <div className="relative h-[420px] sm:h-[480px] lg:h-full lg:min-h-[500px] w-full rounded-[24px] overflow-hidden bg-slate-100">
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
                        <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                          Hotel 3★ · 150 m de plajă
                        </span>
                        <p className="mt-1 text-[15px] font-bold text-[#0f2950] m-0">
                          Hotel Radu Mamaia
                        </p>
                        <p className="mt-0.5 text-[12px] text-slate-500 m-0">
                          Strada Mării Nr. 123, Mamaia
                        </p>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${HOTEL_COORDS[0]},${HOTEL_COORDS[1]}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#133466] py-2 text-[11px] font-semibold !text-white no-underline hover:bg-[#1b4685] transition-colors"
                        >
                          <Navigation size={11} />
                          <span>Navighează cu GPS</span>
                        </a>
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>

                {/* Soft feathered inner vignette so map edges blend gently instead of cutting abruptly */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[300] rounded-[24px] shadow-[inset_0_0_36px_rgba(255,255,255,0.65)] ring-1 ring-inset ring-slate-900/[0.06]"
                />

                {/* Top-left crisp white Map / Satellite pill */}
                <div className="absolute top-4 left-4 z-[400] inline-flex items-center rounded-xl bg-white/95 backdrop-blur-md p-1 border border-slate-200/90 shadow-md">
                  <button
                    type="button"
                    onClick={() => setViewMode("map")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer border-none ${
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
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer border-none ${
                      viewMode === "satellite"
                        ? "bg-[#133466] text-white shadow-xs"
                        : "bg-transparent text-slate-600 hover:text-[#132f57]"
                    }`}
                  >
                    <Layers size={13} />
                    <span>Satelit</span>
                  </button>
                </div>

                {/* Top-right zoom & recenter controls */}
                <div className="absolute top-4 right-4 z-[400] flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => mapRef.current?.zoomIn()}
                    aria-label="Mărește harta"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/90 text-[#132f57] shadow-md transition hover:bg-[#133466] hover:text-white cursor-pointer"
                  >
                    <Plus size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => mapRef.current?.zoomOut()}
                    aria-label="Micșorează harta"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/90 text-[#132f57] shadow-md transition hover:bg-[#133466] hover:text-white cursor-pointer"
                  >
                    <Minus size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={recenter}
                    title="Centrează pe Hotel Radu"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#133466] text-white shadow-md transition hover:bg-[#1b4685] cursor-pointer"
                  >
                    <Crosshair size={15} />
                  </button>
                </div>
              </div>
            </div>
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
