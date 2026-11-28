/**
 * Iconițe animate Hotel Radu (120x120, fundal transparent).
 * Linie bleumarin, accente aurii, umplere crem. Merg pe fundal alb sau deschis.
 */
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
  trim,
  twinkle,
} from "./lottieBuilder";

const S = 120;
const T = 120;
const LW = 5;
const icon = (nm: string, layers: LayerDef[], op = T) => lottieDoc(`hotel_radu_icon_${nm}`, S, S, op, layers);

/** Poligon aproape de cerc, pentru măști. */
function circlePts(cx: number, cy: number, r: number, n = 28): V2[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as V2;
  });
}

function wavePts(y: number, amp: number, period: number, from: number, to: number): V2[] {
  const pts: V2[] = [];
  for (let x = from, i = 0; x <= to; x += period / 2, i++) pts.push([x, y + (i % 2 ? -amp : amp)]);
  return pts;
}

const wisp = (x: number, y: number) => path([[x, y + 10], [x - 4, y], [x + 3, y - 10], [x - 1, y - 18]], false, 0.45);

/* 1. Clopoțel de recepție */
const iconBell = icon("bell", [
  {
    nm: "Ding",
    a: [60, 60],
    p: [60, 60],
    o: k1(cycle(T, 60, 0, [[0, 0], [16, 0], [20, 100], [42, 0]])),
    s: ks(cycle(T, 60, 0, [[0, 85], [16, 85], [34, 112]])),
    shapes: [g([line([30, 36], [23, 29]), line([22, 48], [13, 46]), line([90, 36], [97, 29]), line([98, 48], [107, 46]), st(P.gold, 4)])],
  },
  {
    nm: "Plunger",
    p: kp(cycle(T, 60, 0, [[0, [0, 0] as V2], [12, [0, 0] as V2, "in"], [17, [0, 5] as V2, "out"], [26, [0, 0] as V2]])),
    shapes: [g([el(60, 31, 16, 9), fl(P.gold), st(P.navy, 3)]), g([line([60, 36], [60, 46]), st(P.navy, 4)])],
  },
  {
    nm: "Bell",
    a: [60, 88],
    p: [60, 88],
    s: ks2(cycle(T, 60, 0, [[0, [100, 100] as V2], [15, [100, 100] as V2], [19, [105, 95] as V2], [28, [100, 100] as V2]])),
    shapes: [
      g([path([[40, 72], [43, 62], [51, 55]], false, 0.33), st(P.gold, 3.5)]),
      g([path([[30, 84], [33, 65], [46, 52], [60, 48], [74, 52], [87, 65], [90, 84]], true, [0, 0.3, 0.3, 0.3, 0.3, 0.3, 0]), fl(P.cream), st(P.navy, LW)]),
      g([rc(60, 90, 86, 9, 4.5), fl(P.navy)]),
    ],
  },
]);

/* 2. Cardul de cameră */
const cardRect = rc(0, 0, 76, 50, 7);
const iconKeycard = icon("keycard", [
  ...[6, 11, 16].map(
    (r, i): LayerDef => ({
      nm: `Wave${i + 1}`,
      o: k1(cycle(T, 60, i * 8, [[0, 0], [6, 100], [30, 0]])),
      shapes: [g([arc(92, 30, r, -80, 10), st(P.gold, 3.5)])],
    }),
  ),
  {
    nm: "Card",
    p: kp(cycle(T, 120, 0, [[0, [56, 68] as V2], [60, [56, 63] as V2]])),
    r: k1(cycle(T, 120, 0, [[0, -12], [60, -6]])),
    mask: cardRect,
    shapes: [
      g([path([[-8, -32], [6, -32], [-8, 32], [-22, 32]], true), fl(P.white, 30)], {
        p: kp([[0, [-90, 0]], [50, [-90, 0]], [80, [90, 0]], [T, [90, 0]]]),
      }),
      g([line([-15, 15], [-4, 15]), line([4, 15], [15, 15]), st(P.gold, 1.4)]),
      g([star(0, 15, 2.6, 1.7, 4), fl(P.gold)]),
      g([line([-14, -5], [-14, 8]), line([-5, -5], [-5, 8]), line([-14, 1.5], [-5, 1.5]), st(P.goldLight, 2.2)]),
      g([path([[2, 8], [2, -5], [8, -5], [11, -3], [11, 0], [8, 2], [2, 2]], false, [0, 0, 0.3, 0.3, 0.3, 0.3, 0]), line([7, 2], [12, 8]), st(P.goldLight, 2.2)]),
      g([star(-8, -15, 2.4), star(0, -17, 3), star(8, -15, 2.4), fl(P.goldLight)]),
      g([cardRect, fl(P.navy), st(P.gold, 2.5)]),
    ],
  },
]);

