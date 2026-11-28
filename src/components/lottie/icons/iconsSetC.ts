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
  line,
  path,
  rc,
  st,
  star,
  trim,
} from "../lottieBuilder";
import { LW, T, icon } from "./iconsSetA";

/* 12. Parcare (mașină roșie-coral cu roți cu spițe care se învârt lin 360° și șosea rulantă) */
export const iconCar = icon("car", [
  {
    nm: "Road",
    mask: [[6, 88], [114, 88], [114, 114], [6, 114]],
    shapes: [
      g(
        [...[0, 1, 2, 3, 4, 5, 6].map((i) => rc(i * 30, 104, 16, 4, 2)), fl(P.emerald)],
        { p: kp([[0, [0, 0]], [T, [-60, 0]]], "linear") },
      ),
    ],
  },
  {
    nm: "WheelF",
    p: [84, 82],
    r: k1([[0, 0], [T, 360]], "linear"),
    shapes: [
      g([line([-7, 0], [7, 0]), line([0, -7], [0, 7]), st(P.goldBright, 2.8)]),
      g([el(0, 0, 20), fl(P.panMetal), st(P.navyDeep, 3)]),
    ],
  },
  {
    nm: "WheelR",
    p: [36, 82],
    r: k1([[0, 0], [T, 360]], "linear"),
    shapes: [
      g([line([-7, 0], [7, 0]), line([0, -7], [0, 7]), st(P.goldBright, 2.8)]),
      g([el(0, 0, 20), fl(P.panMetal), st(P.navyDeep, 3)]),
    ],
  },
  {
    nm: "Body",
    p: kp(cycle(T, 60, 0, [[0, [0, 0] as V2], [30, [0, -3.5] as V2], [60, [0, 0] as V2]])),
    shapes: [
      g([path([[104, 65], [118, 58], [118, 76]], true), fl(P.flameYellow, 80)], {
        o: k1(cycle(T, 120, 0, [[0, 100], [60, 45], [120, 100]])),
      }),
      g([el(104, 68, 7), fl(P.goldBright)]),
      g(
        [
          path([[48, 49], [59, 49], [59, 60], [39, 60]], true),
          path([[63, 49], [74, 49], [84, 60], [63, 60]], true),
          fl(P.skyBlue),
        ],
      ),
      g([
        path([[14, 80], [17, 65], [35, 60], [46, 46], [76, 46], [90, 60], [103, 63], [107, 80]], true, [0, 0.3, 0.3, 0.2, 0.2, 0.3, 0.3, 0]),
        fl(P.scooterRed),
        st(P.navyDeep, LW),
      ]),
    ],
  },
]);

/* 13. Cele trei stele — MEREU VIZIBILE, val lin auriu-portocaliu-magenta cu panglică */
export const iconStars = icon("stars", [
  {
    nm: "RibbonBanner",
    p: [60, 92],
    s: ks(cycle(T, 120, 0, [[0, 96], [60, 106], [120, 96]])),
    shapes: [
      g([star(0, 0, 7, 3.5, 4), fl(P.goldBright)]),
      g([rc(0, 0, 74, 12, 6), fl(P.violet), st(P.navyDeep, 3.2)]),
      g([line([-46, 4], [-28, 4]), line([28, 4], [46, 4]), st(P.emerald, 4.5)]),
    ],
  },
  ...[
    [28, 60, 16, P.coral, 0, -9],
    [60, 44, 22, P.goldBright, 40, 10],
    [92, 60, 16, P.flameOrange, 80, -9],
  ].map(
    ([x, y, r, col, ph, rotAmp], i): LayerDef => ({
      nm: `Star${i + 1}`,
      p: kp(cycle(T, 120, ph as number, [[0, [x as number, y as number] as V2], [60, [x as number, (y as number) - 7] as V2], [120, [x as number, y as number] as V2]])),
      s: ks(cycle(T, 120, ph as number, [[0, 92], [60, 122], [120, 92]])),
      r: k1(cycle(T, 120, ph as number, [[0, -(rotAmp as number)], [60, rotAmp as number], [120, -(rotAmp as number)]])),
      shapes: [
        g([el(0, 0, (r as number) * 0.55), fl(P.flameYellow)]),
        g([star(0, 0, r as number, (r as number) * 0.46), fl(col as typeof P.goldBright), st(P.navyDeep, 3.5)]),
      ],
    }),
  ),
]);

