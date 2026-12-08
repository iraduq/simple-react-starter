import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapPin,
  Navigation,
  Phone,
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
  Copy,
  Check,
  Zap,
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
  {
    icon: Waves,
    label: "Plajă privată Hotel Radu",
    time: "2 min · 150 m",
    coords: [44.2446, 28.6248] as [number, number],
    zoom: 16,
  },
  {
    icon: Compass,
    label: "Promenada & terase Mamaia",
    time: "3 min pe jos",
    coords: [44.2415, 28.6234] as [number, number],
    zoom: 15,
  },
  {
    icon: Car,
    label: "Centrul Constanței",
    time: "15 min auto",
    coords: [44.1792, 28.6499] as [number, number],
    zoom: 12,
  },
  {
    icon: Plane,
    label: "Aeroport M. Kogălniceanu",
    time: "25 min auto",
    coords: [44.3622, 28.4883] as [number, number],
    zoom: 11,
  },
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
  const [copied, setCopied] = useState(false);

  const recenter = () => {
    mapRef.current?.flyTo(HOTEL_COORDS, 15, { duration: 0.55 });
  };

  const handleCopyAddress = () => {
    navigator.clipboard
      ?.writeText("Strada Mării Nr. 123, Mamaia, Constanța")
      .catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
          {/* LEFT: BOUTIQUE CONCIERGE LOCATION CARD */}
          <div className="lg:col-span-5 flex flex-col justify-between overflow-hidden rounded-[28px] bg-white border border-slate-200/90 shadow-[0_24px_64px_-26px_rgba(19,52,102,0.18)]">
            <div>
              {/* Crisp Coastal Mini-Banner Header */}
              <div className="relative h-[138px] w-full overflow-hidden bg-[#0f2950]">
                <img
                  src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80"
                  alt="Plaja Mamaia – Hotel Radu"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/85 via-[#081c3b]/30 to-[#081c3b]/20" />

                {/* Top live status + GPS coordinates */}
                <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-[10.5px] font-bold text-[#0f2950] shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Recepție 24/7
                  </span>
                  <span className="rounded-full bg-[#081c3b]/65 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white/90 tabular-nums">
                    44.24°N · 28.62°E
                  </span>
                </div>

                {/* Bottom title over banner */}
                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-sky-200">
                      Hotel Radu · 3★ Mamaia
                    </span>
                    <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] mt-0.5 text-[18px] font-bold text-white leading-tight truncate m-0">
                      Strada Mării Nr. 123
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    title="Copiază adresa"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white text-white hover:text-[#0f2950] border border-white/25 backdrop-blur-md px-3 py-1.5 text-[11px] font-semibold transition-all cursor-pointer"
                  >
                    {copied ? <Check size={12.5} /> : <Copy size={12.5} />}
                    <span>{copied ? "Copiat" : "Copiază"}</span>
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-7">
                {/* Sleek arrival perks pills */}
                <div className="flex flex-wrap items-center gap-2 pb-5 border-b border-slate-100">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11.5px] font-semibold text-[#133466]">
                    <MapPin size={12} />
                    Constanța, Mamaia
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11.5px] font-semibold text-[#133466]">
                    <Car size={12} />
                    Parcare gratuită
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11.5px] font-semibold text-[#133466]">
                    <Zap size={12} />
                    Stații EV 22kW
                  </span>
                </div>

                {/* Interactive distances list (click to preview area on map) */}
                <div className="pt-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-400">
                      Distanțe utile
                    </span>
                    <button
                      type="button"
                      onClick={recenter}
                      className="text-[11px] font-semibold text-[#133466] hover:underline bg-transparent border-none p-0 cursor-pointer"
                    >
                      Centrează pe hotel
                    </button>
                  </div>

                  <ul className="space-y-1 m-0 p-0 list-none">
                    {NEARBY_POINTS.map(({ icon: Icon, label, time, coords, zoom }) => (
                      <li key={label}>
                        <button
                          type="button"
                          onClick={() =>
                            mapRef.current?.flyTo(coords, zoom, { duration: 0.7 })
                          }
                          className="group/row w-full flex items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 -mx-2.5 text-left bg-transparent hover:bg-slate-50 border-none transition-colors cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-3 font-medium text-[13.5px] text-slate-700 group-hover/row:text-[#0f2950] min-w-0">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 group-hover/row:bg-[#133466] text-[#133466] group-hover/row:text-white transition-colors">
                              <Icon size={14.5} />
                            </span>
                            <span className="truncate">{label}</span>
                          </span>
                          <span className="shrink-0 rounded-full bg-slate-100 group-hover/row:bg-[#133466]/10 px-2.5 py-1 text-[11.5px] font-semibold text-[#133466] tabular-nums">
                            {time}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Bottom Dual Actions */}
            <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-2 flex flex-col sm:flex-row gap-2.5">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${HOTEL_COORDS[0]},${HOTEL_COORDS[1]}`}
                target="_blank"
                rel="noreferrer"
                className="group flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#133466] hover:bg-[#1b4685] px-5 py-3.5 text-[13px] font-semibold text-white transition-all shadow-[0_14px_30px_-12px_rgba(19,52,102,0.45)] no-underline"
              >
                <Navigation size={14.5} />
                <span>Google Maps</span>
                <ArrowUpRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
              <a
                href="tel:+40721234567"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 hover:border-[#133466] bg-white hover:bg-slate-50 px-4 py-3.5 text-[13px] font-semibold text-[#0f2950] transition-all no-underline shrink-0"
              >
                <Phone size={14.5} className="text-[#133466]" />
                <span>Sună</span>
              </a>
            </div>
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
