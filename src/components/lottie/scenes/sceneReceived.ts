/**
 * Scena 1: Comanda a fost primită (Primită)
 * Clopoțelul auriu este apăsat continuu, vibrează cu unde sonore portocalii/corai,
 * bonul fiscal se derulează cu liniile comenzii, iar sigiliul de 5 stele strălucește.
 */
import {
  P,
  type LayerDef,
  type V2,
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
  trim,
  twinkle,
} from "../lottieBuilder";

const W = 400;
const H = 240;
const T1 = 120;

export const sceneReceived = lottieDoc("hotel_radu_order_received", W, H, T1, [
  // Sigiliu verde smarald + auriu, mereu vizibil și pulsant
  {
    nm: "Seal",
    p: [338, 152],
    s: ks(cycle(T1, 60, 0, [[0, 92], [25, 116], [59, 92]])),
    r: k1(cycle(T1, 60, 0, [[0, -8], [30, 8]])),
    shapes: [
      g([path([[-9, 0], [-2, 7], [11, -8]]), st(P.white, 4)]),
      g([el(0, 0, 36), fl(P.emerald), st(P.white, 2.5)]),
      g([star(0, 0, 26, 22, 14), fl(P.goldBright)]),
    ],
  },
  twinkle("Tw1", [70, 56], 9, T1, 40, 0, P.goldBright),
  twinkle("Tw2", [228, 34], 7, T1, 40, 14, P.coral),
  twinkle("Tw3", [372, 88], 8, T1, 40, 28, P.emerald),
  // Bonul comenzii care pulsează și afișează produsele
  {
    nm: "Note",
    p: kp(cycle(T1, 60, 0, [[0, [292, 114] as V2], [30, [292, 102] as V2]])),
    r: k1(cycle(T1, 60, 0, [[0, -4], [30, 3]])),
    shapes: [
      g([star(-14, -44, 5), star(0, -46, 6.5), star(14, -44, 5), fl(P.flameOrange)]),
      g([line([-28, -32], [28, -32]), st(P.coral, 2.5)]),
      ...[
        [-16, 30, P.navy],
        [-2, 22, P.skyBlue],
        [12, 27, P.navy],
        [26, 18, P.coral],
      ].map(([y, half, col], i) =>
        g([
          line([-30, y as number], [-30 + (half as number) * 2, y as number]),
          trim(0, k1(cycle(T1, 60, i * 6, [[0, 35], [25, 100], [59, 35]]))),
          st(col as typeof P.navy, 4),
        ]),
      ),
      g([line([-30, 42], [30, 42]), st(P.emerald, 4)]),
      g([rc(0, 0, 94, 124, 10), fl(P.cream), st(P.goldBright, 3)]),
      g([rc(6, 8, 94, 124, 10), fl(P.navyDeep, 45)]),
    ],
  },
  // Unde sonore concentrice care radiază la fiecare bătaie a clopoțelului
  ...[0, 1, 2].map(
    (i): LayerDef => ({
      nm: `Ring${i + 1}`,
      p: [148, 144],
      s: ks(cycle(T1, 40, i * 10, [[0, 55], [39, 175]])),
      o: k1(cycle(T1, 40, i * 10, [[0, 95], [39, 10]])),
      shapes: [g([el(0, 0, 100), st(i % 2 ? P.flameOrange : P.goldBright, 3.5)])],
    }),
  ),
  // Butonul de apăsare (Plunger) care coboară ritmic
  {
    nm: "Plunger",
    parent: "Bell",
    p: kp(cycle(T1, 40, 0, [[0, [0, 0] as V2], [10, [0, 12] as V2, "out"], [24, [0, 0] as V2]])),
    shapes: [
      g([el(0, -60, 26, 14), fl(P.coral), st(P.white, 2)]),
      g([rc(0, -50, 9, 16, 2), fl(P.goldBright)]),
    ],
  },
  // Corpul clopoțelului cu vibrație squash & stretch continuă
  {
    nm: "Bell",
    p: [148, 184],
    a: [0, 14],
    r: k1(cycle(T1, 40, 0, [[0, 0], [10, -7], [18, 7], [26, -3], [36, 0]])),
    s: ks2(cycle(T1, 40, 0, [[0, [100, 100] as V2], [10, [112, 88] as V2], [20, [95, 106] as V2], [32, [100, 100] as V2]])),
    shapes: [
      g([path([[-32, -4], [-26, -22], [-12, -33]], false, 0.33), st(P.white, 4.5, 85)]),
      g([
        path([[-50, 6], [-45, -18], [-25, -39], [0, -45], [25, -39], [45, -18], [50, 6]], true, [0, 0.3, 0.3, 0.3, 0.3, 0.3, 0]),
        fl(P.goldBright),
        st(P.flameOrange, 2.5),
      ]),
      g([rc(0, 8, 108, 9, 3), fl(P.coral)]),
      g([rc(0, 17, 128, 12, 5), fl(P.navyDeep), st(P.goldBright, 2.5)]),
    ],
  },
  {
    nm: "Background",
    shapes: [
      g([el(148, 196, 220, 26), fl(P.goldBright, 20)]),
      g([line([30, 196], [370, 196]), st(P.goldBright, 2.5, 65)]),
      g([el(200, 120, 340), fl(P.navy2, 75)]),
      g([rc(W / 2, H / 2, W, H), fl(P.navy)]),
    ],
  },
]);
