/**
 * Scene Lottie late (400x240), în stilul trackerelor de livrare.
 * Fiecare scenă e construită din forme vectoriale, fără imagini, și se repetă fără cusături.
 */

type RGBA = [number, number, number, number];
type V2 = [number, number];
type Ease = "ease" | "linear" | "hold";
type Anim = { a: 1; k: unknown[] };

const C = {
  navy: [0.051, 0.173, 0.361, 1] as RGBA,
  navyLight: [0.086, 0.235, 0.471, 1] as RGBA,
  ink: [0.035, 0.1, 0.2, 1] as RGBA,
  gold: [0.776, 0.604, 0.247, 1] as RGBA,
  goldBright: [0.902, 0.722, 0.361, 1] as RGBA,
  goldSoft: [0.992, 0.965, 0.89, 1] as RGBA,
  emerald: [0.063, 0.725, 0.506, 1] as RGBA,
  crimson: [0.863, 0.149, 0.149, 1] as RGBA,
  white: [1, 1, 1, 1] as RGBA,
  slateSoft: [0.93, 0.95, 0.97, 1] as RGBA,
  slateBorder: [0.8, 0.84, 0.9, 1] as RGBA,
  skin: [0.96, 0.8, 0.66, 1] as RGBA,
  sea: [0.8, 0.9, 0.98, 1] as RGBA,
  seaDeep: [0.55, 0.75, 0.92, 1] as RGBA,
};

/* ── keyframes ─────────────────────────────────────────────── */

const EASES = {
  ease: { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] } },
  linear: { i: { x: [1], y: [1] }, o: { x: [0], y: [0] } },
};
const POS_EASES = {
  ease: { i: { x: 0.42, y: 1 }, o: { x: 0.58, y: 0 } },
  linear: { i: { x: 1, y: 1 }, o: { x: 0, y: 0 } },
};

function keys(frames: Array<[number, number[]]>, ease: Ease, spatial: boolean): Anim {
  const sorted = [...frames].sort((a, b) => a[0] - b[0]);
  return {
    a: 1,
    k: sorted.map(([t, s], i) => {
      if (i === sorted.length - 1) return { t, s };
      if (ease === "hold") return { t, s, h: 1 };
      return { t, s, ...(spatial ? POS_EASES[ease] : EASES[ease]) };
    }),
  };
}

const k1 = (f: Array<[number, number]>, e: Ease = "ease") =>
  keys(f.map(([t, v]) => [t, [v]]), e, false);
const kp = (f: Array<[number, V2]>, e: Ease = "ease") =>
  keys(f.map(([t, [x, y]]) => [t, [x, y, 0]]), e, true);
const ks = (f: Array<[number, number]>, e: Ease = "ease") =>
  keys(f.map(([t, v]) => [t, [v, v, 100]]), e, false);
const ks2 = (f: Array<[number, V2]>, e: Ease = "ease") =>
  keys(f.map(([t, [x, y]]) => [t, [x, y, 100]]), e, false);

/** Repetă un ciclu de keyframe-uri (rel < period) pe toată durata scenei. */
function cycle<T>(total: number, period: number, phase: number, pts: Array<[number, T]>) {
  const out: Array<[number, T]> = [];
  const seen = new Set<number>();
  for (let start = phase - period; start < total; start += period) {
    for (const [rel, v] of pts) {
      const t = Math.round((start + rel) * 100) / 100;
      if (t >= 0 && t <= total && !seen.has(t)) {
        seen.add(t);
        out.push([t, v]);
      }
    }
  }
  return out;
}

/* ── forme ─────────────────────────────────────────────────── */

const el = (x: number, y: number, w: number, h = w) => ({
  ty: "el",
  d: 1,
  p: { a: 0, k: [x, y] },
  s: { a: 0, k: [w, h] },
  nm: "Ellipse",
});

const rc = (x: number, y: number, w: number, h: number, r = 0) => ({
  ty: "rc",
  d: 1,
  p: { a: 0, k: [x, y] },
  s: { a: 0, k: [w, h] },
  r: { a: 0, k: r },
  nm: "Rect",
});

