/**
 * Mic constructor de animații Lottie (Bodymovin 5.9) folosit de scene și de iconițe.
 * Coordonatele sunt în pixeli pe canvasul animației. Primul layer din listă e desenat deasupra,
 * iar într-un grup primul element e desenat deasupra.
 */

export type RGBA = [number, number, number, number];
export type V2 = [number, number];
export type Ease = "ease" | "linear" | "hold" | "out" | "in" | "back";
export type Anim = { a: 1; k: unknown[] };
export type KF<T> = [number, T] | [number, T, Ease];

function hex(h: string, alpha = 1): RGBA {
  const n = parseInt(h.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, alpha];
}

/** Paletă vioaie, modernă și colorată (fără fundaluri bleumarin închise). */
export const P = {
  // Contururi calde și plăcute (în loc de bleumarinul site-ului)
  navyDeep: hex("#2d1b4e"),
  navy: hex("#312e81"),
  navy2: hex("#6366f1"),
  navy3: hex("#818cf8"),
  navy4: hex("#a5b4fc"),
  // Tonuri calde de aur, mango și galben solar
  gold: hex("#f59e0b"),
  goldLight: hex("#fbbf24"),
  goldBright: hex("#facc15"),
  goldPale: hex("#fef08a"),
  sand: hex("#fde68a"),
  cream: hex("#fffbeb"),
  white: hex("#ffffff"),
  face: hex("#fcd34d"),
  skin: hex("#fdba74"),
  // Culori vibrante și vesele pentru scene și iconițe
  yolk: hex("#ff7a00"),
  yolkGlow: hex("#ffd000"),
  flameYellow: hex("#ffee32"),
  flameOrange: hex("#ff6d00"),
  flameRed: hex("#ff2a55"),
  panMetal: hex("#334155"),
  panRim: hex("#64748b"),
  panHandle: hex("#ea580c"),
  emerald: hex("#10b981"),
  emeraldSoft: hex("#6ee7b7"),
  skyBlue: hex("#06b6d4"),
  seaBlue: hex("#0ea5e9"),
  palmGreen: hex("#059669"),
  coral: hex("#ff5a5f"),
  scooterRed: hex("#ff2a55"),
  violet: hex("#8b5cf6"),
  violetSoft: hex("#ddd6fe"),
  magenta: hex("#ec4899"),
  // Fundaluri pastel luminoase și vesele pentru cele 6 scene
  bgPeach: hex("#fff7ed"),
  bgPeachAccent: hex("#ffedd5"),
  bgMint: hex("#f0fdf4"),
  bgMintAccent: hex("#dcfce7"),
  bgSunny: hex("#fefce8"),
  bgSunnyAccent: hex("#fef08a"),
  bgRose: hex("#fdf2f8"),
  bgRoseAccent: hex("#fce7f3"),
  bgAqua: hex("#ecfeff"),
  bgAquaAccent: hex("#cffafe"),
  bgLavender: hex("#f5f3ff"),
  bgLavenderAccent: hex("#ede9fe"),
};

const RAW_EASES: Record<Exclude<Ease, "hold">, { ox: number; oy: number; ix: number; iy: number }> = {
  ease: { ox: 0.42, oy: 0, ix: 0.58, iy: 1 },
  linear: { ox: 0, oy: 0, ix: 1, iy: 1 },
  out: { ox: 0.16, oy: 0.9, ix: 0.38, iy: 1 },
  in: { ox: 0.55, oy: 0, ix: 0.85, iy: 0.3 },
  back: { ox: 0.34, oy: 1.4, ix: 0.64, iy: 1 },
};

function easeForDim(e: Exclude<Ease, "hold">, dim: number) {
  const b = RAW_EASES[e] ?? RAW_EASES.ease;
  if (dim <= 1) {
    return {
      o: { x: [b.ox], y: [b.oy] },
      i: { x: [b.ix], y: [b.iy] },
    };
  }
  return {
    o: { x: Array(dim).fill(b.ox), y: Array(dim).fill(b.oy) },
    i: { x: Array(dim).fill(b.ix), y: Array(dim).fill(b.iy) },
  };
}

