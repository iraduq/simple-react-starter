/**
 * Scena 2: Se gătește (În preparare)
 * Bucătărie gourmet detaliată (fără semicerc pe fundal):
 * faianță fină, hotă profesională, suport cu ustensile de bucătar, raft cu borcane de condimente,
 * plită cu grătar din fontă și butoane, tigaie cu nituri, legume sotate și ou întors la 360°.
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
  // 1. Roșii cherry și frunze de busuioc care sar lin din tigaie
  ...[
    [152, -16, 0, P.coral, 11],
    [220, 18, 30, P.emerald, 9],
    [172, -10, 60, P.goldBright, 8],
    [234, 14, 90, P.coral, 10],
  ].map(
    ([x, dx, ph, col, sz], i): LayerDef => ({
      nm: `Garnish${i + 1}`,
      p: kp(cycle(T2, 120, ph as number, [
        [0, [x as number, 148] as V2],
        [60, [(x as number) + (dx as number), 98] as V2],
        [120, [x as number, 148] as V2],
      ])),
      r: k1([[0, 0], [T2, i % 2 ? 180 : -180]], "linear"),
      shapes: [
        g([el(-2, -2, 3), fl(P.white, 80)]),
        g([el(0, 0, sz as number, (sz as number) * 0.85), fl(col as typeof P.coral), st(P.navyDeep, 2)]),
      ],
    }),
  ),
  // 2. Abur cald aromat
  ...[164, 194, 224].map(
    (x, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp(cycle(T2, 120, i * 40, [
        [0, [x, 118] as V2, "linear"],
        [120, [x + (i % 2 ? 10 : -10), 46] as V2, "hold"],
      ])),
      o: k1(cycle(T2, 120, i * 40, [[0, 15], [50, 80], [120, 15]])),
      shapes: [g([path([[0, 12], [-7, 2], [6, -10], [-4, -22]], false, 0.45), st(P.flameOrange, 3.5, 65)])],
    }),
  ),
  // 3. Oul ochi: salt amplu cu rotație completă de 360°
  {
    nm: "Egg",
    p: kp(cycle(T2, 120, 0, [
      [0, [190, 152] as V2],
      [20, [190, 160] as V2, "out"],
      [60, [194, 52] as V2, "in"],
      [100, [190, 152] as V2],
      [110, [190, 156] as V2],
      [120, [190, 152] as V2],
    ])),
    s: ks2(cycle(T2, 120, 0, [
      [0, [100, 100] as V2],
      [20, [93, 112] as V2],
      [60, [106, 95] as V2],
      [100, [118, 84] as V2],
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
      g([path(eggWhite, true, 0.45), fl(P.white), st(P.navyDeep, 2.8)]),
    ],
  },
  // 4. Tigaia profesională a bucătarului (ordine corectă față -> spate!)
  {
    nm: "Pan",
    p: kp(cycle(T2, 120, 0, [
      [0, [192, 162] as V2],
      [16, [192, 172] as V2, "out"],
      [34, [192, 138] as V2],
      [65, [192, 162] as V2],
      [100, [192, 169] as V2],
      [120, [192, 162] as V2],
    ])),
    r: k1(cycle(T2, 120, 0, [
      [0, 0],
      [16, 8],
      [34, -19],
      [65, 0],
      [100, 6],
      [120, 0],
    ])),
    shapes: [
      // Față: nituri aurii, reflexie pe corpul tigăii și inel de agățare
      g([el(46, 3, 5), el(56, 3, 5), fl(P.goldBright), st(P.navyDeep, 1.5)]),
      g([line([-42, 5], [18, 5]), st(P.white, 3, 60)]),
      // Corpul tigăii cu bază din cupru și perete grafit
      g([rc(0, 13, 114, 5, 2), fl(P.flameOrange), st(P.navyDeep, 2)]),
      g([path([[-68, -5], [68, -5], [58, 13], [-58, 13]], true), fl(P.panMetal), st(P.navyDeep, 2.8)]),
      g([el(0, -5, 136, 16), fl(P.navyDeep), st(P.panRim, 2.5)]),
      // Mâner ergonomic din lemn cu ferulă metalică (în spatele marginii tigăii)
      g([el(138, -21, 14), fl(P.coral), st(P.navyDeep, 2.5)]),
      g([line([64, -5], [138, -21]), st(P.panHandle, 12)]),
      g([line([64, -5], [138, -21]), st(P.navyDeep, 16)]),
    ],
  },
  // 5. Flăcări pe arzătorul plitei
  ...[0, 30].map(
    (ph, j): LayerDef => ({
      nm: `Flames${j + 1}`,
      p: [192, 190],
      s: ks2(cycle(T2, 60, ph, [
        [0, [100, 94] as V2],
        [30, [90, 132] as V2],
        [60, [100, 94] as V2],
      ])),
      shapes: [
        g([
          ...(j === 0 ? [-44, 0, 44] : [-22, 22]).map((x) =>
            path([[x - 5, 0], [x - 2, -7], [x, -15], [x + 2, -7], [x + 5, 0]], true, [0, 0.3, 0.3, 0.3, 0]),
          ),
          fl(P.flameYellow),
        ]),
        g([
          ...(j === 0 ? [-44, 0, 44] : [-22, 22]).map((x) =>
            path([[x - 10, 0], [x - 5, -11], [x, -24], [x + 5, -11], [x + 10, 0]], true, [0, 0.3, 0.3, 0.3, 0]),
          ),
          fl(j === 0 ? P.flameOrange : P.coral),
        ]),
      ],
    }),
  ),
  // 6. Decor bucătărie complet: plită cu butoane, hotă sus, ustensile agățate și raft cu condimente (fără semicerc!)
  {
    nm: "KitchenEnvironment",
    shapes: [
      // Panoul frontal al plitei cu butoane rotative și afișaj digital
      g([rc(192, 212, 46, 14, 4), fl(P.navyDeep), st(P.emeraldSoft, 2)]),
      g([line([178, 212], [206, 212]), st(P.emeraldSoft, 2.5)]),
      g([
        el(90, 212, 14),
        el(120, 212, 14),
        el(264, 212, 14),
        el(294, 212, 14),
        fl(P.goldBright),
        st(P.navyDeep, 2.5),
      ]),
      g([rc(192, 190, 136, 7, 3), fl(P.panMetal), st(P.navyDeep, 2.2)]),
      g([rc(W / 2, 216, W, 48), fl(P.emerald), st(P.navyDeep, 2.8)]),
      // Raft cu 3 borcane colorate de condimente în dreapta
      g([rc(320, 82, 16, 22, 4), fl(P.coral), st(P.navyDeep, 2.2)]),
      g([rc(344, 80, 16, 26, 4), fl(P.goldBright), st(P.navyDeep, 2.2)]),
      g([rc(368, 83, 16, 20, 4), fl(P.violet), st(P.navyDeep, 2.2)]),
      g([rc(344, 96, 84, 7, 3), fl(P.panHandle), st(P.navyDeep, 2.2)]),
      // Suport cu polonic și spatulă agățate în stânga
      g([el(46, 98, 16, 10), fl(P.goldBright), st(P.navyDeep, 2.2)]),
      g([rc(76, 96, 14, 18, 3), fl(P.skyBlue), st(P.navyDeep, 2.2)]),
      g([line([46, 56], [46, 92]), line([76, 56], [76, 88]), st(P.navyDeep, 2.8)]),
      g([line([28, 56], [96, 56]), st(P.panHandle, 5)]),
      // Hotă profesională sus pe mijloc
      g([path([[126, 28], [146, 0], [238, 0], [258, 28]], true), fl(P.white), st(P.navyDeep, 2.5)]),
      g([rc(192, 31, 142, 8, 3), fl(P.goldBright), st(P.navyDeep, 2.2)]),
      // Perete de bucătărie cu linii discrete de faianță
      g([line([0, 120], [W, 120]), line([0, 156], [W, 156]), st(P.bgMintAccent, 2.5)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgMint)]),
    ],
  },
]);