/* 14. Calendar (rezervare) — antet magenta-coral și sigiliu verde smarald cu bifă */
export const iconCalendar = icon("calendar", [
  {
    nm: "Check",
    shapes: [
      g([
        path([[70, 84], [77, 91], [90, 76]]),
        trim(0, k1(cycle(T, 120, 0, [[0, 40], [60, 100], [120, 40]]))),
        st(P.white, 4.5),
      ]),
    ],
  },
  {
    nm: "Mark",
    p: [79, 84],
    s: ks(cycle(T, 120, 0, [[0, 92], [60, 118], [120, 92]])),
    shapes: [g([el(0, 0, 28), fl(P.emerald), st(P.navyDeep, 3.2)])],
  },
  {
    nm: "Calendar",
    shapes: [
      g([...[38, 58, 78].flatMap((x) => [58, 72].map((y) => el(x, y, 6))), el(38, 86, 6), el(58, 86, 6), fl(P.violet)]),
      g([line([42, 22], [42, 35]), line([78, 22], [78, 35]), st(P.navyDeep, LW)]),
      g([rc(60, 38, 74, 18, 4), fl(P.coral), st(P.navyDeep, 3.5)]),
      g([rc(60, 64, 74, 70, 9), fl(P.white), st(P.navyDeep, LW)]),
    ],
  },
]);

/* 15. Valiză — merge lin pe roți care se învârt 360° + etichetă coral */
export const iconSuitcase = icon("suitcase", [
  {
    nm: "Floor",
    mask: [[10, 96], [110, 96], [110, 114], [10, 114]],
    shapes: [
      g(
        [...[0, 1, 2, 3, 4, 5].map((i) => rc(i * 28, 106, 14, 3.5, 1.5)), fl(P.emerald)],
        { p: kp([[0, [0, 0]], [T, [-56, 0]]], "linear") },
      ),
    ],
  },
  {
    nm: "WheelL",
    p: [42, 98],
    r: k1([[0, 0], [T, 360]], "linear"),
    shapes: [
      g([line([-4, 0], [4, 0]), line([0, -4], [0, 4]), st(P.goldBright, 2.2)]),
      g([el(0, 0, 13), fl(P.panMetal), st(P.navyDeep, 2.5)]),
    ],
  },
  {
    nm: "WheelR",
    p: [78, 98],
    r: k1([[0, 0], [T, 360]], "linear"),
    shapes: [
      g([line([-4, 0], [4, 0]), line([0, -4], [0, 4]), st(P.goldBright, 2.2)]),
      g([el(0, 0, 13), fl(P.panMetal), st(P.navyDeep, 2.5)]),
    ],
  },
  {
    nm: "Tag",
    parent: "Case",
    p: [74, 36],
    r: k1(cycle(T, 120, 0, [[0, -20], [60, 20], [120, -20]])),
    shapes: [
      g([rc(0, 13, 13, 17, 3), fl(P.coral), st(P.navyDeep, 2.5)]),
      g([line([0, 0], [0, 6]), st(P.navyDeep, 2.5)]),
    ],
  },
  {
    nm: "Case",
    a: [60, 92],
    p: kp(cycle(T, 120, 0, [[0, [60, 92] as V2], [60, [60, 86] as V2], [120, [60, 92] as V2]])),
    r: k1(cycle(T, 120, 0, [[0, -4], [60, 4], [120, -4]])),
    shapes: [
      g([line([46, 38], [46, 90]), line([74, 38], [74, 90]), st(P.goldBright, 4.5)]),
      g([rc(60, 64, 60, 56, 10), fl(P.skyBlue), st(P.navyDeep, LW)]),
      g([path([[48, 36], [48, 24], [72, 24], [72, 36]]), st(P.navyDeep, LW)]),
    ],
  },
]);
