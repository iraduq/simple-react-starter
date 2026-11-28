/**
 * Scena 2: Se gătește (În preparare)
 * Tigaia bucătarului se mișcă continuu încă din primul cadru, aruncă oul sus,
 * oul se rotește 360° în aer și aterizează elastic în tigaie, cu flăcări vii și abur.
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
  ks2,
  line,
  lottieDoc,
  path,
  rc,
  st,
} from "../lottieBuilder";

const W = 400;
const H = 240;
const T2 = 120;

const eggWhite: V2[] = [
  [-34, 0], [-27, -12], [-10, -16], [12, -15], [30, -9],
  [35, 3], [23, 13], [0, 15], [-23, 13],
];

export const sceneCooking = lottieDoc("hotel_radu_cooking", W, H, T2, [
  // Picături de ulei și scântei culinare care sar continuu din tigaie
  ...[
    [156, -18, 0, P.yolkGlow],
    [216, 20, 10, P.flameOrange],
    [172, -12, 20, P.emerald],
    [232, 15, 30, P.coral],
  ].map(
    ([x, dx, ph, col], i): LayerDef => ({
      nm: `Drop${i + 1}`,
      p: kp(cycle(T2, 30, ph as number, [
        [0, [x as number, 152] as V2, "out"],
        [14, [(x as number) + (dx as number), 108] as V2, "in"],
        [29, [(x as number) + (dx as number) * 1.6, 152] as V2],
      ])),
      o: k1(cycle(T2, 30, ph as number, [[0, 30], [8, 100], [29, 25]])),
      shapes: [g([el(0, 0, 7), fl(col as typeof P.yolkGlow)])],
    }),
  ),
  // Abur cald care se ridică în spirale
  ...[166, 196, 226].map(
    (x, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp(cycle(T2, 40, i * 13, [
        [0, [x, 122] as V2],
        [39, [x + (i % 2 ? 10 : -10), 42] as V2],
      ]), "linear"),
      o: k1(cycle(T2, 40, i * 13, [[0, 25], [16, 85], [39, 20]])),
      shapes: [g([path([[0, 12], [-7, 2], [6, -10], [-4, -22]], false, 0.45), st(P.white, 4, 85)])],
    }),
  ),
  // Oul ochi: două salturi complete cu rotație 360° pe durata ciclului, pornind direct de la cadrul 0!
  {
    nm: "Egg",
    p: kp(cycle(T2, 60, 0, [
      [0, [192, 158] as V2, "out"],
      [8, [192, 165] as V2, "out"],
      [28, [196, 46] as V2, "in"],
      [48, [192, 158] as V2],
      [53, [192, 163] as V2],
    ])),
    s: ks2(cycle(T2, 60, 0, [
      [0, [100, 100] as V2],
      [8, [92, 114] as V2],
      [28, [108, 94] as V2],
      [48, [124, 78] as V2],
      [56, [100, 100] as V2],
    ])),
    r: k1(cycle(T2, 60, 0, [
      [0, 0],
      [8, 0, "out"],
      [28, 180, "linear"],
      [48, 360, "out"],
      [59, 360],
    ])),
    shapes: [
      g([el(-4, -7, 8, 5), fl(P.white)]),
      g([el(4, -3, 26, 18), fl(P.flameOrange), st(P.yolkGlow, 2.5)]),
      g([path(eggWhite, true, 0.45), fl(P.white), st(P.goldBright, 3)]),
    ],
  },
  // Tigaia: se înclină și aruncă oul în aer continuu (2 aruncări pe ciclu)
  {
    nm: "Pan",
    p: kp(cycle(T2, 60, 0, [
      [0, [196, 166] as V2],
      [6, [196, 177] as V2, "out"],
      [14, [196, 138] as V2],
      [28, [196, 166] as V2],
      [48, [196, 174] as V2],
      [58, [196, 166] as V2],
    ])),
    r: k1(cycle(T2, 60, 0, [
      [0, 0],
      [6, 9],
      [14, -22],
      [28, 0],
      [48, 7],
      [58, 0],
    ])),
    shapes: [
      g([el(138, -22, 15), fl(P.coral), st(P.goldBright, 2)]),
      g([line([64, -6], [138, -22]), st(P.panHandle, 12)]),
      g([el(0, -6, 138, 19), fl(P.panMetal), st(P.skyBlue, 2.5)]),
      g([path([[-68, -6], [68, -6], [58, 15], [-58, 15]], true), fl(P.navyDeep), st(P.goldBright, 2.2)]),
    ],
  },
  // Flăcări vii de aragaz (roșu, portocaliu și galben strălucitor)
  ...[0, 6].map(
    (ph, j): LayerDef => ({
      nm: `Flames${j + 1}`,
      p: [196, 195],
      s: ks2(cycle(T2, 12, ph, [
        [0, [100, 95] as V2],
        [6, [88, 142] as V2],
      ])),
      shapes: [
        g([
          ...(j === 0 ? [-46, 0, 46] : [-23, 23]).map((x) =>
            path([[x - 6, 0], [x - 2, -8], [x, -16], [x + 2, -8], [x + 6, 0]], true, [0, 0.3, 0.3, 0.3, 0]),
          ),
          fl(P.flameYellow),
        ]),
        g([
          ...(j === 0 ? [-46, 0, 46] : [-23, 23]).map((x) =>
            path([[x - 11, 0], [x - 6, -12], [x, -26], [x + 6, -12], [x + 11, 0]], true, [0, 0.3, 0.3, 0.3, 0]),
          ),
          fl(j === 0 ? P.flameOrange : P.scooterRed),
        ]),
      ],
    }),
  ),
  {
    nm: "StoveAndBg",
    shapes: [
      g([el(80, 206, 13), el(320, 206, 13), fl(P.coral)]),
      g([el(196, 196, 130, 10), st(P.goldBright, 3)]),
      g([rc(200, 206, 310, 22, 9), fl(P.navyDeep), st(P.goldBright, 2)]),
      g([rc(W / 2, H / 2, W, H), fl(P.navy)]),
    ],
  },
]);