/* 3. Ușa camerei */
const iconDoor = icon("door", [
  {
    nm: "Leaf",
    p: [37, 64],
    s: ks2(cycle(T, 120, 0, [[0, [100, 100] as V2], [24, [100, 100] as V2], [44, [30, 100] as V2], [84, [30, 100] as V2], [104, [100, 100] as V2]])),
    shapes: [
      g([rc(23, -24, 16, 6, 2), fl(P.gold)]),
      g([el(37, 3, 6), fl(P.gold)]),
      g([rc(23, 0, 46, 72, 2), fl(P.cream), st(P.navy, 4)]),
    ],
  },
  {
    nm: "Light",
    o: k1(cycle(T, 120, 0, [[0, 0], [24, 0], [44, 100], [84, 100], [104, 0]])),
    shapes: [
      g([path([[37, 100], [83, 100], [100, 112], [20, 112]], true), fl(P.goldLight, 45)]),
      g([rc(60, 64, 46, 72), fl(P.goldLight)]),
    ],
  },
  {
    nm: "Frame",
    shapes: [
      g([line([16, 102], [104, 102]), st(P.navy, LW)]),
      g([rc(60, 64, 56, 78, 4), st(P.navy, LW)]),
      g([rc(60, 64, 46, 72), fl(P.navy2)]),
    ],
  },
]);

/* 4. Pat */
const iconBed = icon("bed", [
  ...[0, 40, 80].map(
    (ph, i): LayerDef => ({
      nm: `Z${i + 1}`,
      p: kp(cycle(T, 120, ph, [[0, [74, 56] as V2], [119, [92, 18] as V2]]), "linear"),
      o: k1(cycle(T, 120, ph, [[0, 0], [20, 100], [90, 100], [119, 0]])),
      s: ks(cycle(T, 120, ph, [[0, 60], [119, 120]])),
      shapes: [g([path([[-5, -5], [5, -5], [-5, 5], [5, 5]]), st(P.gold, 3.5)])],
    }),
  ),
  {
    nm: "Blanket",
    a: [70, 90],
    p: [70, 90],
    s: ks2(cycle(T, 120, 0, [[0, [100, 100] as V2], [60, [100, 112] as V2]])),
    shapes: [g([path([[44, 90], [46, 74], [98, 74], [98, 90]], true, [0, 0.2, 0, 0]), fl(P.gold), st(P.navy, 4)])],
  },
  {
    nm: "Bed",
    shapes: [
      g([el(34, 76, 24, 14), fl(P.cream), st(P.navy, 4)]),
      g([line([18, 54], [18, 100]), line([102, 76], [102, 100]), line([18, 92], [102, 92]), st(P.navy, LW)]),
      g([rc(60, 88, 84, 10, 3), fl(P.cream), st(P.navy, 4)]),
    ],
  },
]);