function path(pts: V2[], closed = false, smooth = 0) {
  const n = pts.length;
  const inT: V2[] = [];
  const outT: V2[] = [];
  for (let i = 0; i < n; i++) {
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
  return { ty: "sh", ks: { a: 0, k: { i: inT, o: outT, v: pts, c: closed } }, nm: "Path" };
}

const line = (a: V2, b: V2) => path([a, b]);

const st = (c: RGBA, w = 4, o = 100) => ({
  ty: "st",
  c: { a: 0, k: c },
  o: { a: 0, k: o },
  w: { a: 0, k: w },
  lc: 2,
  lj: 2,
  ml: 4,
  nm: "Stroke",
});

const fl = (c: RGBA, o = 100) => ({ ty: "fl", c: { a: 0, k: c }, o: { a: 0, k: o }, r: 1, nm: "Fill" });

const trim = (s?: Anim, e?: Anim) => ({
  ty: "tm",
  s: s ?? { a: 0, k: 0 },
  e: e ?? { a: 0, k: 100 },
  o: { a: 0, k: 0 },
  m: 1,
  nm: "Trim",
});

function g(items: unknown[], o: number | Anim = 100) {
  return {
    ty: "gr",
    nm: "Group",
    it: [
      ...items,
      {
        ty: "tr",
        p: { a: 0, k: [0, 0] },
        a: { a: 0, k: [0, 0] },
        s: { a: 0, k: [100, 100] },
        r: { a: 0, k: 0 },
        o: typeof o === "number" ? { a: 0, k: o } : o,
        sk: { a: 0, k: 0 },
        sa: { a: 0, k: 0 },
        nm: "Transform",
      },
    ],
  };
}

/* ── layere și document ────────────────────────────────────── */

interface LayerDef {
  nm: string;
  shapes: unknown[];
  p?: V2 | Anim;
  s?: number | Anim;
  r?: number | Anim;
  o?: number | Anim;
  parent?: string;
}

/** Primul layer din listă e desenat deasupra. `parent` se dă după nume. */
function scene(nm: string, op: number, defs: LayerDef[], w = 400, h = 240) {
  const index = new Map(defs.map((d, i) => [d.nm, i + 1]));
  const layers = defs.map((d, i) => {
    const L: Record<string, unknown> = {
      ddd: 0,
      ind: i + 1,
      ty: 4,
      nm: d.nm,
      sr: 1,
      ks: {
        o: typeof d.o === "object" ? d.o : { a: 0, k: d.o ?? 100 },
        r: typeof d.r === "object" ? d.r : { a: 0, k: d.r ?? 0 },
        p: Array.isArray(d.p) ? { a: 0, k: [d.p[0], d.p[1], 0] } : (d.p ?? { a: 0, k: [0, 0, 0] }),
        a: { a: 0, k: [0, 0, 0] },
        s: typeof d.s === "object" ? d.s : { a: 0, k: [d.s ?? 100, d.s ?? 100, 100] },
      },
      ao: 0,
      shapes: d.shapes,
      ip: 0,
      op,
      st: 0,
      bm: 0,
    };
    if (d.parent) L.parent = index.get(d.parent);
    return L;
  });
  return { v: "5.9.0", fr: 60, ip: 0, op, w, h, nm, ddd: 0, assets: [], layers };
}

/* ── piese refolosite ──────────────────────────────────────── */

function wheel(r: number) {
  const s = r * 0.55;
  return [
    g([el(0, 0, r * 0.4), fl(C.gold)]),
    g([
      line([-s, 0], [s, 0]),
      line([-s / 2, -s * 0.87], [s / 2, s * 0.87]),
      line([-s / 2, s * 0.87], [s / 2, -s * 0.87]),
      st(C.navyLight, 2.2),
    ]),
    g([el(0, 0, r * 1.25), fl(C.white), st(C.slateBorder, 2)]),
    g([el(0, 0, r * 2), fl(C.ink)]),
  ];
}

function spin(total: number, turns: number) {
  return k1([[0, 0], [total, 360 * turns]], "linear");
}

function sun(x: number, y: number, total: number): LayerDef {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return line([Math.cos(a) * 25, Math.sin(a) * 25], [Math.cos(a) * 33, Math.sin(a) * 33]);
  });
  return {
    nm: "Sun",
    p: [x, y],
    r: k1([[0, 0], [total, 45]], "linear"),
    shapes: [g([el(0, 0, 34), fl(C.goldBright)]), g([...rays, st(C.gold, 3.5)]), g([el(0, 0, 54), fl(C.goldSoft)])],
  };
}

function cloud(x: number, y: number) {
  return [el(x, y, 34, 22), el(x + 18, y - 6, 30, 26), el(x + 34, y + 2, 26, 18)];
}

