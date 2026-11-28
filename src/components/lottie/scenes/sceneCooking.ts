/**
 * Scena 2: Se gătește (În preparare)
 * Fundal luminos verde-mentă și crem solar, tigaia aruncă lin oul în aer,
 * oul face o rotație fluidă de 360° și aterizează în tigaie, cu flăcări calde.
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
  // Picături aromate și ierburi verzi care plutesc lin din tigaie
  ...[
    [156, -18, 0, P.yolk],
    [216, 20, 30, P.coral],
    [172, -12, 60, P.emerald],
    [232, 15, 90, P.violet],
  ].map(
    ([x, dx, ph, col], i): LayerDef => ({
      nm: `Drop${i + 1}`,
      p: kp(cycle(T2, 120, ph as number, [
        [0, [x as number, 150] as V2],
        [60, [(x as number) + (dx as number), 104] as V2],
        [120, [x as number, 150] as V2],
      ])),
      o: k1(cycle(T2, 120, ph as number, [[0, 35], [60, 100], [120, 35]])),
      shapes: [g([el(0, 0, 8), fl(col as typeof P.yolk)])],
    }),
  ),
  // Abur cald în mișcare lentă
  ...[166, 196, 226].map(
    (x, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp(cycle(T2, 120, i * 40, [
        [0, [x, 120] as V2, "linear"],
        [120, [x + (i % 2 ? 10 : -10), 42] as V2, "hold"],
      ])),
      o: k1(cycle(T2, 120, i * 40, [[0, 15], [50, 85], [120, 15]])),
      shapes: [g([path([[0, 12], [-7, 2], [6, -10], [-4, -22]], false, 0.45), st(P.flameOrange, 3.8, 70)])],
    }),
  ),
  // Oul ochi: 1 salt lin și complet cu rotație 360° pe durata celor 120 de cadre
  {
    nm: "Egg",
    p: kp(cycle(T2, 120, 0, [
      [0, [192, 158] as V2],
      [20, [192, 165] as V2, "out"],
      [60, [196, 48] as V2, "in"],
      [100, [192, 158] as V2],
      [110, [192, 162] as V2],
      [120, [192, 158] as V2],
    ])),
    s: ks2(cycle(T2, 120, 0, [
      [0, [100, 100] as V2],
      [20, [93, 112] as V2],
      [60, [106, 95] as V2],
      [100, [120, 82] as V2],
      [120, [100, 100] as V2],
    ])),
    r: k1([
      [0, 0],
      [20, 0, "out"],
      [60, 180, "linear"],
      [100, 360, "out"],
      [120, 360],
    ]),
    shapes: [
      g([el(-4, -7, 8, 5), fl(P.white)]),
      g([el(4, -3, 26, 18), fl(P.yolk), st(P.yolkGlow, 2.5)]),
      g([path(eggWhite, true, 0.45), fl(P.white), st(P.panHandle, 3)]),
    ],
  },
  // Tigaia: mișcare amplă, calmă și fluidă sincronizată cu oul
  {
    nm: "Pan",
    p: kp(cycle(T2, 120, 0, [
      [0, [196, 166] as V2],
      [16, [196, 176] as V2, "out"],
      [34, [196, 140] as V2],
      [65, [196, 166] as V2],
      [100, [196, 173] as V2],
      [120, [196, 166] as V2],
    ])),
    r: k1(cycle(T2, 120, 0, [
      [0, 0],
      [16, 8],
      [34, -20],
      [65, 0],
      [100, 6],
      [120, 0],
    ])),
    shapes: [
      g([el(138, -22, 15), fl(P.coral), st(P.navyDeep, 2.5)]),
      g([line([64, -6], [138, -22]), st(P.panHandle, 12)]),
      g([el(0, -6, 138, 19), fl(P.panMetal), st(P.skyBlue, 2.5)]),
      g([path([[-68, -6], [68, -6], [58, 15], [-58, 15]], true), fl(P.violet), st(P.navyDeep, 2.5)]),
    ],
  },
  // Flăcări calde și calme (fără pâlpâit obositor)
  ...[0, 30].map(
    (ph, j): LayerDef => ({
      nm: `Flames${j + 1}`,
      p: [196, 195],
      s: ks2(cycle(T2, 60, ph, [
        [0, [100, 94] as V2],
        [30, [90, 134] as V2],
        [60, [100, 94] as V2],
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
          fl(j === 0 ? P.flameOrange : P.coral),
        ]),
      ],
    }),
  ),
  // Plită veselă și fundal pastel mentă-crem (fără bleumarin!)
  {
    nm: "StoveAndBg",
    shapes: [
      g([el(80, 206, 13), el(320, 206, 13), fl(P.goldBright), st(P.navyDeep, 2)]),
      g([el(196, 196, 130, 10), st(P.flameOrange, 3)]),
      g([rc(200, 206, 310, 22, 9), fl(P.emerald), st(P.navyDeep, 2.5)]),
      g([el(200, 118, 320), fl(P.bgMintAccent)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgMint)]),
    ],
  },
]);