/* 5. Valuri și soare */
const waveMask = circlePts(60, 60, 44);
const iconWaves = icon("waves", [
  { nm: "Ring", shapes: [g([el(60, 60, 92), st(P.navy, LW)])] },
  {
    nm: "WaveFront",
    mask: waveMask,
    shapes: [
      g([path(wavePts(84, 4, 24, -48, 168), false, 0.5), st(P.navy, LW)], { p: kp([[0, [0, 0]], [T, [-48, 0]]], "linear") }),
    ],
  },
  {
    nm: "WaveBack",
    mask: waveMask,
    shapes: [
      g([path(wavePts(70, 3.5, 28, -56, 176), false, 0.5), st(P.gold, 4)], { p: kp([[0, [-56, 0]], [T, [0, 0]]], "linear") }),
      g([rc(60, 94, 100, 48), fl(P.cream)]),
    ],
  },
  {
    nm: "Sun",
    p: kp(cycle(T, 120, 0, [[0, [60, 56] as V2], [60, [60, 50] as V2]])),
    shapes: [g([el(0, 0, 30), fl(P.gold)]), g([el(0, 0, 44), fl(P.goldLight, 25)])],
  },
]);

/* 6. Umbrelă de plajă */
const iconUmbrella = icon("umbrella", [
  {
    nm: "Umbrella",
    p: [60, 98],
    r: k1(cycle(T, 120, 0, [[0, -5], [60, 5]])),
    shapes: [
      g([...[-30, -10, 10, 30].map((x) => arc(x, -42, 10, 180, 0, 6)), fl(P.gold), st(P.navy, 4)]),
      g([path([[-40, -42], [0, -72], [40, -42]], true, [0, 0.3, 0]), fl(P.gold), st(P.navy, 4.5)]),
      g([line([0, -72], [0, 0]), st(P.navy, 4.5)]),
    ],
  },
  { nm: "Sand", shapes: [g([path(wavePts(102, 2, 24, 14, 110), false, 0.5), st(P.gold, 4)])] },
]);

/* 7. Cocktail */
const iconCocktail = icon("cocktail", [
  {
    nm: "Lemon",
    p: [86, 34],
    r: k1([[0, 0], [T, 180]], "linear"),
    shapes: [
      g([line([-6, 0], [6, 0]), line([0, -6], [0, 6]), line([-4, -4], [4, 4]), line([-4, 4], [4, -4]), st(P.cream, 1.6)]),
      g([el(0, 0, 18), fl(P.goldLight), st(P.navy, 3.5)]),
    ],
  },
  ...[
    [54, 0],
    [62, 14],
    [58, 28],
  ].map(
    ([x, ph], i): LayerDef => ({
      nm: `Bubble${i + 1}`,
      p: kp(cycle(T, 40, ph, [[0, [x, 58] as V2], [39, [x + 2, 42] as V2]]), "linear"),
      o: k1(cycle(T, 40, ph, [[0, 0], [8, 100], [39, 0]])),
      shapes: [g([el(0, 0, 4), fl(P.cream)])],
    }),
  ),
  {
    nm: "Glass",
    a: [60, 96],
    p: [60, 96],
    r: k1(cycle(T, 120, 0, [[0, -3], [60, 3]])),
    shapes: [
      g([line([74, 18], [64, 50]), st(P.navy, 3.5)]),
      g([path([[36, 38], [84, 38], [60, 64]], true), fl(P.gold)]),
      g([path([[30, 32], [90, 32], [60, 68]], true), fl(P.cream), st(P.navy, LW)]),
      g([line([60, 68], [60, 94]), line([44, 96], [76, 96]), st(P.navy, LW)]),
    ],
  },
]);

/* 8. Cafea */
const iconCoffee = icon("coffee", [
  ...[50, 68].map(
    (x, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp(cycle(T, 60, i * 30, [[0, [0, 4] as V2], [59, [0, -4] as V2]]), "linear"),
      shapes: [
        g([
          wisp(x, 30),
          trim(k1(cycle(T, 60, i * 30, [[0, 0], [30, 0], [59, 100]])), k1(cycle(T, 60, i * 30, [[0, 0], [30, 100], [59, 100]]))),
          st(P.gold, 4),
        ]),
      ],
    }),
  ),
  {
    nm: "Cup",
    shapes: [
      g([el(58, 54, 48, 8), fl(P.gold)]),
      g([arc(86, 68, 9, -90, 90), st(P.navy, LW)]),
      g([path([[32, 54], [84, 54], [80, 84], [68, 94], [48, 94], [36, 84]], true, [0, 0, 0.3, 0.3, 0.3, 0.3]), fl(P.cream), st(P.navy, LW)]),
      g([line([22, 100], [98, 100]), st(P.navy, LW)]),
    ],
  },
]);