function checkBadge(at: V2, popAt: number, hideAt: number, total: number): LayerDef {
  return {
    nm: "Badge",
    p: at,
    s: ks([
      [0, 0],
      [popAt, 0],
      [popAt + 12, 118],
      [popAt + 20, 100],
      [hideAt, 100],
      [hideAt + 10, 0],
      [total, 0],
    ]),
    shapes: [
      g([
        path([[-9, 0], [-3, 6], [9, -7]]),
        trim(undefined, k1([[0, 0], [popAt + 6, 0], [popAt + 22, 100], [total, 100]])),
        st(C.white, 4.5),
      ]),
      g([el(0, 0, 38), fl(C.emerald)]),
      g([el(0, 0, 50), fl(C.emerald, 18)]),
    ],
  };
}

function scrollingDashes(total: number, y: number, color: RGBA, opacity: number): LayerDef {
  const dashes = [];
  for (let x = -40; x <= 800; x += 80) dashes.push(rc(x, y, 38, 4, 2));
  return {
    nm: "Dashes",
    p: kp([[0, [0, 0]], [total, [-320, 0]]], "linear"),
    shapes: [g([...dashes, fl(color, opacity)])],
  };
}

/* ============================================================
 * 1. Curierul pe scuter
 * ========================================================== */
const T1 = 120;
const sceneCourier = scene("hotel_radu_scene_courier", T1, [
  { nm: "WheelFront", parent: "Scooter", p: [46, 40], r: spin(T1, 3), shapes: wheel(18) },
  { nm: "WheelRear", parent: "Scooter", p: [-44, 40], r: spin(T1, 3), shapes: wheel(18) },
  {
    nm: "Scooter",
    p: kp(cycle(T1, 30, 0, [[0, [200, 150] as V2], [15, [200, 147] as V2]])),
    r: k1(cycle(T1, 60, 0, [[0, 0], [30, -1.2]])),
    shapes: [
      g([path([[0, -62], [2, -72], [13, -77], [24, -72], [26, -62]], true, 0.33), fl(C.gold), st(C.navy, 2)]),
      g([line([15, -63], [27, -63]), st(C.navy, 3)]),
      g([el(13, -60, 22), fl(C.skin)]),
      g([path([[2, -38], [20, -30], [34, -38]], false, 0.33), st(C.navy, 7)]),
      g([el(35, -38, 8), fl(C.skin)]),
      g([line([-4, -2], [4, -40]), st(C.navyLight, 17)]),
      g([path([[-4, 2], [16, 6], [18, 22]]), st(C.navy, 10)]),
      g([rc(22, 25, 14, 7, 3), fl(C.ink)]),
      g([rc(-12, 6, 36, 9, 4), fl(C.ink)]),
      g([path([[-52, -14], [-50, -24], [-40, -29], [-30, -24], [-28, -14]], true, 0.33), fl(C.white)]),
      g([line([-54, -12], [-26, -12]), st(C.white, 3)]),
      g([el(-40, -31, 5), fl(C.white)]),
      g([rc(-40, -16, 46, 44, 7), fl(C.gold), st(C.navy, 3)]),
      g([line([24, -36], [42, -38]), st(C.ink, 6)]),
      g([el(42, -24, 9, 11), fl(C.goldBright)]),
      g([line([38, 30], [32, -36]), st(C.navy, 7)]),
      g([path([[28, 36], [34, 22], [46, 18], [58, 22], [64, 36]], false, 0.33), st(C.navy, 5)]),
      g([
        path([[-66, 34], [-64, 16], [-46, 8], [-10, 8], [4, 28], [36, 28], [38, 38], [-66, 38]], true, 0.15),
        fl(C.navyLight),
        st(C.navy, 2),
      ]),
      g([path([[46, -24], [96, -40], [96, -8]], true), fl(C.goldBright, 22)]),
    ],
  },
  ...[0, 13, 26].map(
    (ph, i): LayerDef => ({
      nm: `Puff${i + 1}`,
      p: kp(cycle(T1, 40, ph, [[0, [132, 188] as V2], [39, [92, 178] as V2]]), "linear"),
      o: k1(cycle(T1, 40, ph, [[0, 0], [8, 55], [39, 0]])),
      s: ks(cycle(T1, 40, ph, [[0, 40], [39, 140]])),
      shapes: [g([el(0, 0, 14), fl(C.slateBorder)])],
    }),
  ),
  {
    nm: "SpeedLines",
    shapes: (
      [
        [112, 0, 70, 118],
        [134, 13, 56, 108],
        [156, 26, 74, 114],
      ] as Array<[number, number, number, number]>
    ).map(([y, ph, x1, x2]) =>
      g([
        line([x1, y], [x2, y]),
        trim(
          k1(cycle(T1, 40, ph, [[0, 0], [20, 0], [39, 100]])),
          k1(cycle(T1, 40, ph, [[0, 0], [20, 100], [39, 100]])),
        ),
        st(C.slateBorder, 4),
      ]),
    ),
  },
  { nm: "Shadow", p: [200, 212], shapes: [g([el(0, 0, 150, 10), fl(C.navy, 12)])] },
  scrollingDashes(T1, 224, C.gold, 70),
  { nm: "Ground", shapes: [g([line([0, 208], [400, 208]), st(C.slateBorder, 3)])] },
  {
    nm: "Skyline",
    p: kp([[0, [0, 0]], [T1, [-200, 0]]], "linear"),
    shapes: [0, 200, 400, 600].flatMap((b) => [
      g([
        rc(b + 24, 162, 8, 8, 1), rc(b + 36, 162, 8, 8, 1), rc(b + 24, 180, 8, 8, 1), rc(b + 36, 180, 8, 8, 1),
        rc(b + 66, 146, 8, 8, 1), rc(b + 66, 164, 8, 8, 1), rc(b + 66, 182, 8, 8, 1),
        fl(C.slateBorder),
      ]),
      g([rc(b + 30, 178, 34, 60, 4), rc(b + 66, 168, 30, 80, 4), fl(C.slateSoft), st(C.slateBorder, 2)]),
      g([
        path([[b + 142, 152], [b + 130, 146], [b + 118, 158]], false, 0.33),
        path([[b + 142, 152], [b + 154, 146], [b + 166, 158]], false, 0.33),
        path([[b + 142, 152], [b + 134, 138], [b + 124, 136]], false, 0.33),
        path([[b + 142, 152], [b + 150, 138], [b + 160, 136]], false, 0.33),
        st(C.slateBorder, 5),
      ]),
      g([path([[b + 140, 208], [b + 136, 180], [b + 142, 152]], false, 0.33), st(C.slateBorder, 6)]),
    ]),
  },
  {
    nm: "Clouds",
    p: kp(cycle(T1, 120, 0, [[0, [0, 0] as V2], [60, [-12, 0] as V2]])),
    shapes: [g([...cloud(80, 58), ...cloud(232, 38), fl(C.slateSoft)])],
  },
  sun(340, 60, T1),
]);

