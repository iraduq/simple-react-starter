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
  path,
  rc,
  st,
  trim,
} from "../lottieBuilder";
import { LW, T, circlePts, icon, wavePts } from "./iconsSetA";

const wisp = (x: number, y: number) =>
  path([[x, y + 10], [x - 5, y], [x + 5, y - 10], [x - 2, y - 20]], false, 0.45);

/* 5. Marea — valuri turcoaz/aqua în loop continuu și soare portocaliu-auriu */
const waveMask = circlePts(60, 60, 44);
export const iconWaves = icon("waves", [
  { nm: "Ring", shapes: [g([el(60, 60, 92), st(P.flameOrange, LW)])] },
  {
    nm: "WaveFront",
    mask: waveMask,
    shapes: [
      g([path(wavePts(82, 5, 24, -48, 168), false, 0.5), st(P.seaBlue, LW + 1)], {
        p: kp([[0, [0, 0]], [T, [-48, 0]]], "linear"),
      }),
    ],
  },
  {
    nm: "WaveBack",
    mask: waveMask,
    shapes: [
      g([path(wavePts(70, 4.5, 28, -56, 176), false, 0.5), st(P.skyBlue, 4.5)], {
        p: kp([[0, [-56, 0]], [T, [0, 0]]], "linear"),
      }),
      g([rc(60, 92, 100, 48), fl(P.skyBlue, 35)]),
    ],
  },
  {
    nm: "Sun",
    p: kp(cycle(T, 120, 0, [[0, [60, 56] as V2], [60, [60, 45] as V2], [120, [60, 56] as V2]])),
    s: ks(cycle(T, 120, 0, [[0, 95], [60, 112], [120, 95]])),
    shapes: [
      g([el(0, 0, 28), fl(P.flameOrange), st(P.goldBright, 3)]),
      g([el(0, 0, 42), fl(P.goldBright, 40)]),
    ],
  },
]);

/* 6. Umbrelă de plajă — se leagănă lin în briză + minge de plajă */
export const iconUmbrella = icon("umbrella", [
  {
    nm: "BeachBall",
    p: kp(cycle(T, 120, 0, [[0, [24, 92] as V2], [60, [40, 92] as V2], [120, [24, 92] as V2]])),
    r: k1([[0, 0], [T, 360]], "linear"),
    shapes: [
      g([line([-7, 0], [7, 0]), line([0, -7], [0, 7]), st(P.white, 2.5)]),
      g([el(0, 0, 16), fl(P.magenta), st(P.navyDeep, 3)]),
    ],
  },
  {
    nm: "Umbrella",
    p: [64, 98],
    r: k1(cycle(T, 120, 0, [[0, -7], [60, 7], [120, -7]])),
    shapes: [
      g([...[-30, -10, 10, 30].map((x) => arc(x, -42, 10, 180, 0, 6)), fl(P.goldBright), st(P.navyDeep, 3.8)]),
      g([path([[-40, -42], [0, -74], [40, -42]], true, [0, 0.32, 0]), fl(P.coral), st(P.navyDeep, 4.2)]),
      g([line([0, -74], [0, 0]), st(P.panHandle, 4.5)]),
    ],
  },
  {
    nm: "Sand",
    shapes: [g([path(wavePts(102, 2.5, 24, 12, 110), false, 0.5), st(P.goldBright, 5)])],
  },
]);

/* 7. Cocktail — felie de lime verde care se rotește lin 360°, băutură coral-magenta */
export const iconCocktail = icon("cocktail", [
  {
    nm: "LimeWheel",
    p: [86, 34],
    r: k1([[0, 0], [T, 360]], "linear"),
    shapes: [
      g([line([-6, 0], [6, 0]), line([0, -6], [0, 6]), line([-4, -4], [4, 4]), line([-4, 4], [4, -4]), st(P.white, 1.8)]),
      g([el(0, 0, 20), fl(P.emerald), st(P.palmGreen, 3.5)]),
    ],
  },
  ...[
    [52, 0],
    [60, 40],
    [66, 80],
  ].map(
    ([x, ph], i): LayerDef => ({
      nm: `Bubble${i + 1}`,
      p: kp(cycle(T, 120, ph, [[0, [x, 58] as V2, "linear"], [120, [x + 2, 36] as V2, "hold"]])),
      o: k1(cycle(T, 120, ph, [[0, 20], [50, 100], [120, 20]])),
      shapes: [g([el(0, 0, 5.5), fl(P.goldBright)])],
    }),
  ),
  {
    nm: "Glass",
    a: [60, 96],
    p: [60, 96],
    r: k1(cycle(T, 120, 0, [[0, -4], [60, 4], [120, -4]])),
    shapes: [
      g([line([42, 16], [56, 52]), st(P.skyBlue, 4)]),
      g([path([[35, 38], [85, 38], [60, 65]], true), fl(P.magenta)]),
      g([path([[28, 32], [92, 32], [60, 68]], true), st(P.navyDeep, LW)]),
      g([line([60, 68], [60, 95]), line([42, 96], [78, 96]), st(P.navyDeep, LW)]),
    ],
  },
]);