/* 9. Room service (cloche) */
const iconCloche = icon("cloche", [
  ...[-10, 6].map(
    (dx, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp([[0, [60 + dx, 80]], [44, [60 + dx, 80]], [90, [62 + dx, 40]], [T, [62 + dx, 40]]], "linear"),
      o: k1([[0, 0], [44 + i * 4, 0], [56 + i * 4, 100], [90, 0], [T, 0]]),
      shapes: [g([wisp(0, 0), st(P.gold, 3.5)])],
    }),
  ),
  {
    nm: "Lid",
    a: [60, 88],
    p: kp([[0, [60, 88]], [30, [60, 88], "out"], [46, [72, 66]], [84, [72, 66]], [100, [60, 88]], [T, [60, 88]]]),
    r: k1([[0, 0], [30, 0, "out"], [46, 18], [84, 18], [100, 0], [T, 0]]),
    shapes: [
      g([path([[36, 80], [40, 68]], false), st(P.gold, 3.5)]),
      g([el(60, 45, 11), fl(P.gold), st(P.navy, 3.5)]),
      g([path([[24, 88], [28, 66], [60, 51], [92, 66], [96, 88]], true, [0, 0.33, 0.33, 0.33, 0]), fl(P.cream), st(P.navy, LW)]),
    ],
  },
  {
    nm: "Plate",
    shapes: [g([el(60, 86, 40, 9), fl(P.goldLight)]), g([line([18, 92], [102, 92]), st(P.navy, LW)])],
  },
]);

/* 10. Spa (lotus) */
const petal = (pts: V2[]) => path(pts, true, 0.4);
const iconSpa = icon("spa", [
  {
    nm: "Water",
    shapes: [
      g([line([30, 96], [90, 96]), st(P.navy, 4)], { a: [60, 96], p: [60, 96], s: ks2(cycle(T, 60, 0, [[0, [100, 100] as V2], [30, [86, 100] as V2]])) }),
      g([line([42, 104], [78, 104]), st(P.gold, 3.5)], { a: [60, 104], p: [60, 104], s: ks2(cycle(T, 60, 30, [[0, [100, 100] as V2], [30, [80, 100] as V2]])) }),
    ],
  },
  { nm: "Center", shapes: [g([petal([[60, 84], [68, 62], [60, 38], [52, 62]]), fl(P.gold), st(P.navy, 4)])] },
  ...([
    [-1, 8, [[0, 0], [-14, -6], [-24, -30], [-6, -20]]],
    [1, 8, [[0, 0], [14, -6], [24, -30], [6, -20]]],
    [-1, 14, [[0, 0], [-24, 0], [-40, -16], [-12, -10]]],
    [1, 14, [[0, 0], [24, 0], [40, -16], [12, -10]]],
  ] as Array<[number, number, V2[]]>).map(
    ([dir, amp, pts], i): LayerDef => ({
      nm: `Petal${i + 1}`,
      p: [60, 84],
      r: k1(cycle(T, 120, 0, [[0, 0], [60, dir * amp]])),
      shapes: [g([petal(pts), fl(P.cream), st(P.navy, 4)])],
    }),
  ),
]);