/* ============================================================
 * 2. Bucătăria: tigaia care aruncă mâncarea
 * ========================================================== */
const T2 = 120;
const foodPieces: Array<{ x: number; dx: number; top: number; shape: unknown; color: RGBA }> = [
  { x: 182, dx: -8, top: 84, shape: el(0, 0, 14), color: C.crimson },
  { x: 202, dx: 4, top: 70, shape: rc(0, 0, 18, 8, 4), color: C.goldBright },
  { x: 220, dx: 10, top: 92, shape: el(0, 0, 10, 14), color: C.emerald },
];
const sceneKitchen = scene("hotel_radu_scene_kitchen", T2, [
  ...[180, 200, 220].map(
    (x, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp(cycle(T2, 60, i * 20, [[0, [x, 116] as V2], [59, [x, 70] as V2]]), "linear"),
      o: k1(cycle(T2, 60, i * 20, [[0, 0], [15, 70], [59, 0]])),
      shapes: [g([path([[0, 10], [-5, 0], [4, -10], [-2, -18]], false, 0.4), st(C.slateBorder, 4)])],
    }),
  ),
  ...foodPieces.map(
    (f, i): LayerDef => ({
      nm: `Food${i + 1}`,
      p: kp(
        cycle(T2, 60, 0, [
          [0, [f.x, 150] as V2],
          [14, [f.x, 150] as V2],
          [30, [f.x + f.dx, f.top] as V2],
          [46, [f.x, 150] as V2],
          [59, [f.x, 150] as V2],
        ]),
      ),
      r: k1(cycle(T2, 60, 0, [[0, 0], [14, 0], [46, 360], [59, 360]])),
      shapes: [g([f.shape, fl(f.color)])],
    }),
  ),
  {
    nm: "Pan",
    p: kp(cycle(T2, 60, 0, [[0, [200, 162] as V2], [12, [200, 166] as V2], [17, [200, 156] as V2], [26, [200, 162] as V2]])),
    r: k1(cycle(T2, 60, 0, [[0, 0], [10, -7], [16, 4], [24, 0]])),
    shapes: [
      g([line([-62, -6], [62, -6]), st(C.navy, 4)]),
      g([path([[-62, -6], [62, -6], [52, 12], [-52, 12]], true), fl(C.navyLight)]),
      g([line([58, -4], [118, -16]), st(C.ink, 9)]),
    ],
  },
  {
    nm: "Flames",
    p: [200, 186],
    s: ks2(cycle(T2, 12, 0, [[0, [100, 100] as V2], [6, [96, 120] as V2]])),
    shapes: [
      g([
        ...[[-34, 12], [0, 16], [34, 12]].map(([x, h]) =>
          path([[x - 5, 0], [x - 3, -h * 0.5], [x, -h], [x + 3, -h * 0.5], [x + 5, 0]], true, 0.3),
        ),
        fl(C.gold),
      ]),
      g([
        ...[[-34, 22], [0, 28], [34, 22]].map(([x, h]) =>
          path([[x - 9, 0], [x - 6, -h * 0.5], [x, -h], [x + 6, -h * 0.5], [x + 9, 0]], true, 0.3),
        ),
        fl(C.goldBright),
      ]),
    ],
  },
  { nm: "ClockHand", p: [334, 64], r: spin(T2, 1), shapes: [g([line([0, 0], [0, -11]), st(C.navy, 3)])] },
  {
    nm: "Stove",
    shapes: [
      g([el(334, 64, 6), fl(C.navy)]),
      g([el(334, 64, 32), fl(C.white), st(C.navy, 3)]),
      g([el(108, 198, 10), el(292, 198, 10), fl(C.goldBright)]),
      g([rc(200, 187, 120, 6, 3), fl(C.ink)]),
      g([rc(200, 198, 240, 22, 8), fl(C.navy)]),
      g([line([40, 72], [360, 72]), line([40, 112], [360, 112]), line([40, 152], [360, 152]), st(C.white, 3)]),
      g([rc(200, 112, 320, 160, 22), fl(C.slateSoft)]),
    ],
  },
]);