/* 8. Cafea — ceașcă coral-portocalie cu aburi calzi și farfurioară smarald */
export const iconCoffee = icon("coffee", [
  ...[48, 60, 72].map(
    (x, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp(cycle(T, 120, i * 40, [[0, [0, 5] as V2], [60, [0, -7] as V2], [120, [0, 5] as V2]])),
      o: k1(cycle(T, 120, i * 40, [[0, 30], [60, 100], [120, 30]])),
      shapes: [g([wisp(x, 30), st(i === 1 ? P.flameOrange : P.goldBright, 4)])],
    }),
  ),
  {
    nm: "Cup",
    p: kp(cycle(T, 120, 0, [[0, [0, 0] as V2], [60, [0, -3] as V2], [120, [0, 0] as V2]])),
    shapes: [
      g([el(58, 54, 48, 9), fl(P.panHandle)]),
      g([arc(86, 68, 10, -90, 90), st(P.coral, LW)]),
      g([
        path([[32, 54], [84, 54], [80, 84], [68, 94], [48, 94], [36, 84]], true, [0, 0, 0.3, 0.3, 0.3, 0.3]),
        fl(P.coral),
        st(P.navyDeep, LW),
      ]),
      g([line([20, 100], [100, 100]), st(P.emerald, LW + 1)]),
    ],
  },
]);

/* 9. Room service (cloche) — capacul violet-turcoaz se ridică lin și dezvăluie preparatul */
export const iconCloche = icon("cloche", [
  ...[-12, 0, 12].map(
    (dx, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp(cycle(T, 120, i * 40, [[0, [60 + dx, 76] as V2, "linear"], [120, [62 + dx, 36] as V2, "hold"]])),
      o: k1(cycle(T, 120, i * 40, [[0, 20], [60, 100], [120, 20]])),
      shapes: [g([wisp(0, 0), st(P.flameOrange, 3.5)])],
    }),
  ),
  {
    nm: "Lid",
    a: [60, 86],
    p: kp(cycle(T, 120, 0, [[0, [60, 86] as V2], [50, [70, 56] as V2], [70, [70, 56] as V2], [120, [60, 86] as V2]])),
    r: k1(cycle(T, 120, 0, [[0, 0], [50, 22], [70, 22], [120, 0]])),
    shapes: [
      g([el(60, 44, 12), fl(P.goldBright), st(P.navyDeep, 3.5)]),
      g([path([[24, 86], [28, 64], [60, 49], [92, 64], [96, 86]], true, [0, 0.33, 0.33, 0.33, 0]), fl(P.violet), st(P.navyDeep, LW)]),
    ],
  },
  {
    nm: "DishAndPlate",
    shapes: [
      g([el(54, 82, 26, 14), fl(P.flameOrange)]),
      g([el(68, 83, 18, 11), fl(P.emerald)]),
      g([line([16, 90], [104, 90]), st(P.coral, LW + 1)]),
    ],
  },
]);

/* 10. Spa (lotus) — petale magenta, corai și aurii în respirație lentă */
const petal = (pts: V2[]) => path(pts, true, 0.4);
export const iconSpa = icon("spa", [
  {
    nm: "Water",
    shapes: [
      g([line([26, 96], [94, 96]), st(P.skyBlue, 4.5)], {
        a: [60, 96],
        p: [60, 96],
        s: ks2(cycle(T, 120, 0, [[0, [105, 100] as V2], [60, [82, 100] as V2], [120, [105, 100] as V2]])),
      }),
      g([line([38, 105], [82, 105]), st(P.emerald, 4)], {
        a: [60, 105],
        p: [60, 105],
        s: ks2(cycle(T, 120, 60, [[0, [105, 100] as V2], [60, [78, 100] as V2], [120, [105, 100] as V2]])),
      }),
    ],
  },
  {
    nm: "Center",
    a: [60, 84],
    p: [60, 84],
    s: ks(cycle(T, 120, 0, [[0, 95], [60, 110], [120, 95]])),
    shapes: [g([petal([[60, 84], [69, 60], [60, 34], [51, 60]]), fl(P.goldBright), st(P.navyDeep, 3.8)])],
  },
  ...([
    [-1, 10, [[0, 0], [-14, -6], [-26, -32], [-6, -22]], P.magenta],
    [1, 10, [[0, 0], [14, -6], [26, -32], [6, -22]], P.magenta],
    [-1, 16, [[0, 0], [-24, 0], [-42, -18], [-12, -12]], P.emerald],
    [1, 16, [[0, 0], [24, 0], [42, -18], [12, -12]], P.emerald],
  ] as Array<[number, number, V2[], typeof P.coral]>).map(
    ([dir, amp, pts, col], i): LayerDef => ({
      nm: `Petal${i + 1}`,
      p: [60, 84],
      r: k1(cycle(T, 120, 0, [[0, 0], [60, dir * amp], [120, 0]])),
      shapes: [g([petal(pts), fl(col), st(P.navyDeep, 3.8)])],
    }),
  ),
]);

/* 11. Wi-Fi — unde de semnal în culori vii (smarald, turcoaz, violet) */
export const iconWifi = icon("wifi", [
  ...[
    [16, P.emerald, 0],
    [30, P.skyBlue, 30],
    [44, P.violet, 60],
  ].map(
    ([r, col, ph], i): LayerDef => ({
      nm: `Signal${i + 1}`,
      a: [60, 88],
      p: [60, 88],
      s: ks(cycle(T, 120, ph as number, [[0, 93], [60, 108], [120, 93]])),
      o: k1(cycle(T, 120, ph as number, [[0, 40], [60, 100], [120, 40]])),
      shapes: [g([arc(60, 88, r as number, -135, -45), st(col as typeof P.emerald, 6.5)])],
    }),
  ),
  {
    nm: "Dot",
    p: [60, 90],
    s: ks(cycle(T, 120, 0, [[0, 92], [60, 122], [120, 92]])),
    shapes: [g([el(0, 0, 13), fl(P.coral), st(P.navyDeep, 3)])],
  },
]);

export { trim };