/* 11. Wi-Fi */
const iconWifi = icon("wifi", [
  ...[14, 28, 42].map(
    (r, i): LayerDef => ({
      nm: `Gold${i + 1}`,
      o: k1(cycle(T, 60, i * 10, [[0, 0], [6, 100], [36, 100], [46, 0]])),
      shapes: [g([arc(60, 88, r, -135, -45), st(P.gold, 6)])],
    }),
  ),
  {
    nm: "Base",
    shapes: [g([arc(60, 88, 14, -135, -45), arc(60, 88, 28, -135, -45), arc(60, 88, 42, -135, -45), st(P.navy, 6)]), g([el(60, 90, 11), fl(P.navy)])],
  },
]);

/* 12. Parcare (mașină) */
const iconCar = icon("car", [
  {
    nm: "Road",
    mask: [[8, 90], [112, 90], [112, 112], [8, 112]],
    shapes: [g([...[0, 1, 2, 3, 4, 5, 6].map((i) => rc(i * 30, 104, 14, 3.5, 1.5)), fl(P.gold)], { p: kp([[0, [0, 0]], [T, [-60, 0]]], "linear") })],
  },
  { nm: "WheelF", p: [84, 82], r: k1([[0, 0], [T, 720]], "linear"), shapes: [g([line([-5, 0], [5, 0]), line([0, -5], [0, 5]), st(P.cream, 2)]), g([el(0, 0, 18), fl(P.navy)])] },
  { nm: "WheelR", p: [38, 82], r: k1([[0, 0], [T, 720]], "linear"), shapes: [g([line([-5, 0], [5, 0]), line([0, -5], [0, 5]), st(P.cream, 2)]), g([el(0, 0, 18), fl(P.navy)])] },
  {
    nm: "Body",
    p: kp(cycle(T, 30, 0, [[0, [0, 0] as V2], [15, [0, -2] as V2]])),
    shapes: [
      g([el(104, 68, 6), fl(P.goldLight)], { o: k1(cycle(T, 40, 0, [[0, 100], [20, 40]])) }),
      g([path([[49, 50], [59, 50], [59, 60], [41, 60]], true), path([[63, 50], [73, 50], [82, 60], [63, 60]], true), fl(P.goldLight)]),
      g([path([[16, 80], [18, 66], [36, 61], [46, 47], [76, 47], [90, 61], [102, 64], [106, 80]], true, [0, 0.3, 0.3, 0.2, 0.2, 0.3, 0.3, 0]), fl(P.cream), st(P.navy, LW)]),
    ],
  },
]);

/* 13. Cele trei stele */
const iconStars = icon("stars", [
  {
    nm: "Ornament",
    shapes: [
      g([line([28, 88], [52, 88]), line([68, 88], [92, 88]), trim(0, k1(cycle(T, 120, 0, [[0, 0], [30, 100], [96, 100], [110, 0]]))), st(P.navy, 3)]),
      g([star(60, 88, 5, 3.4, 4), fl(P.gold)], { o: k1(cycle(T, 120, 0, [[0, 0], [30, 100], [96, 100], [110, 0]])) }),
    ],
  },
  ...[
    [32, 62, 13],
    [60, 50, 17],
    [88, 62, 13],
  ].map(
    ([x, y, r], i): LayerDef => ({
      nm: `Star${i + 1}`,
      p: [x, y],
      s: ks(cycle(T, 120, i * 8, [[0, 0, "back"], [14, 100], [92, 100], [102, 0]])),
      r: k1(cycle(T, 120, i * 8, [[0, -40, "out"], [16, 0], [100, 0]])),
      shapes: [g([star(0, 0, r, r * 0.45), fl(P.gold), st(P.navy, 3.5)])],
    }),
  ),
]);

