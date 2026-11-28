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
  path,
  rc,
  st,
  star,
  twinkle,
} from "../lottieBuilder";
import { LW, T, icon } from "./iconsSetA";

/* 16. Locație (pin) — MEREU VIZIBIL, pin GPS roșu-coral care plutește lin deasupra hărții smarald */
export const iconPin = icon("pin", [
  {
    nm: "Pin",
    p: kp(cycle(T, 120, 0, [[0, [0, 0] as V2], [60, [0, -14] as V2], [120, [0, 0] as V2]])),
    r: k1(cycle(T, 120, 0, [[0, -4], [60, 4], [120, -4]])),
    shapes: [
      g([el(60, 50, 17), fl(P.goldBright), st(P.navyDeep, 3)]),
      g([
        path([[60, 92], [42, 68], [38, 50], [45, 34], [60, 28], [75, 34], [82, 50], [78, 68]], true, [0, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3]),
        fl(P.scooterRed),
        st(P.navyDeep, 4),
      ]),
    ],
  },
  {
    nm: "RadarRipple",
    p: [60, 98],
    s: ks(cycle(T, 120, 0, [[0, 45, "linear"], [120, 145, "hold"]])),
    o: k1(cycle(T, 120, 0, [[0, 95, "linear"], [120, 10, "hold"]])),
    shapes: [g([el(0, 0, 42, 14), st(P.coral, 3.5)])],
  },
  {
    nm: "MapBase",
    p: [60, 98],
    s: ks2(cycle(T, 120, 0, [[0, [100, 100] as V2], [60, [84, 92] as V2], [120, [100, 100] as V2]])),
    shapes: [
      g([el(0, 0, 64, 18), fl(P.emerald), st(P.navyDeep, 3)]),
      g([el(0, 0, 32, 9), fl(P.goldBright)]),
    ],
  },
]);

/* 17. Busolă — cadran turcoaz/auriu cu ac roșu-coral în balans lin */
export const iconCompass = icon("compass", [
  {
    nm: "Needle",
    p: [60, 60],
    r: k1(cycle(T, 120, 0, [[0, -35], [60, 35], [120, -35]])),
    shapes: [
      g([el(0, 0, 11), fl(P.goldBright), st(P.navyDeep, 3)]),
      g([path([[0, -32], [8, 0], [-8, 0]], true), fl(P.scooterRed), st(P.navyDeep, 2.5)]),
      g([path([[0, 32], [8, 0], [-8, 0]], true), fl(P.violet), st(P.navyDeep, 2.5)]),
    ],
  },
  {
    nm: "Dial",
    shapes: [
      g([star(60, 13, 6), fl(P.scooterRed)]),
      g([line([60, 22], [60, 30]), line([60, 90], [60, 98]), line([22, 60], [30, 60]), line([90, 60], [98, 60]), st(P.navyDeep, 3.5)]),
      g([el(60, 60, 74), fl(P.skyBlue, 30)]),
      g([el(60, 60, 86), fl(P.white), st(P.navyDeep, LW)]),
    ],
  },
]);

/* 18. Coroană VIP — aur strălucitor cu rubine, smaralde și safire în plutire lină */
export const iconCrown = icon("crown", [
  twinkle("Tw1", [20, 24], 7, T, 120, 0, P.flameOrange),
  twinkle("Tw2", [100, 22], 6, T, 120, 40, P.emerald),
  twinkle("Tw3", [104, 76], 6, T, 120, 80, P.magenta),
  {
    nm: "Crown",
    p: kp(cycle(T, 120, 0, [[0, [0, 3] as V2], [60, [0, -5] as V2], [120, [0, 3] as V2]])),
    r: k1(cycle(T, 120, 0, [[0, -3.5], [60, 3.5], [120, -3.5]])),
    shapes: [
      g([el(22, 44, 11), fl(P.emerald), st(P.navyDeep, 3)]),
      g([el(60, 32, 13), fl(P.scooterRed), st(P.navyDeep, 3)]),
      g([el(98, 44, 11), fl(P.skyBlue), st(P.navyDeep, 3)]),
      g([el(60, 72, 10), fl(P.emerald), st(P.navyDeep, 2.5)]),
      g([el(40, 75, 8), el(80, 75, 8), fl(P.magenta), st(P.navyDeep, 2.5)]),
      g([path([[26, 84], [22, 48], [42, 64], [60, 38], [78, 64], [98, 48], [94, 84]], true), fl(P.goldBright), st(P.navyDeep, LW)]),
      g([rc(60, 91, 72, 10, 4), fl(P.violet), st(P.navyDeep, 3)]),
    ],
  },
]);

/* 19. Soare — miez portocaliu-auriu pulsant și raze care se rotesc lin 90° */
export const iconSun = icon("sun", [
  {
    nm: "Rays",
    p: [60, 60],
    r: k1([[0, 0], [T, 90]], "linear"),
    s: ks(cycle(T, 120, 0, [[0, 94], [60, 110], [120, 94]])),
    shapes: [
      g([
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return line([Math.cos(a) * 29, Math.sin(a) * 29], [Math.cos(a) * 45, Math.sin(a) * 45]);
        }),
        st(P.flameOrange, 5),
      ]),
      g([
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          return line([Math.cos(a) * 29, Math.sin(a) * 29], [Math.cos(a) * 38, Math.sin(a) * 38]);
        }),
        st(P.goldBright, 4.5),
      ]),
    ],
  },
  {
    nm: "Core",
    p: [60, 60],
    s: ks(cycle(T, 120, 0, [[0, 96], [60, 108], [120, 96]])),
    shapes: [
      g([el(0, 0, 26), fl(P.flameYellow)]),
      g([el(0, 0, 42), fl(P.flameOrange), st(P.navyDeep, 4.2)]),
    ],
  },
]);

/* 20. Curățenie (spray turcoaz/smarald care pulverizează lin picături strălucitoare) */
export const iconCleaning = icon("cleaning", [
  twinkle("Tw1", [100, 26], 8, T, 120, 0, P.goldBright),
  twinkle("Tw2", [106, 56], 6, T, 120, 40, P.emerald),
  twinkle("Tw3", [92, 80], 6, T, 120, 80, P.magenta),
  ...[-22, -8, 6, 20].map(
    (ang, i): LayerDef => {
      const a = (ang * Math.PI) / 180;
      const to: V2 = [78 + Math.cos(a) * 30, 40 + Math.sin(a) * 30];
      return {
        nm: `Mist${i + 1}`,
        p: kp(cycle(T, 120, i * 30, [[0, [76, 40] as V2, "linear"], [120, to, "hold"]])),
        o: k1(cycle(T, 120, i * 30, [[0, 25], [50, 100], [120, 15]])),
        shapes: [g([el(0, 0, 6.5), fl(i % 2 ? P.skyBlue : P.emerald)])],
      };
    },
  ),
  {
    nm: "Bottle",
    a: [48, 96],
    p: [48, 96],
    r: k1(cycle(T, 120, 0, [[0, 0], [50, 6], [85, -2], [120, 0]])),
    shapes: [
      g([line([46, 46], [38, 60]), st(P.coral, 4.5)]),
      g([path([[38, 46], [38, 33], [64, 33], [76, 40], [64, 46]], true), fl(P.coral), st(P.navyDeep, 3.2)]),
      g([rc(50, 51, 14, 9, 2), fl(P.violet)]),
      g([rc(50, 84, 22, 24, 5), fl(P.emerald)]),
      g([rc(50, 78, 34, 46, 9), fl(P.skyBlue), st(P.navyDeep, LW)]),
    ],
  },
]);
