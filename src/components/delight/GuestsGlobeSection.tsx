import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import MagneticSticker from "./MagneticSticker";

type LonLat = readonly [number, number];

/** Contururi grosiere de continente, doar pentru a decide unde apar punctele. */
const LAND: readonly (readonly LonLat[])[] = [
  [[-168, 66], [-140, 70], [-95, 72], [-65, 60], [-55, 48], [-72, 41], [-81, 25], [-97, 26], [-97, 17], [-83, 9], [-78, 8], [-92, 14], [-105, 20], [-117, 32], [-125, 42], [-125, 50], [-140, 60]],
  [[-78, 8], [-60, 10], [-50, 0], [-35, -6], [-40, -22], [-58, -38], [-66, -55], [-74, -50], [-72, -30], [-81, -5]],
  [[-10, 36], [-9, 43], [-2, 48], [5, 52], [10, 57], [20, 60], [30, 70], [60, 70], [100, 78], [140, 72], [180, 68], [170, 60], [140, 52], [142, 40], [122, 30], [122, 22], [108, 10], [100, 2], [98, 16], [90, 22], [80, 10], [72, 20], [58, 24], [56, 26], [48, 30], [35, 35], [28, 41], [22, 37], [15, 38], [8, 44], [3, 43]],
  [[35, 30], [34, 28], [43, 13], [52, 16], [59, 22], [56, 26], [48, 30]],
  [[-6, 50], [-3, 58], [-5, 58], [1, 52]],
  [[-17, 21], [-10, 35], [10, 37], [32, 31], [35, 28], [43, 12], [51, 12], [40, -5], [40, -15], [35, -25], [20, -35], [12, -18], [9, -1], [8, 5], [-8, 4], [-17, 14]],
  [[114, -22], [130, -12], [142, -11], [153, -27], [146, -39], [135, -35], [115, -34]],
];