/* 14. Calendar (rezervare) */
const iconCalendar = icon("calendar", [
  {
    nm: "Check",
    shapes: [g([path([[70, 84], [76, 90], [88, 76]]), trim(0, k1(cycle(T, 120, 0, [[0, 0], [34, 0], [50, 100], [100, 100], [110, 0]]))), st(P.navy, 4)])],
  },
  {
    nm: "Mark",
    p: [79, 84],
    s: ks(cycle(T, 120, 0, [[0, 0], [20, 0, "back"], [34, 100], [100, 100], [110, 0]])),
    shapes: [g([el(0, 0, 26), fl(P.gold)])],
  },
  {
    nm: "Calendar",
    shapes: [
      g([...[40, 60, 80].flatMap((x) => [58, 72].map((y) => el(x, y, 5.5))), el(40, 86, 5.5), el(60, 86, 5.5), fl(P.navy, 55)]),
      g([line([42, 24], [42, 36]), line([78, 24], [78, 36]), st(P.navy, LW)]),
      g([rc(60, 38, 72, 16, 3), fl(P.gold)]),
      g([rc(60, 64, 72, 70, 8), fl(P.cream), st(P.navy, LW)]),
    ],
  },
]);

/* 15. Valiză */
const iconSuitcase = icon("suitcase", [
  {
    nm: "Tag",
    parent: "Case",
    p: [72, 38],
    r: k1(cycle(T, 60, 0, [[0, -20], [30, 16]])),
    shapes: [g([rc(0, 13, 11, 15, 2.5), fl(P.cream), st(P.navy, 2.5)]), g([line([0, 0], [0, 6]), st(P.navy, 2)])],
  },
  {
    nm: "Case",
    a: [60, 100],
    p: kp(cycle(T, 60, 0, [[0, [60, 100] as V2], [15, [60, 95] as V2], [30, [60, 100] as V2]])),
    r: k1(cycle(T, 60, 0, [[0, -5], [30, 5]])),
    shapes: [
      g([el(44, 100, 9), el(76, 100, 9), fl(P.navy)]),
      g([line([48, 42], [48, 90]), line([72, 42], [72, 90]), st(P.navy, 3.5, 70)]),
      g([rc(60, 66, 56, 58, 9), fl(P.gold), st(P.navy, LW)]),
      g([path([[48, 37], [48, 27], [72, 27], [72, 37]]), st(P.navy, LW)]),
    ],
  },
]);

/* 16. Locație (pin) */
const iconPin = icon("pin", [
  {
    nm: "Pin",
    p: kp(cycle(T, 120, 0, [[0, [0, -46] as V2, "in"], [18, [0, 0] as V2, "out"], [24, [0, -7] as V2, "in"], [30, [0, 0] as V2], [96, [0, 0] as V2, "in"], [110, [0, -46] as V2]])),
    o: k1(cycle(T, 120, 0, [[0, 0], [8, 100], [100, 100], [110, 0]])),
    shapes: [
      g([el(60, 54, 16), fl(P.gold)]),
      g([path([[60, 98], [44, 72], [40, 54], [46, 40], [60, 34], [74, 40], [80, 54], [76, 72]], true, [0, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3]), fl(P.navy), st(P.navy, 3)]),
    ],
  },
  {
    nm: "Ripple",
    p: [60, 100],
    s: ks(cycle(T, 120, 0, [[0, 40], [18, 40, "out"], [50, 140]])),
    o: k1(cycle(T, 120, 0, [[0, 0], [18, 0], [20, 100], [50, 0]])),
    shapes: [g([el(0, 0, 40, 12), st(P.gold, 3)])],
  },
  {
    nm: "Shadow",
    p: [60, 100],
    s: ks2(cycle(T, 120, 0, [[0, [40, 100] as V2], [18, [100, 100] as V2], [96, [100, 100] as V2], [110, [40, 100] as V2]])),
    shapes: [g([el(0, 0, 30, 7), fl(P.navy, 25)])],
  },
]);

