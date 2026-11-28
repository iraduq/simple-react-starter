import {
  P,
  type LayerDef,
  type V2,
  arc,
  cycle,
  el,
  fl,
  g,
  k1,
  kp,
  ks,
  ks2,
  line,
  lottieDoc,
  path,
  rc,
  st,
  star,
} from "../lottieBuilder";

export const S = 120;
export const T = 120;
export const LW = 4.2;
export const icon = (nm: string, layers: LayerDef[], op = T) =>
  lottieDoc(`hotel_radu_icon_${nm}`, S, S, op, layers);

export function circlePts(cx: number, cy: number, r: number, n = 28): V2[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as V2;
  });
}

export function wavePts(y: number, amp: number, period: number, from: number, to: number): V2[] {
  const pts: V2[] = [];
  for (let x = from, i = 0; x <= to; x += period / 2, i++) {
    pts.push([x, y + (i % 2 ? -amp : amp)]);
  }
  return pts;
}

/* 1. Clopoțel de recepție — aur solar, bază violet-coral, 1 bătaie lină pe ciclu */
export const iconBell = icon("bell", [
  {
    nm: "SoundWaves",
    a: [60, 62],
    p: [60, 62],
    o: k1(cycle(T, 120, 0, [[0, 30], [45, 100], [120, 30]])),
    s: ks(cycle(T, 120, 0, [[0, 90], [60, 116], [120, 90]])),
    shapes: [
      g([
        arc(26, 56, 12, 145, 215),
        arc(20, 56, 20, 145, 215),
        arc(94, 56, 12, -35, 35),
        arc(100, 56, 20, -35, 35),
        st(P.coral, 3.8),
      ]),
    ],
  },
  {
    nm: "Plunger",
    p: kp(cycle(T, 120, 0, [[0, [0, 0] as V2], [35, [0, 7] as V2], [80, [0, 0] as V2], [120, [0, 0] as V2]])),
    shapes: [
      g([el(60, 28, 18, 9), fl(P.coral), st(P.navyDeep, 3)]),
      g([line([60, 33], [60, 46]), st(P.navyDeep, 4)]),
    ],
  },
  {
    nm: "BellBody",
    a: [60, 86],
    p: [60, 86],
    r: k1(cycle(T, 120, 0, [[0, 0], [35, -7], [70, 7], [120, 0]])),
    s: ks2(cycle(T, 120, 0, [[0, [100, 100] as V2], [35, [107, 93] as V2], [75, [97, 103] as V2], [120, [100, 100] as V2]])),
    shapes: [
      g([path([[40, 72], [44, 60], [53, 53]], false, 0.35), st(P.white, 3.5)]),
      g([
        path([[28, 84], [31, 63], [45, 49], [60, 45], [75, 49], [89, 63], [92, 84]], true, [0, 0.3, 0.3, 0.3, 0.3, 0.3, 0]),
        fl(P.goldBright),
        st(P.navyDeep, LW),
      ]),
      g([rc(60, 89, 76, 8, 4), fl(P.coral), st(P.navyDeep, 3)]),
      g([rc(60, 96, 88, 8, 4), fl(P.violet)]),
    ],
  },
]);

