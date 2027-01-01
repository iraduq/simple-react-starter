import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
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
  Zap,
  Sun,
  CloudSun,
  Cloud,
  Wind,
  Check,
  X,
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

const HOTEL_COORDS: [number, number] = [44.0605, 28.6347];

const NEARBY_POINTS = [
  {
    icon: Waves,
    label: "Plajă privată Hotel Radu",
    shortLabel: "Plajă privată",
    time: "2 min · 150 m",
    bearing: 75,
    cardinal: "E",
    coords: [44.0609, 28.6366] as [number, number],
    zoom: 16,
  },
  {
    icon: Compass,
    label: "Faleza & promenada Eforie Nord",
    shortLabel: "Faleza",
    time: "3 min pe jos",
    bearing: 155,
    cardinal: "SE",
    coords: [44.0582, 28.6362] as [number, number],
    zoom: 15,
  },
  {
    icon: Car,
    label: "Centrul Constanței",
    shortLabel: "Constanța",
    time: "18 min auto",
    bearing: 5,
    cardinal: "N",
    coords: [44.1792, 28.6499] as [number, number],
    zoom: 11,
  },
  {
    icon: Plane,
    label: "Aeroport M. Kogălniceanu",
    shortLabel: "Aeroport",
    time: "35 min auto",
    bearing: 340,
    cardinal: "NV",
    coords: [44.3622, 28.4883] as [number, number],
    zoom: 10,
  },
];