/* 17. Busolă */
const iconCompass = icon("compass", [
  {
    nm: "Needle",
    p: [60, 60],
    r: k1([[0, -50], [20, 30], [34, -16], [46, 8], [56, -4], [64, 0], [100, 0], [T, -50]]),
    shapes: [
      g([el(0, 0, 9), fl(P.cream), st(P.navy, 3)]),
      g([path([[0, -30], [7, 0], [-7, 0]], true), fl(P.gold), st(P.navy, 2.5)]),
      g([path([[0, 30], [7, 0], [-7, 0]], true), fl(P.navy), st(P.navy, 2.5)]),
    ],
  },
  {
    nm: "Dial",
    shapes: [
      g([star(60, 14, 4.5), fl(P.gold)]),
      g([line([60, 24], [60, 30]), line([60, 90], [60, 96]), line([24, 60], [30, 60]), line([90, 60], [96, 60]), st(P.navy, 3)]),
      g([el(60, 60, 84), fl(P.cream), st(P.navy, LW)]),
    ],
  },
]);

/* 18. Coroană VIP */
const iconCrown = icon("crown", [
  twinkle("Tw1", [22, 26], 6, T, 60, 0, P.gold),
  twinkle("Tw2", [100, 22], 5, T, 60, 20, P.gold),
  twinkle("Tw3", [104, 78], 4, T, 60, 40, P.gold),
  {
    nm: "Crown",
    p: kp(cycle(T, 120, 0, [[0, [0, 2] as V2], [60, [0, -3] as V2]])),
    shapes: [
      g([el(22, 45, 10), el(60, 34, 10), el(98, 45, 10), fl(P.goldLight), st(P.navy, 3)]),
      g([el(60, 72, 9), el(40, 76, 7), el(80, 76, 7), fl(P.cream), st(P.navy, 2.5)]),
      g([path([[26, 84], [22, 48], [42, 64], [60, 38], [78, 64], [98, 48], [94, 84]], true), fl(P.gold), st(P.navy, LW)]),
      g([rc(60, 91, 70, 9, 3), fl(P.navy)]),
    ],
  },
]);

/* 19. Soare */
const iconSun = icon("sun", [
  {
    nm: "Rays",
    p: [60, 60],
    r: k1([[0, 0], [T, 45]], "linear"),
    s: ks(cycle(T, 60, 0, [[0, 100], [30, 108]])),
    shapes: [
      g([
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return line([Math.cos(a) * 30, Math.sin(a) * 30], [Math.cos(a) * 42, Math.sin(a) * 42]);
        }),
        st(P.navy, 4.5),
      ]),
      g([
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          return line([Math.cos(a) * 30, Math.sin(a) * 30], [Math.cos(a) * 36, Math.sin(a) * 36]);
        }),
        st(P.gold, 4),
      ]),
    ],
  },
  { nm: "Core", shapes: [g([el(60, 60, 40), fl(P.gold), st(P.navy, 4.5)])] },
]);

/* 20. Curățenie (spray) */
const iconCleaning = icon("cleaning", [
  twinkle("Tw1", [100, 28], 7, T, 40, 10, P.gold),
  twinkle("Tw2", [106, 58], 5, T, 40, 22, P.gold),
  twinkle("Tw3", [92, 80], 4, T, 40, 32, P.gold),
  ...[-20, -8, 4, 16].map(
    (ang, i): LayerDef => {
      const a = (ang * Math.PI) / 180;
      const to: V2 = [80 + Math.cos(a) * 26, 40 + Math.sin(a) * 26];
      return {
        nm: `Mist${i + 1}`,
        p: kp(cycle(T, 40, i * 3, [[0, [80, 40] as V2, "out"], [24, to]])),
        o: k1(cycle(T, 40, i * 3, [[0, 0], [4, 100], [24, 0]])),
        shapes: [g([el(0, 0, 4.5), fl(P.navy)])],
      };
    },
  ),
  {
    nm: "Bottle",
    shapes: [
      g([line([46, 46], [42, 58]), st(P.navy, 4)]),
      g([path([[38, 46], [38, 34], [64, 34], [76, 40], [64, 46]], true), fl(P.navy)]),
      g([rc(50, 51, 14, 9, 2), fl(P.navy)]),
      g([rc(50, 86, 22, 26, 4), fl(P.gold)]),
      g([rc(50, 78, 32, 46, 8), fl(P.cream), st(P.navy, LW)]),
    ],
  },
]);