/* 2. Card de cameră — cardul violet-magenta se apropie lin de cititorul Smart Lock */
export const iconKeycard = icon("keycard", [
  ...[10, 18, 26].map(
    (r, i): LayerDef => ({
      nm: `RfidWave${i + 1}`,
      o: k1(cycle(T, 120, i * 25, [[0, 20], [60, 100], [120, 20]])),
      shapes: [g([arc(88, 36, r, 120, 230), st(P.emerald, 3.5)])],
    }),
  ),
  {
    nm: "Reader",
    shapes: [
      g([el(96, 28, 10), fl(P.emerald)], {
        s: ks(cycle(T, 120, 0, [[0, 88], [60, 132], [120, 88]])),
      }),
      g([rc(96, 44, 24, 54, 7), fl(P.panMetal), st(P.navyDeep, 3.5)]),
    ],
  },
  {
    nm: "Card",
    p: kp(cycle(T, 120, 0, [[0, [42, 76] as V2], [60, [64, 54] as V2], [120, [42, 76] as V2]])),
    r: k1(cycle(T, 120, 0, [[0, -16], [60, -4], [120, -16]])),
    shapes: [
      g([el(-18, -6, 12), fl(P.goldBright)]),
      g([line([-4, -8], [22, -8]), line([-4, 0], [16, 0]), st(P.white, 3)]),
      g([star(16, 12, 5), star(4, 12, 5), star(-8, 12, 5), fl(P.goldBright)]),
      g([rc(0, 0, 68, 44, 7), fl(P.violet), st(P.magenta, 3.8)]),
    ],
  },
]);

/* 3. Ușa camerei — se deschide lin și lasă lumina caldă să iasă pe covorul smarald */
export const iconDoor = icon("door", [
  {
    nm: "DoorLeaf",
    p: [36, 62],
    s: ks2(cycle(T, 120, 0, [[0, [100, 100] as V2], [60, [34, 100] as V2], [120, [100, 100] as V2]])),
    shapes: [
      g([rc(24, -22, 18, 8, 2.5), fl(P.goldBright), st(P.navyDeep, 2.5)]),
      g([rc(36, 3, 10, 4, 2), fl(P.coral), st(P.navyDeep, 2)]),
      g([rc(24, 0, 48, 74, 3), fl(P.skyBlue), st(P.navyDeep, 4)]),
    ],
  },
  {
    nm: "WarmGlow",
    o: k1(cycle(T, 120, 0, [[0, 40], [60, 100], [120, 40]])),
    shapes: [
      g([path([[36, 99], [84, 99], [104, 113], [16, 113]], true), fl(P.emerald, 80)]),
      g([rc(60, 62, 48, 74), fl(P.goldBright)]),
    ],
  },
  {
    nm: "Frame",
    shapes: [
      g([line([14, 100], [106, 100]), st(P.panHandle, LW)]),
      g([rc(60, 62, 58, 80, 5), st(P.panHandle, LW)]),
      g([rc(60, 62, 48, 74), fl(P.flameOrange)]),
    ],
  },
]);

/* 4. Pat — respirație lentă și liniștitoare cu pernă coral, pătură turcoaz și Zzz */
export const iconBed = icon("bed", [
  ...[0, 40, 80].map(
    (ph, i): LayerDef => ({
      nm: `Z${i + 1}`,
      p: kp(cycle(T, 120, ph, [[0, [70, 56] as V2, "linear"], [120, [94, 18] as V2, "hold"]])),
      o: k1(cycle(T, 120, ph, [[0, 20], [50, 100], [120, 20]])),
      s: ks(cycle(T, 120, ph, [[0, 75], [60, 120], [120, 75]])),
      shapes: [g([path([[-5, -5], [5, -5], [-5, 5], [5, 5]]), st(i % 2 ? P.magenta : P.violet, 3.8)])],
    }),
  ),
  {
    nm: "Blanket",
    a: [70, 90],
    p: [70, 90],
    s: ks2(cycle(T, 120, 0, [[0, [100, 96] as V2], [60, [103, 114] as V2], [120, [100, 96] as V2]])),
    shapes: [
      g([path([[42, 90], [45, 70], [100, 70], [100, 90]], true, [0, 0.25, 0.2, 0]), fl(P.skyBlue), st(P.navyDeep, 4)]),
    ],
  },
  {
    nm: "BedBase",
    shapes: [
      g([el(33, 75, 24, 14), fl(P.coral), st(P.navyDeep, 3.8)]),
      g([line([16, 50], [16, 102]), line([104, 74], [104, 102]), st(P.panHandle, LW + 1)]),
      g([rc(60, 88, 88, 11, 3.5), fl(P.goldBright), st(P.navyDeep, 4)]),
    ],
  },
]);