/* ============================================================
 * 3. Bonul de comandă care iese din terminal
 * ========================================================== */
const T3 = 150;
const receiptTop: V2[] = [];
for (let i = 0; i <= 8; i++) receiptTop.push([-46 + i * 11.5, i % 2 ? -58 : -52]);
const sceneReceipt = scene("hotel_radu_scene_receipt", T3, [
  checkBadge([282, 62], 80, 126, T3),
  {
    nm: "Terminal",
    shapes: [
      g([el(256, 178, 8), fl(C.emerald)]),
      g([rc(176, 186, 14, 8, 2), rc(196, 186, 14, 8, 2), rc(216, 186, 14, 8, 2), rc(176, 200, 14, 8, 2), rc(196, 200, 14, 8, 2), rc(216, 200, 14, 8, 2), fl(C.navyLight)]),
      g([rc(200, 156, 120, 6, 3), fl(C.ink)]),
      g([rc(200, 196, 170, 96, 16), fl(C.navy)]),
    ],
  },
  {
    nm: "Receipt",
    p: kp([[0, [200, 214]], [18, [200, 214]], [60, [200, 98]], [T3, [200, 98]]]),
    o: k1([[0, 100], [126, 100], [140, 0], [T3, 0]]),
    shapes: [
      ...[
        [-28, 22],
        [-14, 30],
        [0, 14],
        [14, 26],
      ].map(([y, half], i) =>
        g([line([-30, y], [-30 + half * 2, y]), trim(undefined, k1([[0, 0], [58 + i * 6, 0], [72 + i * 6, 100], [T3, 100]])), st(C.slateBorder, 4)]),
      ),
      g([line([-30, 36], [30, 36]), trim(undefined, k1([[0, 0], [84, 0], [98, 100], [T3, 100]])), st(C.navy, 4)]),
      g([el(0, -42, 10), fl(C.gold)]),
      g([path([[-46, 58], ...receiptTop, [46, 58]], true), fl(C.white), st(C.slateBorder, 2)]),
    ],
  },
  { nm: "Halo", shapes: [g([el(200, 120, 200), fl(C.goldSoft)])] },
]);