/* ── catalog ───────────────────────────────────────────────── */

export type HotelIconId =
  | "icon-bell"
  | "icon-keycard"
  | "icon-door"
  | "icon-bed"
  | "icon-waves"
  | "icon-umbrella"
  | "icon-cocktail"
  | "icon-coffee"
  | "icon-cloche"
  | "icon-spa"
  | "icon-wifi"
  | "icon-car"
  | "icon-stars"
  | "icon-calendar"
  | "icon-suitcase"
  | "icon-pin"
  | "icon-compass"
  | "icon-crown"
  | "icon-sun"
  | "icon-cleaning";

export interface HotelIconMeta {
  id: HotelIconId;
  title: string;
  whereToUse: string;
  animationData: Record<string, unknown>;
}

export const HOTEL_ICONS: HotelIconMeta[] = [
  { id: "icon-bell", title: "Clopoțel de recepție", whereToUse: "Contact, butonul de chat, notificări de la recepție", animationData: iconBell },
  { id: "icon-keycard", title: "Card de cameră", whereToUse: "Check-in online, PIN-ul camerei, cardul din profil", animationData: iconKeycard },
  { id: "icon-door", title: "Ușa camerei", whereToUse: "Camerele, statusul camerei la housekeeping", animationData: iconDoor },
  { id: "icon-bed", title: "Pat", whereToUse: "Lista de camere, numărul de paturi, pagina camerei", animationData: iconBed },
  { id: "icon-waves", title: "Marea", whereToUse: "Facilități, vederea la mare, pagina de locații", animationData: iconWaves },
  { id: "icon-umbrella", title: "Umbrelă de plajă", whereToUse: "Plaja privată, facilități, ofertele de vară", animationData: iconUmbrella },
  { id: "icon-cocktail", title: "Cocktail", whereToUse: "Meniul barului, room service, happy hour", animationData: iconCocktail },
  { id: "icon-coffee", title: "Cafea", whereToUse: "Mic dejun, meniul de dimineață, extra la rezervare", animationData: iconCoffee },
  { id: "icon-cloche", title: "Room service", whereToUse: "Butonul de comandă, meniul digital, comanda activă", animationData: iconCloche },
  { id: "icon-spa", title: "Spa", whereToUse: "Facilitățile spa, pachetele de relaxare", animationData: iconSpa },
  { id: "icon-wifi", title: "Wi-Fi", whereToUse: "Datele de Wi-Fi, cardul de check-in", animationData: iconWifi },
  { id: "icon-car", title: "Parcare", whereToUse: "Parcarea, indicații de drum, contact", animationData: iconCar },
  { id: "icon-stars", title: "Cele trei stele", whereToUse: "Recenzii, rating, secțiunea Despre noi", animationData: iconStars },
  { id: "icon-calendar", title: "Rezervare", whereToUse: "Bara de căutare, disponibilitate, confirmarea rezervării", animationData: iconCalendar },
  { id: "icon-suitcase", title: "Valiză", whereToUse: "Rezervările mele, check-out, transfer", animationData: iconSuitcase },
  { id: "icon-pin", title: "Locație", whereToUse: "Harta, pagina de locații, contact", animationData: iconPin },
  { id: "icon-compass", title: "Busolă", whereToUse: "Ghidul local, pagina 404, explorarea zonei", animationData: iconCompass },
  { id: "icon-crown", title: "Coroană VIP", whereToUse: "Programul de fidelitate, reducerile VIP", animationData: iconCrown },
  { id: "icon-sun", title: "Soare", whereToUse: "Vremea în Mamaia, ofertele de vară", animationData: iconSun },
  { id: "icon-cleaning", title: "Curățenie", whereToUse: "Housekeeping, camera curată, cererile de curățenie", animationData: iconCleaning },
];

export const HOTEL_ICON_BY_ID = Object.fromEntries(HOTEL_ICONS.map((i) => [i.id, i])) as Record<HotelIconId, HotelIconMeta>;