function keys(frames: Array<KF<number[]>>, def: Ease): Anim {
  const sorted = [...frames].sort((a, b) => a[0] - b[0]);
  return {
    a: 1,
    k: sorted.map((f, i) => {
      const [t, s] = f;
      if (i === sorted.length - 1) return { t, s };
      const e = f[2] ?? def;
      if (e === "hold") return { t, s, h: 1 };
      return { t, s, ...easeForDim(e, s.length) };
    }),
  };
}

const mapKF = <A, B>(f: Array<KF<A>>, fn: (v: A) => B): Array<KF<B>> =>
  f.map((k) => (k.length === 3 ? [k[0], fn(k[1]), k[2]] : [k[0], fn(k[1])]));

/** Valoare scalară animată (rotație, opacitate, trim). */
export const k1 = (f: Array<KF<number>>, e: Ease = "ease") => keys(mapKF(f, (v) => [v]), e);
/** Poziție animată. */
export const kp = (f: Array<KF<V2>>, e: Ease = "ease") => keys(mapKF(f, ([x, y]) => [x, y, 0]), e);
/** Scară uniformă animată, în procente. */
export const ks = (f: Array<KF<number>>, e: Ease = "ease") => keys(mapKF(f, (v) => [v, v, 100]), e);
/** Scară pe X și Y, în procente. */
export const ks2 = (f: Array<KF<V2>>, e: Ease = "ease") => keys(mapKF(f, ([x, y]) => [x, y, 100]), e);

/** Repetă keyframe-urile unui ciclu (rel < period) pe toată durata animației, fără sacadare la capete. */
export function cycle<T>(total: number, period: number, phase: number, pts: Array<KF<T>>): Array<KF<T>> {
  const out: Array<KF<T>> = [];
  const seen = new Set<number>();
  const normPhase = ((phase % period) + period) % period;
  for (let start = normPhase - period; start <= total + period; start += period) {
    for (const k of pts) {
      const t = Math.round((start + k[0]) * 100) / 100;
      if (t < -period || t > total + period || seen.has(t)) continue;
      seen.add(t);
      out.push(k.length === 3 ? [t, k[1], k[2]] : [t, k[1]]);
    }
  }
  return out;
}

/* ── forme ─────────────────────────────────────────────────── */

export const el = (x: number, y: number, w: number, h = w) => ({
  ty: "el",
  d: 1,
  p: { a: 0, k: [x, y] },
  s: { a: 0, k: [w, h] },
  nm: "Ellipse",
});

export const rc = (x: number, y: number, w: number, h: number, r = 0) => ({
  ty: "rc",
  d: 1,
  p: { a: 0, k: [x, y] },
  s: { a: 0, k: [w, h] },
  r: { a: 0, k: r },
  nm: "Rect",
});

/** Stea (pt colțuri). Rotația 0 pune un colț în sus. */
export const star = (x: number, y: number, outer: number, inner = outer * 0.45, pt = 5, rot = 0) => ({
  ty: "sr",
  sy: 1,
  d: 1,
  pt: { a: 0, k: pt },
  p: { a: 0, k: [x, y] },
  r: { a: 0, k: rot },
  ir: { a: 0, k: inner },
  is: { a: 0, k: 0 },
  or: { a: 0, k: outer },
  os: { a: 0, k: 0 },
  nm: "Star",
});

export type Smooth = number | number[];

function shapeData(pts: V2[], closed: boolean, smoothing: Smooth) {
  const n = pts.length;
  const inT: V2[] = [];
  const outT: V2[] = [];
  for (let i = 0; i < n; i++) {
    const smooth = Array.isArray(smoothing) ? (smoothing[i] ?? 0) : smoothing;
    if (!smooth || (!closed && (i === 0 || i === n - 1))) {
      inT.push([0, 0]);
      outT.push([0, 0]);
      continue;
    }
    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    const dx = ((next[0] - prev[0]) * smooth) / 2;
    const dy = ((next[1] - prev[1]) * smooth) / 2;
    outT.push([dx, dy]);
    inT.push([-dx, -dy]);
  }
  return { i: inT, o: outT, v: pts, c: closed };
}

