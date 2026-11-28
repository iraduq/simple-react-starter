/**
 * Scena 1: Comanda a fost primită (Primită)
 * Fundal luminos piersică-pastel, clopoțel auriu-coral cu bătaie lină în loop continuu,
 * unde sonore calde, bonul comenzii plutitor și sigiliu verde-smarald.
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
  // Sigiliu verde smarald + auriu, în respirație lentă și continuă
  {
    nm: "Seal",
    p: [338, 152],
    s: ks(cycle(T1, 120, 0, [[0, 94], [60, 114], [120, 94]])),
    r: k1(cycle(T1, 120, 0, [[0, -6], [60, 6], [120, -6]])),
    shapes: [
      g([path([[-9, 0], [-2, 7], [11, -8]]), st(P.white, 4)]),
      g([el(0, 0, 36), fl(P.emerald), st(P.white, 2.5)]),
      g([star(0, 0, 26, 22, 14), fl(P.goldBright)]),
    ],
  },
  twinkle("Tw1", [70, 56], 9, T1, 120, 0, P.flameOrange),
  twinkle("Tw2", [228, 34], 8, T1, 120, 40, P.magenta),
  twinkle("Tw3", [368, 88], 8, T1, 120, 80, P.emerald),
  // Bonul comenzii alb-crem cu linii colorate
  {
    nm: "Note",
    p: kp(cycle(T1, 120, 0, [[0, [292, 112] as V2], [60, [292, 100] as V2], [120, [292, 112] as V2]])),
    r: k1(cycle(T1, 120, 0, [[0, -3], [60, 3], [120, -3]])),
    shapes: [
      g([star(-14, -44, 5), star(0, -46, 6.5), star(14, -44, 5), fl(P.flameOrange)]),
      g([line([-28, -32], [28, -32]), st(P.coral, 2.5)]),
      ...[
        [-16, 30, P.violet],
        [-2, 22, P.skyBlue],
        [12, 27, P.coral],
        [26, 18, P.gold],
      ].map(([y, half, col], i) =>
        g([
          line([-30, y as number], [-30 + (half as number) * 2, y as number]),
          trim(0, k1(cycle(T1, 120, i * 15, [[0, 45], [60, 100], [120, 45]]))),
          st(col as typeof P.violet, 4),
        ]),
      ),
      g([line([-30, 42], [30, 42]), st(P.emerald, 4)]),
      g([rc(0, 0, 94, 124, 10), fl(P.white), st(P.coral, 3)]),
      g([rc(6, 8, 94, 124, 10), fl(P.panHandle, 18)]),
    ],
  },
  // Unde sonore calde (coral și portocaliu) în loop lin
  ...[0, 1, 2].map(
    (i): LayerDef => ({
      nm: `Ring${i + 1}`,
      p: [148, 144],
      s: ks(cycle(T1, 120, i * 40, [[0, 55, "linear"], [120, 175, "hold"]])),
      o: k1(cycle(T1, 120, i * 40, [[0, 90, "linear"], [120, 0, "hold"]])),
      shapes: [g([el(0, 0, 100), st(i % 2 ? P.coral : P.flameOrange, 3.5)])],
    }),
  ),
  // Butonul clopoțelului care coboară lin o dată pe ciclu
  {
    nm: "Plunger",
    parent: "Bell",
    p: kp(cycle(T1, 120, 0, [[0, [0, 0] as V2], [30, [0, 11] as V2], [70, [0, 0] as V2], [120, [0, 0] as V2]])),
    shapes: [
      g([el(0, -60, 26, 14), fl(P.coral), st(P.navyDeep, 2.5)]),
      g([rc(0, -50, 9, 16, 2), fl(P.gold)]),
    ],
  },
  // Corpul clopoțelului auriu-solar cu bază turcoaz/coral
  {
    nm: "Bell",
    p: [148, 184],
    a: [0, 14],
    r: k1(cycle(T1, 120, 0, [[0, 0], [30, -6], [55, 6], [85, -2], [120, 0]])),
    s: ks2(cycle(T1, 120, 0, [[0, [100, 100] as V2], [30, [109, 91] as V2], [60, [96, 104] as V2], [120, [100, 100] as V2]])),
    shapes: [
      g([path([[-32, -4], [-26, -22], [-12, -33]], false, 0.33), st(P.white, 4.5, 90)]),
      g([
        path([[-50, 6], [-45, -18], [-25, -39], [0, -45], [25, -39], [45, -18], [50, 6]], true, [0, 0.3, 0.3, 0.3, 0.3, 0.3, 0]),
        fl(P.goldBright),
        st(P.panHandle, 3),
      ]),
      g([rc(0, 8, 108, 9, 3), fl(P.coral)]),
      g([rc(0, 17, 128, 12, 5), fl(P.violet), st(P.navyDeep, 2.5)]),
    ],
  },
  // Fundal pastel piersică-însorit (fără bleumarin!)
  {
    nm: "Background",
    shapes: [
      g([el(148, 198, 220, 24), fl(P.panHandle, 18)]),
      g([line([30, 196], [370, 196]), st(P.panHandle, 3, 45)]),
      g([el(200, 120, 330), fl(P.bgPeachAccent)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgPeach)]),
    ],
  },
]);