/* ============================================================
 * 4. Tava lăsată la ușa camerei
 * ========================================================== */
const T4 = 150;
const confettiColors = [C.gold, C.emerald, C.crimson, C.navyLight];
const sceneDoor = scene("hotel_radu_scene_door", T4, [
  ...Array.from({ length: 8 }, (_, i): LayerDef => {
    const a = (i * Math.PI) / 4 + 0.3;
    const to: V2 = [200 + Math.cos(a) * 80, 150 + Math.sin(a) * 60];
    return {
      nm: `Confetti${i + 1}`,
      p: kp([[0, [200, 150]], [68, [200, 150]], [98, to], [T4, to]]),
      o: k1([[0, 0], [67, 0], [68, 100], [96, 100], [112, 0], [T4, 0]]),
      r: k1([[0, 0], [68, 0], [112, 260], [T4, 260]]),
      shapes: [g([rc(0, 0, 9, 4, 1), fl(confettiColors[i % 4])])],
    };
  }),
  checkBadge([300, 56], 70, 128, T4),
  {
    nm: "Tray",
    p: kp([[0, [200, -50]], [22, [200, -50]], [50, [200, 204]], [58, [200, 196]], [66, [200, 204]], [T4, [200, 204]]]),
    o: k1([[0, 100], [130, 100], [144, 0], [T4, 0]]),
    s: ks2([[0, [100, 100]], [50, [100, 100]], [53, [114, 86]], [60, [96, 104]], [68, [100, 100]], [T4, [100, 100]]]),
    shapes: [
      g([line([-18, -12], [-14, -24]), st(C.white, 3, 70)]),
      g([el(0, -40, 9), fl(C.goldBright)]),
      g([path([[-32, -4], [-28, -26], [0, -36], [28, -26], [32, -4]], true, 0.33), fl(C.gold), st(C.navy, 2.5)]),
      g([line([-38, 0], [38, 0]), st(C.goldBright, 6)]),
    ],
  },
  {
    nm: "TrayShadow",
    p: [200, 210],
    s: ks2([[0, [30, 100]], [22, [30, 100]], [50, [100, 100]], [130, [100, 100]], [144, [30, 100]], [T4, [30, 100]]]),
    o: k1([[0, 0], [22, 0], [50, 14], [130, 14], [144, 0], [T4, 0]]),
    shapes: [g([el(0, 0, 90, 8), fl(C.navy)])],
  },
  {
    nm: "Door",
    shapes: [
      g([line([236, 128], [222, 128]), st(C.goldBright, 5)]),
      g([el(236, 128, 10), fl(C.goldBright)]),
      g([rc(200, 62, 36, 14, 3), fl(C.gold)]),
      g([rc(200, 96, 70, 50, 4), rc(200, 162, 70, 56, 4), st(C.navy, 2)]),
      g([rc(200, 120, 100, 176, 6), fl(C.navyLight)]),
      g([rc(200, 116, 116, 188, 8), fl(C.navy)]),
      g([el(318, 96, 46), fl(C.goldSoft)]),
      g([line([40, 208], [360, 208]), st(C.slateBorder, 3)]),
    ],
  },
]);

/* ============================================================
 * 5. Valiza în drum spre mare
 * ========================================================== */
