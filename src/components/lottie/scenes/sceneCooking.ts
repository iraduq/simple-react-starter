/**
 * Scena 2: Se gătește (În preparare)
 * Tigaia bucătarului se mișcă dinamic și aruncă oul ochi în aer,
 * oul se întoarce la 360 de grade cu rotație completă și aterizează în tigaie,
 * în timp ce flăcările vii joacă pe aragaz și aburul cald se înalță.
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
const T2 = 120; // 2 secunde la 60fps per ciclu complet

const eggWhite: V2[] = [
  [-32, 0], [-26, -11], [-10, -15], [12, -14], [28, -8],
  [33, 3], [22, 12], [0, 14], [-22, 12]
];

export const sceneCooking = lottieDoc("hotel_radu_cooking", W, H, T2, [
  // Picături de ulei și sfârâit care sar din tigaie
  ...[
    [160, -14, 0],
    [214, 16, 12],
    [174, -8, 24],
    [228, 12, 36],
  ].map(
    ([x, dx, ph], i): LayerDef => ({
      nm: `Drop${i + 1}`,
      p: kp(cycle(T2, 30, ph, [
        [0, [x, 154] as V2, "out"],
        [14, [x + dx, 122] as V2, "in"],
        [28, [x + dx * 1.8, 154] as V2],
      ])),
      o: k1(cycle(T2, 30, ph, [[0, 0], [2, 100], [24, 100], [28, 0]])),
      shapes: [g([el(0, 0, 5), fl(P.yolkGlow)])],
    }),
  ),
  // Abur cald și aromat care se ridică în spirale
  ...[170, 196, 222].map(
    (x, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp(cycle(T2, 60, i * 20, [
        [0, [x, 126] as V2],
        [59, [x + (i % 2 ? 8 : -8), 54] as V2],
      ]), "linear"),
      o: k1(cycle(T2, 60, i * 20, [[0, 0], [15, 75], [59, 0]])),
      shapes: [g([path([[0, 12], [-6, 2], [5, -10], [-3, -22]], false, 0.45), st(P.white, 3.5, 80)])],
    }),
  ),
  // Oul ochi: se desprinde, zboară sus, face o rotație completă de 360° și aterizează înapoi
  {
    nm: "Egg",
    p: kp([
      [0, [190, 156]],
      [36, [190, 156]],
      [42, [190, 162], "out"],      // Anticipare la aruncare
      [64, [194, 52], "in"],        // Apogeul saltului în aer
      [86, [192, 156]],             // Aterizare înapoi în tigaie
      [90, [192, 160]],             // Squash la impact
      [96, [190, 156]],
      [T2, [190, 156]],
    ]),
    s: ks2([
      [0, [100, 100]],
      [42, [95, 110]],              // Alungire pe verticală la decolare
      [64, [105, 95]],              // Plutire la apogeu
      [86, [118, 82]],              // Squash elastic la prindere
      [94, [98, 104]],
      [102, [100, 100]],
      [T2, [100, 100]],
    ]),
    r: k1([
      [0, 0],
      [42, 0, "out"],
      [64, 180, "linear"],          // Rotație 180° în zbor
      [86, 360, "out"],             // Rotație completă 360° la aterizare
      [96, 360],
      [T2, 360],
    ]),
    shapes: [
      // Luciu pe gălbenuș
      g([el(-3, -7, 7, 4), fl(P.white)]),
      // Gălbenuș apetisant auriu-portocaliu
      g([el(4, -3, 24, 16), fl(P.yolk), st(P.yolkGlow, 1.5)]),
      // Albușul prăjit cu margine fin aurie
      g([path(eggWhite, true, 0.45), fl(P.white), st(P.goldPale, 2.5)]),
    ],
  },
  // Umbra oului pe fundul tigăii
  {
    nm: "EggShadow",
    p: [192, 162],
    s: ks2([
      [0, [100, 100]],
      [42, [100, 100]],
      [64, [45, 70]],               // Umbra se micșorează când oul e sus
      [86, [115, 100]],             // Umbra crește la impact
      [96, [100, 100]],
      [T2, [100, 100]],
    ]),
    o: k1([[0, 50], [42, 50], [64, 18], [86, 60], [96, 50], [T2, 50]]),
    shapes: [g([el(0, 0, 68, 10), fl(P.navyDeep)])],
  },
  // Tigaia: se mișcă, se lasă în jos și apoi aruncă cu forță oul în sus
  {
    nm: "Pan",
    p: kp([
      [0, [196, 166]],
      [28, [196, 166]],
      [36, [196, 175], "out"],      // Coborâre de impuls
      [44, [196, 142]],             // Aruncare energică în sus!
      [56, [196, 166]],
      [84, [196, 166]],
      [88, [196, 172]],             // Amortizare la prinderea oului
      [96, [196, 166]],
      [T2, [196, 166]],
    ]),
    r: k1([
      [0, 0],
      [28, 0],
      [36, 6],                      // Înclinare pregătitoare
      [44, -18],                    // Mișcare energică din încheietură!
      [56, 0],
      [84, 0],
      [88, 5],                      // Amortizare prindere
      [96, 0],
      [T2, 0],
    ]),
    shapes: [
      // Mâner din lemn cald cu capăt auriu
      g([el(136, -20, 14), fl(P.gold)]),
      g([line([64, -6], [136, -20]), st(P.panHandle, 11)]),
      // Corp tigaie din fontă metalică
      g([el(0, -6, 134, 18), st(P.panRim, 2.5)]),
      g([el(0, -6, 134, 18), fl(P.panMetal)]),
      g([path([[-66, -6], [66, -6], [58, 14], [-58, 14]], true), fl(P.navyDeep), st(P.panMetal, 2)]),
    ],
  },
  // Flăcări vii de aragaz (galben vibrant + portocaliu/roșu)
  ...[0, 6].map(
    (ph, j): LayerDef => ({
      nm: `Flames${j + 1}`,
      p: [196, 194],
      s: ks2(cycle(T2, 12, ph, [
        [0, [100, 100] as V2],
        [6, [90, 135] as V2],
      ])),
      shapes: [
        g([
          ...(j === 0 ? [-44, 0, 44] : [-22, 22]).map((x) =>
            path([[x - 5, 0], [x - 2, -7], [x, -14], [x + 2, -7], [x + 5, 0]], true, [0, 0.3, 0.3, 0.3, 0]),
          ),
          fl(P.flameYellow),
        ]),
        g([
          ...(j === 0 ? [-44, 0, 44] : [-22, 22]).map((x) =>
            path([[x - 10, 0], [x - 6, -11], [x, -24], [x + 6, -11], [x + 10, 0]], true, [0, 0.3, 0.3, 0.3, 0]),
          ),
          fl(P.flameOrange),
        ]),
      ],
    }),
  ),
  // Plită și fundal bucătărie modernă
  {
    nm: "Stove",
    shapes: [
      g([el(80, 206, 12), el(320, 206, 12), fl(P.goldLight)]),
      g([el(196, 196, 126, 10), st(P.gold, 2.5, 70)]),
      g([rc(200, 206, 310, 22, 9), fl(P.navyDeep), st(P.gold, 1.5)]),
    ],
  },
  {
    nm: "Background",
    shapes: [
      g([line([318, 0], [318, 44]), line([346, 0], [346, 56]), st(P.gold, 2, 45)]),
      g([el(318, 52, 22, 13), rc(346, 62, 13, 20, 3), fl(P.gold, 45)]),
      g([rc(W / 2, H / 2, W, H), fl(P.navy)]),
    ],
  },
]);