function createDestPin(label: string) {
  return L.divIcon({
    className: "hotel-clean-pin",
    html: `
      <div style="position:relative; display:flex; align-items:center; gap:6px; transform:translate(-14px, -14px);">
        <div style="position:relative; width:28px; height:28px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <span style="position:absolute; inset:-5px; border-radius:9999px; background:#0284c7; opacity:0.28; animation:hotelPulse 1.8s cubic-bezier(0,0,0.2,1) infinite;"></span>
          <div style="position:relative; width:22px; height:22px; border-radius:9999px; background:#0284c7; border:3px solid #ffffff; box-shadow:0 8px 20px -4px rgba(2,132,199,0.65);"></div>
        </div>
        <span style="background:#0f2950; color:#ffffff; font-family:'Plus Jakarta Sans',sans-serif; font-size:11px; font-weight:700; padding:4px 9px; border-radius:9999px; white-space:nowrap; box-shadow:0 10px 24px -6px rgba(8,28,59,0.45); border:1px solid rgba(255,255,255,0.25);">${label}</span>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

interface LiveWeather {
  temp: number;
  wind: number;
  code: number;
}

function weatherLabelRo(code: number): { text: string; kind: "sun" | "partly" | "cloud" } {
  if (code <= 1) return { text: "Cer senin", kind: "sun" };
  if (code <= 3) return { text: "Parțial senin", kind: "partly" };
  return { text: "Briză marină", kind: "cloud" };
}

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

function formatEforieClock(): string {
  try {
    return new Intl.DateTimeFormat("ro-RO", {
      timeZone: "Europe/Bucharest",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
  } catch {
    return "24/7";
  }
}

export default function InteractiveMap() {
  const reduced = useReducedMotion();
  const mapRef = useRef<LeafletMap | null>(null);
  const [viewMode, setViewMode] = useState<"map" | "satellite">("map");
  const [activePoint, setActivePoint] = useState<string | null>(null);
  const [compassBearing, setCompassBearing] = useState<number>(0);
  const [eforieTime, setEforieTime] = useState<string>(() => formatEforieClock());
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [weather, setWeather] = useState<LiveWeather | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setEforieTime(formatEforieClock()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=44.0605&longitude=28.6347&current=temperature_2m,wind_speed_10m,weather_code",
      { signal: ctrl.signal },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const cur = data?.current;
        if (cur && typeof cur.temperature_2m === "number") {
          setWeather({
            temp: Math.round(cur.temperature_2m),
            wind: Math.round(Number(cur.wind_speed_10m) || 0),
            code: Number(cur.weather_code) || 0,
          });
        }
      })
      .catch(() => {
        /* Fallback curat fără erori în consolă */
      });
    return () => ctrl.abort();
  }, []);

  const selectedPoint = useMemo(
    () => NEARBY_POINTS.find((p) => p.label === activePoint) ?? null,
    [activePoint],
  );

  const selectedDestIcon = useMemo(
    () => (selectedPoint ? createDestPin(selectedPoint.shortLabel) : null),
    [selectedPoint],
  );

  const selectDestination = (point: (typeof NEARBY_POINTS)[number]) => {
    setActivePoint(point.label);
    setCompassBearing(point.bearing);
    const map = mapRef.current;
    if (!map) return;
    const bounds = L.latLngBounds([HOTEL_COORDS, point.coords]);
    map.flyToBounds(bounds, {
      padding: [68, 68],
      maxZoom: point.zoom,
      duration: 0.75,
    });
  };

  const recenter = () => {
    setActivePoint(null);
    setCompassBearing(0);
    mapRef.current?.flyTo(HOTEL_COORDS, 15, { duration: 0.55 });
  };

  const copyGps = () => {
    void navigator.clipboard?.writeText("44.0605, 28.6347");
    setCopiedCoords(true);
    window.setTimeout(() => setCopiedCoords(false), 2000);
  };

  return (
    <section
      id="locatie"
      className="relative bg-white pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      <CoastalLightBackdrop idPrefix="homeMap" />

      {/* Interactive Nautical Compass Rose SVG — smoothly rotates toward the selected destination */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 220"
        fill="none"
        className="pointer-events-none absolute top-10 right-[4%] w-[180px] h-[180px] sm:w-[210px] sm:h-[210px] z-0 opacity-[0.22] hidden md:block"
      >
        <circle
          cx="110"
          cy="110"
          r="96"
          stroke="#0284c7"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />
        <circle cx="110" cy="110" r="72" stroke="#133466" strokeWidth="1" />
        <text x="110" y="25" textAnchor="middle" fill="#0f2950" fontSize="11" fontWeight="800">
          N
        </text>
        <motion.g
          style={{ originX: "110px", originY: "110px" }}
          animate={{ rotate: reduced ? 0 : compassBearing }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
        >
          <circle cx="110" cy="110" r="10" stroke="#0284c7" strokeWidth="1.4" />
          <path d="M110 30 L120 96 L110 110 L100 96 Z" fill="#0284c7" />
          <path
            d="M110 194 L120 124 L110 110 L100 124 Z"
            fill="#133466"
            opacity="0.45"
          />
          <path
            d="M26 110 L96 100 L110 110 L96 120 Z"
            fill="#133466"
            opacity="0.35"
          />
          <path
            d="M194 110 L124 100 L110 110 L124 120 Z"
            fill="#133466"
            opacity="0.35"
          />
        </motion.g>
      </svg>

      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* ── HEADER + LIVE COASTAL TELEMETRY PILL ── */}
        <div className="mb-7 sm:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-[620px] mx-auto sm:mx-0 text-center sm:text-left">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#0284c7]" />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#0369a1]">
                Locație & Împrejurimi
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.1rem)] font-extrabold text-[#132f57] leading-[1.08] tracking-[-0.03em] m-0">
              În inima stațiunii <span className="text-[#0284c7]">Eforie Nord</span>
            </h2>
            <p className="mt-3 text-[15px] text-slate-500 leading-relaxed m-0">
              Poziționat ideal între Marea Neagră și Lacul Techirghiol, cu acces
              direct către plaja privată și parcare securizată în incintă.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center lg:items-end gap-4">
            <div className="hidden xl:flex flex-col items-end select-none mr-1" aria-hidden="true">
              <span
                className="text-[22px] leading-none text-[#0f2950] -rotate-2"
                style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
              >
                Apasă o destinație pentru rută live
              </span>
              <svg width="58" height="20" viewBox="0 0 58 20" fill="none" className="mt-0.5 mr-3">
                <path
                  d="M4 4 C 22 4, 38 7, 50 16"
                  stroke="#0284c7"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                />
                <path
                  d="M44 16 L51 17 L49 10"
                  stroke="#0284c7"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="inline-flex items-center self-center lg:self-auto gap-3 rounded-full border border-sky-200/85 bg-white/90 px-4 py-2 text-[12px] font-semibold text-[#0f2950] shadow-[0_12px_28px_-16px_rgba(19,52,102,0.28)] backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span>Eforie Nord · {eforieTime}</span>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <span className="text-[#0284c7] font-bold">
                {selectedPoint
                  ? `Direcție: ${selectedPoint.bearing}° ${selectedPoint.cardinal}`
                  : "150 m de plajă"}
              </span>
            </div>
          </div>
        </div>

        {/* ── BALANCED EDITORIAL SPLIT (5 COLS INFO CARD + 7 COLS FRAMED MAP) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-stretch">
          {/* LEFT: BOUTIQUE CONCIERGE LOCATION CARD */}
          <div className="lg:col-span-5 flex flex-col justify-between overflow-hidden rounded-[28px] bg-white border border-slate-200/90 shadow-[0_24px_64px_-26px_rgba(19,52,102,0.18)]">
            <div>
              {/* Crisp Coastal Mini-Banner Header */}
              <div className="relative h-[112px] sm:h-[138px] w-full overflow-hidden bg-[#0f2950]">
                <img
                  src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80"
                  alt="Plaja Eforie Nord – Hotel Radu"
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
                  <button
                    type="button"
                    onClick={copyGps}
                    title="Copiază coordonatele GPS"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#081c3b]/70 hover:bg-[#0284c7] backdrop-blur-md border border-white/20 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white/95 tabular-nums transition-colors cursor-pointer"
                  >
                    {copiedCoords ? (
                      <>
                        <Check size={11} className="text-emerald-300" />
                        <span>GPS Copiat</span>
                      </>
                    ) : (
                      <span>44.06°N · 28.63°E</span>
                    )}
                  </button>
                </div>

                {/* Bottom title over banner */}
                <div className="absolute bottom-3.5 left-4 right-4">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-sky-200">
                    Hotel Radu · 3★ Eforie Nord
                  </span>
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] mt-0.5 text-[18px] font-bold text-white leading-tight truncate m-0">
                    Str. Falezei nr. 14
                  </h3>
                </div>
              </div>

              <div className="p-4 sm:p-7">
                {/* Sleek arrival perks pills */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2 pb-4 sm:pb-5 border-b border-slate-100">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 sm:px-3 py-1 text-[11px] sm:text-[11.5px] font-semibold text-[#133466]">
                    <MapPin size={12} />
                    Constanța, Eforie Nord
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 sm:px-3 py-1 text-[11px] sm:text-[11.5px] font-semibold text-[#133466]">
                    <Car size={12} />
                    Parcare gratuită
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 sm:px-3 py-1 text-[11px] sm:text-[11.5px] font-semibold text-[#133466]">
                    <Zap size={12} />
                    Stații EV 22kW
                  </span>
                </div>

                {/* Interactive distances list (click to preview area on map) */}
                <div className="pt-4 sm:pt-5">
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

                  <ul className="grid grid-cols-2 gap-2 sm:block sm:space-y-1 m-0 p-0 list-none">
                    {NEARBY_POINTS.map((point) => {
                      const { icon: Icon, label, time } = point;
                      const isActive = activePoint === label;
                      return (
                        <li key={label}>
                          <button
                            type="button"
                            onClick={() => selectDestination(point)}
                            className={`group/row w-full h-full flex flex-col sm:flex-row items-center justify-start sm:justify-between gap-2 sm:gap-3 rounded-2xl sm:rounded-xl px-2.5 py-3 sm:py-2.5 sm:-mx-2.5 text-center sm:text-left border border-solid transition-all cursor-pointer ${
                              isActive
                                ? "bg-[#eef6ff] border-[#0284c7]/40 shadow-2xs"
                                : "bg-slate-50 sm:bg-transparent hover:bg-slate-50 border-slate-100 sm:border-transparent"
                            }`}
                          >
                            <span className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-3 font-medium text-[12px] sm:text-[13.5px] leading-snug text-slate-700 group-hover/row:text-[#0f2950] min-w-0">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                  isActive
                                    ? "bg-[#0284c7] text-white"
                                    : "bg-white sm:bg-slate-100 group-hover/row:bg-[#133466] text-[#133466] group-hover/row:text-white"
                                }`}
                              >
                                <Icon size={14.5} />
                              </span>
                              <span className="sm:truncate">{label}</span>
                            </span>
                            <span
                              className={`mt-auto sm:mt-0 shrink-0 rounded-full px-2.5 py-1 text-[11px] sm:text-[11.5px] font-semibold tabular-nums transition-colors ${
                                isActive
                                  ? "bg-[#0f2950] text-white"
                                  : "bg-white sm:bg-slate-100 group-hover/row:bg-[#133466]/10 text-[#133466]"
                              }`}
                            >
                              {time}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>

            {/* Bottom Dual Actions */}
            <div className="px-4 sm:px-7 pb-4 sm:pb-7 pt-1 sm:pt-2 flex flex-row gap-2.5">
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
            <div className="w-full rounded-[28px] sm:rounded-[32px] bg-white p-2 sm:p-2.5 border border-slate-200/90 shadow-[0_28px_70px_-26px_rgba(19,52,102,0.22)]">
              <div className="relative h-[300px] sm:h-[480px] lg:h-full lg:min-h-[500px] w-full rounded-[24px] overflow-hidden bg-slate-100">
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
                          Hotel Radu Eforie Nord
                        </p>
                        <p className="mt-0.5 text-[12px] text-slate-500 m-0">
                          Str. Falezei nr. 14, Eforie Nord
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
                  {selectedPoint && selectedDestIcon && (
                    <>
                      <Polyline
                        positions={[HOTEL_COORDS, selectedPoint.coords]}
                        pathOptions={{
                          color: "#0284c7",
                          weight: 3.5,
                          dashArray: "8 8",
                          opacity: 0.9,
                          className: "hotel-route-dash",
                        }}
                      />
                      <Marker position={selectedPoint.coords} icon={selectedDestIcon} />
                    </>
                  )}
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

                {/* Bottom-left live Eforie Nord coastal weather HUD + active route banner */}
                <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-[400] flex flex-wrap items-end justify-between gap-2.5">
                  {weather && (
                    <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white/94 px-3.5 py-2 shadow-[0_14px_34px_-14px_rgba(8,28,59,0.35)] backdrop-blur-md">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7]">
                        {weatherLabelRo(weather.code).kind === "sun" ? (
                          <Sun size={16} />
                        ) : weatherLabelRo(weather.code).kind === "partly" ? (
                          <CloudSun size={16} />
                        ) : (
                          <Cloud size={16} />
                        )}
                      </span>
                      <div className="leading-tight">
                        <div className="flex items-center gap-2">
                          <span className="text-[13.5px] font-extrabold text-[#0f2950] tabular-nums">
                            {weather.temp}°C
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {weatherLabelRo(weather.code).text}
                          </span>
                        </div>
                        <span className="mt-0.5 inline-flex items-center gap-1 text-[10.5px] font-medium text-[#0284c7]">
                          <Wind size={10.5} />
                          Briză {weather.wind} km/h · Eforie Nord
                        </span>
                      </div>
                    </div>
                  )}

                  <AnimatePresence>
                    {selectedPoint && (
                      <motion.div
                        initial={reduced ? false : { opacity: 0, y: 12, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduced ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ type: "spring", stiffness: 280, damping: 24 }}
                        className="pointer-events-auto inline-flex items-center gap-3 rounded-2xl border border-white/20 bg-[#0f2950]/95 px-4 py-2.5 text-white shadow-[0_18px_40px_-14px_rgba(8,28,59,0.65)] backdrop-blur-md"
                      >
                        <div className="leading-tight">
                          <span className="block text-[9.5px] font-bold uppercase tracking-[0.18em] text-sky-300">
                            Rută de la Hotel Radu · {selectedPoint.bearing}° {selectedPoint.cardinal}
                          </span>
                          <span className="mt-0.5 block text-[12.5px] font-bold text-white">
                            {selectedPoint.label} ·{" "}
                            <span className="text-sky-200">{selectedPoint.time}</span>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={recenter}
                          aria-label="Închide ruta și centrează pe hotel"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white hover:text-[#0f2950] transition-colors border-none cursor-pointer"
                        >
                          <X size={13} />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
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
        @keyframes hotelRouteFlow {
          to { stroke-dashoffset: -32; }
        }
        .hotel-route-dash {
          animation: hotelRouteFlow 1.4s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .hotel-route-dash { animation: none; }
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