const T5 = 120;
const waveCrest: V2[] = [];
for (let x = -80, i = 0; x <= 560; x += 20, i++) waveCrest.push([x, i % 2 ? 146 : 152]);
const sceneSuitcase = scene("hotel_radu_scene_suitcase", T5, [
  { nm: "WheelL", parent: "Suitcase", p: [-18, 50], r: spin(T5, 4), shapes: wheel(8) },
  { nm: "WheelR", parent: "Suitcase", p: [18, 50], r: spin(T5, 4), shapes: wheel(8) },
  {
    nm: "Suitcase",
    p: kp(cycle(T5, 30, 0, [[0, [200, 150] as V2], [15, [200, 146] as V2]])),
    r: k1(cycle(T5, 60, 0, [[0, -6], [30, -3]])),
    shapes: [
      g([path([[-16, -10], [-12, -14], [-8, -10], [-12, -6]], true), fl(C.white)]),
      g([rc(12, 16, 16, 11, 2), fl(C.white)]),
      g([rc(-14, 0, 6, 86, 0), rc(14, 0, 6, 86, 0), fl(C.navy, 55)]),
      g([rc(0, 0, 64, 86, 12), fl(C.gold), st(C.navy, 3)]),
      g([rc(0, -70, 30, 8, 4), fl(C.ink)]),
      g([path([[-12, -43], [-12, -70], [12, -70], [12, -43]]), st(C.navy, 5)]),
    ],
  },
  { nm: "Shadow", p: [200, 212], shapes: [g([el(0, 0, 90, 8), fl(C.navy, 12)])] },
  scrollingDashes(T5, 222, C.gold, 45),
  {
    nm: "Beach",
    p: kp([[0, [0, 0]], [T5, [-200, 0]]], "linear"),
    shapes: [0, 200, 400, 600].flatMap((b) => [
      g([
        path([[b + 62, 140], [b + 48, 134], [b + 36, 146]], false, 0.33),
        path([[b + 62, 140], [b + 76, 134], [b + 88, 146]], false, 0.33),
        path([[b + 62, 140], [b + 54, 124], [b + 42, 122]], false, 0.33),
        path([[b + 62, 140], [b + 70, 124], [b + 82, 122]], false, 0.33),
        st(C.emerald, 5),
      ]),
      g([path([[b + 58, 208], [b + 56, 176], [b + 62, 140]], false, 0.33), st(C.gold, 6)]),
      g([path([[b + 128, 168], [b + 152, 148], [b + 176, 168]], true, 0.3), fl(C.crimson, 85)]),
      g([line([b + 152, 208], [b + 152, 150]), st(C.navyLight, 3)]),
    ]),
  },
  { nm: "Ground", shapes: [g([line([0, 208], [400, 208]), st(C.gold, 3, 60)])] },
  {
    nm: "Waves",
    p: kp([[0, [0, 0]], [T5, [-80, 0]]], "linear"),
    shapes: [g([path(waveCrest, false, 0.5), st(C.seaDeep, 3)])],
  },
  {
    nm: "SeaAndSand",
    shapes: [g([rc(200, 196, 400, 24), fl(C.goldSoft)]), g([rc(200, 167, 400, 38), fl(C.sea)])],
  },
  {
    nm: "Clouds",
    p: kp(cycle(T5, 120, 0, [[0, [0, 0] as V2], [60, [10, 0] as V2]])),
    shapes: [g([...cloud(150, 50), ...cloud(280, 70), fl(C.slateSoft)])],
  },
  sun(76, 62, T5),
]);

/* ============================================================
 * 6. Cardul de cameră care descuie ușa
 * ========================================================== */
const T6 = 150;
const sceneKeycard = scene("hotel_radu_scene_keycard", T6, [
  checkBadge([346, 48], 66, 124, T6),
  {
    nm: "Card",
    p: kp([[0, [96, 140]], [12, [96, 140]], [48, [262, 118]], [86, [262, 118]], [118, [96, 140]], [T6, [96, 140]]]),
    r: k1([[0, -14], [12, -14], [48, 0], [86, 0], [118, -14], [T6, -14]]),
    shapes: [
      g([rc(-18, 6, 13, 10, 2), fl(C.goldBright), st(C.navy, 1.5)]),
      g([el(22, 8, 10), fl(C.white, 80)]),
      g([rc(0, -10, 72, 8, 0), fl(C.navy)]),
      g([rc(0, 0, 72, 46, 7), fl(C.gold), st(C.navy, 2)]),
    ],
  },
  ...[0, 8, 16].map(
    (ph, i): LayerDef => ({
      nm: `Wave${i + 1}`,
      p: [262, 118],
      s: ks([[0, 60], [50 + ph, 60], [68 + ph, 160], [T6, 160]]),
      o: k1([[0, 0], [50 + ph, 0], [52 + ph, 80], [68 + ph, 0], [T6, 0]]),
      shapes: [g([el(0, 0, 40), st(C.goldBright, 3)])],
    }),
  ),
  {
    nm: "LedGreen",
    o: k1([[0, 0], [56, 0], [58, 100], [118, 100], [122, 0], [T6, 0]]),
    shapes: [g([el(262, 74, 10), fl(C.emerald)]), g([el(262, 74, 20), fl(C.emerald, 30)])],
  },
  {
    nm: "LedRed",
    o: k1([[0, 100], [56, 100], [58, 0], [118, 0], [122, 100], [T6, 100]]),
    shapes: [g([el(262, 74, 10), fl(C.crimson)])],
  },
  {
    nm: "Lever",
    p: [262, 176],
    r: k1([[0, 0], [62, 0], [74, -32], [100, -32], [112, 0], [T6, 0]]),
    shapes: [g([el(0, 0, 16), fl(C.goldBright)]), g([line([0, 0], [-40, 0]), st(C.goldBright, 8)])],
  },
  {
    nm: "Door",
    shapes: [
      g([rc(262, 118, 40, 40, 8), st(C.goldBright, 2.5, 70)]),
      g([rc(262, 124, 68, 132, 14), fl(C.navy)]),
      g([rc(262, 124, 150, 208, 8), fl(C.navyLight)]),
      g([rc(262, 126, 166, 220, 10), fl(C.navy)]),
    ],
  },
]);