/** Traseu din puncte. `smooth` ~0.33 dă curbe line prin puncte. */
export const path = (pts: V2[], closed = false, smooth: Smooth = 0) => ({
  ty: "sh",
  ks: { a: 0, k: shapeData(pts, closed, smooth) },
  nm: "Path",
});

/** Traseu care își schimbă forma în timp (aceleași număr de puncte la fiecare cadru). */
export const pathAnim = (frames: Array<KF<V2[]>>, closed = false, smooth: Smooth = 0, e: Ease = "ease") => ({
  ty: "sh",
  ks: {
    a: 1,
    k: (() => {
      const sorted = [...frames].sort((a, b) => a[0] - b[0]);
      return sorted.map((f, i) => {
        const data = [shapeData(f[1], closed, smooth)];
        if (i === sorted.length - 1) return { t: f[0], s: data };
        const ease = f[2] ?? e;
        if (ease === "hold") return { t: f[0], s: data, h: 1 };
        const E = RAW_EASES[ease] ?? RAW_EASES.ease;
        return { t: f[0], s: data, o: { x: E.ox, y: E.oy }, i: { x: E.ix, y: E.iy } };
      });
    })(),
  },
  nm: "PathAnim",
});

export const line = (a: V2, b: V2) => path([a, b]);

/** Arc de cerc deschis, unghiuri în grade (0 = dreapta, 90 = jos). */
export function arc(cx: number, cy: number, r: number, from: number, to: number, steps = 6) {
  const pts: V2[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return path(pts, false, 0.33);
}

export const st = (c: RGBA, w = 4, o: number | Anim = 100) => ({
  ty: "st",
  c: { a: 0, k: c },
  o: typeof o === "number" ? { a: 0, k: o } : o,
  w: { a: 0, k: w },
  lc: 2,
  lj: 2,
  ml: 4,
  nm: "Stroke",
});

export const fl = (c: RGBA, o: number | Anim = 100) => ({
  ty: "fl",
  c: { a: 0, k: c },
  o: typeof o === "number" ? { a: 0, k: o } : o,
  r: 1,
  nm: "Fill",
});

export const trim = (s?: Anim | number, e?: Anim | number) => ({
  ty: "tm",
  s: typeof s === "object" ? s : { a: 0, k: s ?? 0 },
  e: typeof e === "object" ? e : { a: 0, k: e ?? 100 },
  o: { a: 0, k: 0 },
  m: 1,
  nm: "Trim",
});

export interface TrOpts {
  p?: V2 | Anim;
  a?: V2;
  s?: number | V2 | Anim;
  r?: number | Anim;
  o?: number | Anim;
}

const isAnim = (v: unknown): v is Anim => typeof v === "object" && v !== null && !Array.isArray(v);

function trProps(t: TrOpts) {
  const s = t.s ?? 100;
  return {
    p: isAnim(t.p) ? t.p : { a: 0, k: t.p ?? [0, 0] },
    a: { a: 0, k: t.a ?? [0, 0] },
    s: isAnim(s) ? s : { a: 0, k: Array.isArray(s) ? s : [s, s] },
    r: isAnim(t.r) ? t.r : { a: 0, k: t.r ?? 0 },
    o: isAnim(t.o) ? t.o : { a: 0, k: t.o ?? 100 },
  };
}

/** Grup de forme, cu transformare opțională (poate fi animată). */
export function g(items: unknown[], t: TrOpts = {}) {
  return {
    ty: "gr",
    nm: "Group",
    it: [...items, { ty: "tr", ...trProps(t), sk: { a: 0, k: 0 }, sa: { a: 0, k: 0 }, nm: "Transform" }],
  };
}

/* ── layere și document ────────────────────────────────────── */

export interface LayerDef extends TrOpts {
  nm: string;
  shapes: unknown[];
  parent?: string;
  /** Mască (contur închis, în coordonatele layerului). */
  mask?: V2[] | ReturnType<typeof rc>;
}

function maskFromRect(r: ReturnType<typeof rc>): V2[] {
  const [x, y] = r.p.k as V2;
  const [w, h] = r.s.k as V2;
  return [
    [x - w / 2, y - h / 2],
    [x + w / 2, y - h / 2],
    [x + w / 2, y + h / 2],
    [x - w / 2, y + h / 2],
  ];
}

export function lottieDoc(nm: string, w: number, h: number, op: number, defs: LayerDef[]) {
  const index = new Map(defs.map((d, i) => [d.nm, i + 1]));
  const layers = defs.map((d, i) => {
    const t = trProps(d);
    const s = isAnim(t.s) ? t.s : { a: 0, k: [...(t.s.k as number[]).slice(0, 2), 100] };
    const L: Record<string, unknown> = {
      ddd: 0,
      ind: i + 1,
      ty: 4,
      nm: d.nm,
      sr: 1,
      ks: {
        o: t.o,
        r: t.r,
        p: isAnim(t.p) ? t.p : { a: 0, k: [...(t.p.k as number[]), 0] },
        a: { a: 0, k: [...(d.a ?? [0, 0]), 0] },
        s,
      },
      ao: 0,
      shapes: d.shapes,
      ip: 0,
      op,
      st: 0,
      bm: 0,
    };
    if (d.parent) {
      const pi = index.get(d.parent);
      if (!pi) throw new Error(`Lottie ${nm}: parent necunoscut ${d.parent}`);
      L.parent = pi;
    }
    if (d.mask) {
      const pts = Array.isArray(d.mask) ? d.mask : maskFromRect(d.mask);
      L.hasMask = true;
      L.masksProperties = [
        {
          inv: false,
          mode: "a",
          pt: { a: 0, k: shapeData(pts, true, 0) },
          o: { a: 0, k: 100 },
          x: { a: 0, k: 0 },
          nm: "Mask",
        },
      ];
    }
    return L;
  });
  return { v: "5.9.0", fr: 24, ip: 0, op, w, h, nm, ddd: 0, assets: [], layers } as Record<string, unknown>;
}

/** Bifă aurie într-un sigiliu rotund, care apare la `at` și dispare la `hide`. */
export function goldSeal(nm: string, p: V2, size: number, at: number, hide: number, total: number): LayerDef {
  const r = size / 2;
  return {
    nm,
    p,
    s: ks([[0, 0], [at, 0, "back"], [at + 14, 100], [hide, 100], [hide + 10, 0], [total, 0]]),
    r: k1([[0, -40], [at, -40, "out"], [at + 16, 0], [total, 0]]),
    shapes: [
      g([
        path([[-r * 0.38, 0], [-r * 0.1, r * 0.28], [r * 0.42, -r * 0.3]]),
        trim(0, k1([[0, 0], [at + 6, 0], [at + 20, 100], [total, 100]])),
        st(P.navy, Math.max(3, size / 11)),
      ]),
      g([el(0, 0, size * 0.78), st(P.cream, 1.5, 70)]),
      g([star(0, 0, r, r * 0.86, 16), fl(P.goldLight)]),
      g([el(0, 0, size * 1.5), fl(P.goldLight, 18)]),
    ],
  };
}

/** Steluță cu patru colțuri care sclipește continuu. */
export function twinkle(nm: string, p: V2, size: number, total: number, period: number, phase: number, color = P.goldLight): LayerDef {
  return {
    nm,
    p,
    s: ks(cycle(total, period, phase, [[0, 45], [period * 0.5, 115]])),
    r: k1([[0, 0], [total, 180]], "linear"),
    shapes: [g([star(0, 0, size, size * 0.32, 4), fl(color)])],
  };
}