function inPolygon(lon: number, lat: number, poly: readonly LonLat[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/** Puncte (lon, lat în radiani) doar pe uscat, calculate o singură dată. */
const DOTS: readonly LonLat[] = (() => {
  const out: LonLat[] = [];
  for (let lat = -58; lat <= 80; lat += 3) {
    const step = 3 / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    for (let lon = -180; lon < 180; lon += step) {
      if (LAND.some((p) => inPolygon(lon, lat, p))) {
        out.push([(lon * Math.PI) / 180, (lat * Math.PI) / 180]);
      }
    }
  }
  return out;
})();

const PINS = [
  { city: "București", tag: "BU", lon: 26.1, lat: 44.4 },
  { city: "Cluj", tag: "CJ", lon: 23.6, lat: 46.8 },
  { city: "Timișoara", tag: "TM", lon: 21.2, lat: 45.75 },
  { city: "Viena", tag: "VI", lon: 16.4, lat: 48.2 },
  { city: "München", tag: "MU", lon: 11.6, lat: 48.1 },
  { city: "Milano", tag: "MI", lon: 9.2, lat: 45.5 },
] as const;

const TILT = (38 * Math.PI) / 180;
const BASE_LON = 18;

function project(lon: number, lat: number, rot: number) {
  const l = lon - rot;
  const cl = Math.cos(lat);
  const x = cl * Math.sin(l);
  const y = Math.cos(TILT) * Math.sin(lat) - Math.sin(TILT) * cl * Math.cos(l);
  const z = Math.sin(TILT) * Math.sin(lat) + Math.cos(TILT) * cl * Math.cos(l);
  return { x, y, z };
}

function Globe({ reduce }: { reduce: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let size = 0;
    let raf = 0;
    let visible = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      size = wrap.clientWidth;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.height = `${size}px`;
    };

    const draw = (t: number) => {
      const r = size * 0.42;
      const cx = size / 2;
      const cy = size / 2;
      const rot = ((BASE_LON + (reduce ? 0 : 34 * Math.sin(t / 9000))) * Math.PI) / 180;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const sea = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
      sea.addColorStop(0, "#eef6ff");
      sea.addColorStop(1, "#cce3f9");
      ctx.fillStyle = sea;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      for (const [lon, lat] of DOTS) {
        const p = project(lon, lat, rot);
        if (p.z <= 0) continue;
        ctx.fillStyle = p.z > 0.55 ? "#0f2950" : "#0284c7";
        ctx.globalAlpha = 0.35 + p.z * 0.65;
        ctx.beginPath();
        ctx.arc(cx + p.x * r, cy - p.y * r, 1 + p.z * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const active = reduce ? 0 : Math.floor(t / 1800) % PINS.length;
      PINS.forEach((pin, i) => {
        const p = project((pin.lon * Math.PI) / 180, (pin.lat * Math.PI) / 180, rot);
        if (p.z <= 0.12) return;
        const px = cx + p.x * r;
        const py = cy - p.y * r;
        const isActive = i === active;
        const phase = reduce ? 0.4 : (t / 1800) % 1;

        if (isActive) {
          ctx.strokeStyle = "#0284c7";
          ctx.globalAlpha = (1 - phase) * 0.6;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(px, py, 9 + phase * 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px, py, isActive ? 5.5 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0284c7";
        ctx.beginPath();
        ctx.arc(px, py, isActive ? 3.8 : 3, 0, Math.PI * 2);
        ctx.fill();

        if (isActive) {
          // bulă cu inițiale și oraș, desenată deasupra pin-ului
          const label = `${pin.tag} · ${pin.city}`;
          ctx.font = "700 11px 'Plus Jakarta Sans', sans-serif";
          const w = ctx.measureText(label).width + 16;
          const bx = Math.min(Math.max(px - w / 2, 4), size - w - 4);
          const by = py - 34;
          ctx.fillStyle = "#0f2950";
          ctx.beginPath();
          ctx.roundRect(bx, by, w, 22, 11);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(px - 4, by + 22);
          ctx.lineTo(px, by + 28);
          ctx.lineTo(px + 4, by + 22);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, bx + w / 2, by + 11.5);
        }
      });
    };

    const loop = (t: number) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(0);
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(wrap);

    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [reduce]);

  return (
    <div ref={wrapRef} className="w-full">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Glob cu orașele din care vin oaspeții: București, Cluj, Timișoara, Viena, München și Milano"
        className="block w-full"
      />
    </div>
  );
}

const STATS = [
  { value: "2.400+", label: "oaspeți" },
  { value: "4.9★", label: "evaluare" },
  { value: "12", label: "țări" },
];

export default function GuestsGlobeSection() {
  const reduce = useReducedMotion() ?? false;

  return (
    <section className="relative overflow-x-clip bg-white px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mb-4 inline-flex items-center gap-3">
            <span className="h-px w-8 bg-[#0284c7]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#0369a1]">
              Comunitatea Hotel Radu
            </span>
          </div>
          <h2 className="m-0 text-[clamp(1.75rem,6vw,2.8rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#132f57]">
            Oaspeți veniți din toată lumea
          </h2>
          <p className="mt-4 max-w-[480px] text-[15px] leading-[1.7] text-slate-600">
            De la București și Cluj până la Viena și Milano, mulți dintre oaspeții noștri se
            întorc an de an pe litoral. Vin pentru mare, rămân pentru liniștea de la Eforie Nord
            și ne scriu în fiecare vară când își planifică vacanța.
          </p>
          <dl className="mt-8 grid max-w-[460px] grid-cols-3 gap-3 sm:gap-5">
            {STATS.map((s) => (
              <div key={s.label} className="border-l-2 border-[#cce3f9] pl-3">
                <dt className="sr-only">{s.label}</dt>
                <dd className="m-0 text-[22px] font-extrabold tracking-tight text-[#0f2950] sm:text-[26px]">
                  {s.value}
                </dd>
                <p className="m-0 text-[12px] text-slate-500">{s.label}</p>
              </div>
            ))}
          </dl>
        </motion.div>

        <motion.div
          className="relative mx-auto w-full max-w-[520px] rounded-[28px] border border-slate-200/80 bg-[#f5f8fc] px-4 pb-6 pt-2 shadow-[0_24px_60px_-34px_rgba(8,28,59,0.3)]"
          initial={reduce ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <svg viewBox="0 0 400 84" className="block w-full" aria-hidden="true">
            <defs>
              <path id="guests-arc" d="M 24 74 Q 200 -8 376 74" />
            </defs>
            <text
              fill="#0284c7"
              fontSize="30"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 600 }}
            >
              <textPath href="#guests-arc" startOffset="50%" textAnchor="middle">
                Oaspeți din toată lumea
              </textPath>
            </text>
            <motion.path
              d="M172 76 q7 -9 14 0 t14 0 t14 0 t14 0"
              fill="none"
              stroke="#0284c7"
              strokeWidth="2"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </svg>
          <Globe reduce={reduce} />
          <MagneticSticker to="/camere" className="absolute -bottom-5 -left-2 sm:-left-5" />
        </motion.div>
      </div>
    </section>
  );
}
