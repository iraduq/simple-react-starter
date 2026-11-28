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

/* 16. Locație (pin) — MEREU VIZIBIL, pin GPS roșu-intens care sare deasupra hărții smarald */
export const iconPin = icon("pin", [
  {
    nm: "Pin",
    p: kp(cycle(T, 60, 0, [[0, [0, 0] as V2, "out"], [30, [0, -15] as V2, "in"]])),
    r: k1(cycle(T, 60, 0, [[0, -5], [30, 5]])),
    shapes: [
      g([el(60, 50, 17), fl(P.goldBright), st(P.navy, 3)]),
      g([
        path([[60, 92], [42, 68], [38, 50], [45, 34], [60, 28], [75, 34], [82, 50], [78, 68]], true, [0, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3]),
        fl(P.scooterRed),
        st(P.navy, 4),
      ]),
    ],
  },
  {
    nm: "RadarRipple",
    p: [60, 98],
    s: ks(cycle(T, 60, 0, [[0, 45], [59, 145]])),
    o: k1(cycle(T, 60, 0, [[0, 100], [59, 15]])),
    shapes: [g([el(0, 0, 42, 14), st(P.coral, 3.5)])],
  },
  {
    nm: "MapBase",
    p: [60, 98],
    s: ks2(cycle(T, 60, 0, [[0, [100, 100] as V2], [30, [82, 92] as V2]])),
    shapes: [
      g([el(0, 0, 64, 18), fl(P.emerald), st(P.navy, 3)]),
      g([el(0, 0, 32, 9), fl(P.goldBright)]),
    ],
  },
]);

/* 17. Busolă — cadran turcoaz/auriu cu ac roșu-aprins care caută Nordul continuu */
export const iconCompass = icon("compass", [
  {
    nm: "Needle",
    p: [60, 60],
    r: k1(cycle(T, 120, 0, [[0, -45], [25, 35], [50, -22], [75, 18], [100, -10], [120, -45]])),
    shapes: [
      g([el(0, 0, 11), fl(P.goldBright), st(P.navy, 3)]),
      g([path([[0, -32], [8, 0], [-8, 0]], true), fl(P.scooterRed), st(P.navy, 2.5)]),
      g([path([[0, 32], [8, 0], [-8, 0]], true), fl(P.navy), st(P.navy, 2.5)]),
    ],
  },
  {
    nm: "Dial",
    shapes: [
      g([star(60, 13, 6), fl(P.scooterRed)]),
      g([line([60, 22], [60, 30]), line([60, 90], [60, 98]), line([22, 60], [30, 60]), line([90, 60], [98, 60]), st(P.navy, 3.5)]),
      g([el(60, 60, 74), fl(P.skyBlue, 30)]),
      g([el(60, 60, 86), fl(P.cream), st(P.navy, LW)]),
    ],
  },
]);

/* 18. Coroană VIP — aur strălucitor cu rubine, smaralde și safire */
export const iconCrown = icon("crown", [
  twinkle("Tw1", [20, 24], 7, T, 40, 0, P.flameOrange),
  twinkle("Tw2", [100, 22], 6, T, 40, 14, P.emerald),
  twinkle("Tw3", [104, 76], 6, T, 40, 28, P.coral),
  {
    nm: "Crown",
    p: kp(cycle(T, 60, 0, [[0, [0, 3] as V2], [30, [0, -5] as V2]])),
    r: k1(cycle(T, 60, 0, [[0, -4], [30, 4]])),
    shapes: [
      g([el(22, 44, 11), fl(P.emerald), st(P.navy, 3)]),
      g([el(60, 32, 13), fl(P.scooterRed), st(P.navy, 3)]),
      g([el(98, 44, 11), fl(P.skyBlue), st(P.navy, 3)]),
      g([el(60, 72, 10), fl(P.emerald), st(P.navy, 2.5)]),
      g([el(40, 75, 8), el(80, 75, 8), fl(P.coral), st(P.navy, 2.5)]),
      g([path([[26, 84], [22, 48], [42, 64], [60, 38], [78, 64], [98, 48], [94, 84]], true), fl(P.goldBright), st(P.navy, LW)]),
      g([rc(60, 91, 72, 10, 4), fl(P.scooterRed), st(P.navy, 3)]),
    ],
  },
]);

/* 19. Soare — miez portocaliu-auriu pulsant și raze care se rotesc continuu */
export const iconSun = icon("sun", [
  {
    nm: "Rays",
    p: [60, 60],
    r: k1([[0, 0], [T, 180]], "linear"),
    s: ks(cycle(T, 40, 0, [[0, 94], [20, 112]])),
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
    s: ks(cycle(T, 40, 0, [[0, 96], [20, 108]])),
    shapes: [
      g([el(0, 0, 26), fl(P.flameYellow)]),
      g([el(0, 0, 42), fl(P.flameOrange), st(P.navy, 4.2)]),
    ],
  },
]);

/* 20. Curățenie (spray turcoaz/smarald care pulverizează jeturi de picături) */
export const iconCleaning = icon("cleaning", [
  twinkle("Tw1", [100, 26], 8, T, 40, 8, P.goldBright),
  twinkle("Tw2", [106, 56], 6, T, 40, 20, P.emerald),
  twinkle("Tw3", [92, 80], 6, T, 40, 32, P.coral),
  ...[-22, -8, 6, 20].map(
    (ang, i): LayerDef => {
      const a = (ang * Math.PI) / 180;
      const to: V2 = [78 + Math.cos(a) * 30, 40 + Math.sin(a) * 30];
      return {
        nm: `Mist${i + 1}`,
        p: kp(cycle(T, 32, i * 4, [[0, [76, 40] as V2, "out"], [31, to]])),
        o: k1(cycle(T, 32, i * 4, [[0, 25], [8, 100], [31, 15]])),
        shapes: [g([el(0, 0, 6.5), fl(i % 2 ? P.skyBlue : P.emerald)])],
      };
    },
  ),
  {
    nm: "Bottle",
    a: [48, 96],
    p: [48, 96],
    r: k1(cycle(T, 32, 0, [[0, 0], [10, 6], [22, -2], [31, 0]])),
    shapes: [
      g([line([46, 46], [38, 60]), st(P.coral, 4.5)]),
      g([path([[38, 46], [38, 33], [64, 33], [76, 40], [64, 46]], true), fl(P.coral), st(P.navy, 3.2)]),
      g([rc(50, 51, 14, 9, 2), fl(P.navy)]),
      g([rc(50, 84, 22, 24, 5), fl(P.emerald)]),
      g([rc(50, 78, 34, 46, 9), fl(P.skyBlue), st(P.navy, LW)]),
    ],
  },
]);
