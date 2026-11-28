/**
 * Scena 1: Comanda a fost primită (Primită)
 * Clopoțelul auriu este apăsat dinamic, vibrează cu unde sonore,
 * bonul fiscal se derulează cu liniile comenzii, iar sigiliul de 5 stele se aplică cu mândrie.
 */
import {
  P,
  type LayerDef,
  el,
  fl,
  g,
  goldSeal,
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
const T1 = 150;

export const sceneReceived = lottieDoc("hotel_radu_order_received", W, H, T1, [
  goldSeal("Seal", [334, 150], 48, 92, 138, T1),
  twinkle("Tw1", [70, 60], 8, T1, 50, 0, P.goldBright),
  twinkle("Tw2", [230, 36], 6, T1, 50, 18, P.cream),
  twinkle("Tw3", [370, 92], 7, T1, 50, 34, P.goldLight),
  // Bonul comenzii care iese și se derulează din aparat
  {
    nm: "Note",
    p: kp([
      [0, [292, 140]],
      [38, [292, 140], "back"],
      [60, [292, 108]],
      [130, [292, 108]],
      [145, [292, 96]],
      [T1, [292, 96]],
    ]),
    o: k1([[0, 0], [38, 0], [48, 100], [130, 100], [145, 0], [T1, 0]]),
    r: k1([[0, 8], [38, 8, "back"], [60, -3], [T1, -3]]),
    shapes: [
      g([star(-12, -44, 4.5), star(0, -46, 5.5), star(12, -44, 4.5), fl(P.gold)]),
      g([line([-28, -32], [-7, -32]), line([7, -32], [28, -32]), st(P.gold, 1.5)]),
      g([star(0, -32, 3.6, 2.4, 4), fl(P.gold)]),
      ...[
        [-16, 30],
        [-2, 22],
        [12, 27],
        [26, 14],
      ].map(([y, half], i) =>
        g([
          line([-30, y], [-30 + half * 2, y]),
          trim(0, k1([[0, 0], [58 + i * 7, 0], [74 + i * 7, 100], [T1, 100]])),
          st(P.navy, 3.5, 30),
        ]),
      ),
      g([
        line([-30, 42], [30, 42]),
        trim(0, k1([[0, 0], [88, 0], [102, 100], [T1, 100]])),
        st(P.emerald, 3),
      ]),
      g([rc(0, 0, 92, 122, 10), fl(P.cream)]),
      g([rc(5, 7, 92, 122, 10), fl(P.navyDeep, 45)]),
    ],
  },
  // Unde sonore aurii concentrice care radiază la apăsare
  ...[0, 1, 2].map(
    (i): LayerDef => ({
      nm: `Ring${i + 1}`,
      p: [150, 146],
      s: ks([[0, 60], [22 + i * 8, 60, "out"], [58 + i * 8, 180], [T1, 180]]),
      o: k1([[0, 0], [22 + i * 8, 0], [25 + i * 8, 85], [58 + i * 8, 0], [T1, 0]]),
      shapes: [g([el(0, 0, 100), st(P.goldBright, 3)])],
    }),
  ),
  // Butonul de apăsare (Plunger) care coboară energic
  {
    nm: "Plunger",
    parent: "Bell",
    p: kp([
      [0, [0, 0]],
      [14, [0, 0], "in"],
      [22, [0, 12], "out"],
      [34, [0, 0]],
      [T1, [0, 0]],
    ]),
    shapes: [
      g([el(0, -60, 24, 13), fl(P.goldBright), st(P.gold, 1.5)]),
      g([rc(0, -50, 8, 15, 2), fl(P.gold)]),
    ],
  },
  // Corpul clopoțelului cu vibrație squash & stretch la impact
  {
    nm: "Bell",
    p: [150, 184],
    a: [0, 14],
    s: ks2([
      [0, [100, 100]],
      [20, [100, 100]],
      [24, [108, 92]],
      [30, [96, 105]],
      [38, [102, 98]],
      [46, [100, 100]],
      [T1, [100, 100]],
    ]),
    shapes: [
      g([path([[-32, -4], [-26, -22], [-12, -33]], false, 0.33), st(P.cream, 4, 75)]),
      g([
        path([[-48, 6], [-44, -18], [-24, -38], [0, -43], [24, -38], [44, -18], [48, 6]], true, [0, 0.3, 0.3, 0.3, 0.3, 0.3, 0]),
        fl(P.gold),
      ]),
      g([rc(0, 8, 106, 9, 3), fl(P.goldLight)]),
      g([rc(0, 17, 126, 11, 5), fl(P.navyDeep), st(P.gold, 2)]),
    ],
  },
  // Fundal luxos cu blat de lemn/marmură
  {
    nm: "Background",
    shapes: [
      g([el(150, 196, 220, 26), fl(P.goldLight, 15)]),
      g([line([30, 196], [370, 196]), st(P.gold, 2, 50)]),
      g([el(200, 120, 340), fl(P.navy2, 70)]),
      g([rc(W / 2, H / 2, W, H), fl(P.navy)]),
    ],
  },
]);