/* ── catalog ───────────────────────────────────────────────── */

export type HotelSceneId =
  | "scene-order-receipt"
  | "scene-kitchen"
  | "scene-courier"
  | "scene-door-delivery"
  | "scene-suitcase"
  | "scene-keycard";

export interface HotelSceneMeta {
  id: HotelSceneId;
  title: string;
  description: string;
  whereToUse: string[];
  route: string;
  animationData: Record<string, unknown>;
}

export const HOTEL_SCENES: HotelSceneMeta[] = [
  {
    id: "scene-order-receipt",
    title: "Comanda a fost primită",
    description: "Bonul iese din terminal, se completează rând cu rând și apare bifa verde.",
    whereToUse: [
      "Pasul 1 din urmărirea comenzii de room service",
      "Ecranul care apare imediat după ce oaspetele trimite comanda",
    ],
    route: "/comanda/:orderCode",
    animationData: sceneReceipt,
  },
  {
    id: "scene-kitchen",
    title: "Se gătește",
    description: "Tigaia aruncă mâncarea în aer, focul pâlpâie, iar ceasul de pe perete merge.",
    whereToUse: [
      "Pasul 2 din urmărirea comenzii",
      "Pagina de mic dejun, cât timp comanda e în pregătire",
    ],
    route: "/comanda/:orderCode",
    animationData: sceneKitchen,
  },
  {
    id: "scene-courier",
    title: "Comanda e pe drum",
    description: "Ospătarul merge pe scuter cu comanda în cutie, iar strada și clădirile trec pe lângă el.",
    whereToUse: [
      "Pasul 3 din urmărirea comenzii",
      "Bannerul mic cu comanda activă, afișat pe celelalte pagini",
    ],
    route: "/comanda/:orderCode",
    animationData: sceneCourier,
  },
  {
    id: "scene-door-delivery",
    title: "Comanda a ajuns",
    description: "Tava cade în fața ușii camerei, sare puțin, apoi apar bifa și confetti.",
    whereToUse: [
      "Pasul 4 din urmărirea comenzii",
      "Mesajul de mulțumire după ce comanda e marcată ca livrată",
    ],
    route: "/comanda/:orderCode",
    animationData: sceneDoor,
  },
  {
    id: "scene-suitcase",
    title: "Pleci în vacanță",
    description: "Valiza merge pe plajă, pe lângă palmieri și umbrele, cu marea în spate.",
    whereToUse: [
      "Pagina de confirmare după plata rezervării",
      "Profilul oaspetelui, când nu are nicio rezervare",
    ],
    route: "/booking-success",
    animationData: sceneSuitcase,
  },
  {
    id: "scene-keycard",
    title: "Cardul deschide ușa",
    description: "Cardul se apropie de yală, ledul devine verde și clanța coboară.",
    whereToUse: [
      "Pagina de check-in online, după ce oaspetele termină formularul",
      "Cardul cu PIN-ul camerei din profil",
    ],
    route: "/checkin/:bookingCode",
    animationData: sceneKeycard,
  },
];

export const HOTEL_SCENE_BY_ID = Object.fromEntries(HOTEL_SCENES.map((s) => [s.id, s])) as Record<
  HotelSceneId,
  HotelSceneMeta
>;

/** Ordinea pașilor din trackerul de comandă. */
export const ORDER_TRACKER_SCENES: Array<{ id: HotelSceneId; step: string; label: string }> = [
  { id: "scene-order-receipt", step: "1", label: "Primită" },
  { id: "scene-kitchen", step: "2", label: "Se gătește" },
  { id: "scene-courier", step: "3", label: "Pe drum" },
  { id: "scene-door-delivery", step: "4", label: "Livrată" },
];
