/**
 * Scena 4: Comanda a ajuns (Livrată)
 * Fundal pastel roz-lavandă luminos, ușa Suite 101 turcoaz-smarald,
 * căruciorul rulează lin cu roți cu spițe, iar capacul mov-ametist se ridică peste preparat.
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
  ks,
  line,
  lottieDoc,
  path,
  rc,
  st,
  star,
} from "../lottieBuilder";

const W = 400;
const H = 240;
const T5 = 120;

function spokedWheel(r: number) {
  return [
    g([line([-r * 0.7, 0], [r * 0.7, 0]), line([0, -r * 0.7], [0, r * 0.7]), st(P.goldBright, 3)]),
    g([el(0, 0, r * 2), fl(P.panMetal), st(P.coral, 3)]),
  ];
}

export const sceneArrived = lottieDoc("hotel_radu_order_arrived", W, H, T5, [
  // Sigiliu verde smarald cu bifă, în respirație calmă
  {
    nm: "Seal",
    p: [340, 54],
    s: ks(cycle(T5, 120, 0, [[0, 94], [60, 114], [120, 94]])),
    r: k1(cycle(T5, 120, 0, [[0, -6], [60, 6], [120, -6]])),
    shapes: [
      g([path([[-9, 0], [-2, 7], [11, -8]]), st(P.white, 4)]),
      g([el(0, 0, 36), fl(P.emerald), st(P.white, 2.5)]),
      g([star(0, 0, 25, 21, 14), fl(P.goldBright)]),
    ],
  },
  // Abur aromat care se ridică lin din preparat
  ...[-14, 2, 18].map(
    (dx, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      parent: "Cart",
      p: kp(cycle(T5, 120, i * 40, [
        [0, [8 + dx, -14] as V2, "linear"],
        [120, [12 + dx, -72] as V2, "hold"],
      ])),
      o: k1(cycle(T5, 120, i * 40, [[0, 15], [55, 90], [120, 15]])),
      shapes: [g([path([[0, 10], [-6, 0], [5, -10], [-3, -20]], false, 0.45), st(P.flameOrange, 3.8)])],
    }),
  ),
  // Capacul cloche mov-ametist: 1 ridicare amplă și calmă pe ciclul de 120 cadre
  {
    nm: "ClocheLid",
    parent: "Cart",
    p: kp(cycle(T5, 120, 0, [
      [0, [8, -6] as V2],
      [45, [28, -56] as V2],
      [75, [28, -56] as V2],
      [120, [8, -6] as V2],
    ])),
    r: k1(cycle(T5, 120, 0, [
      [0, 0],
      [45, 22],
      [75, 22],
      [120, 0],
    ])),
    shapes: [
      g([el(0, -38, 13), fl(P.goldBright), st(P.navyDeep, 2.5)]),
      g([path([[-22, -12], [-16, -24]], false), st(P.white, 3.5, 90)]),
      g([
        path([[-36, -2], [-31, -24], [0, -36], [31, -24], [36, -2]], true, [0, 0.33, 0.33, 0.33, 0]),
        fl(P.violet),
        st(P.navyDeep, 2.8),
      ]),
    ],
  },
  // Platoul gastronomic colorat
  {
    nm: "Plate",
    parent: "Cart",
    p: [8, -6],
    shapes: [
      g([el(14, -6, 20, 12), fl(P.flameOrange)]),
      g([el(-10, -7, 24, 13), fl(P.coral)]),
      g([path([[-24, -3], [-14, -14], [-2, -14], [6, -3]], true, [0, 0.4, 0.4, 0]), fl(P.emerald)]),
      g([el(0, 0, 80, 10), fl(P.white), st(P.gold, 2.5)]),
    ],
  },
  // Roțile căruciorului cu spițe (1 rotație lină pe 120 cadre)
  {
    nm: "CartWheelL",
    parent: "Cart",
    p: [-46, 44],
    r: k1([[0, 0], [T5, 360]], "linear"),
    shapes: spokedWheel(11),
  },
  {
    nm: "CartWheelR",
    parent: "Cart",
    p: [46, 44],
    r: k1([[0, 0], [T5, 360]], "linear"),
    shapes: spokedWheel(11),
  },
  // Căruciorul de room service în mișcare lină înainte-înapoi
  {
    nm: "Cart",
    p: kp(cycle(T5, 120, 0, [
      [0, [118, 149] as V2],
      [60, [170, 147] as V2],
      [120, [118, 149] as V2],
    ])),
    shapes: [
      g([path([[-58, -2], [-70, -16], [-78, -16]]), st(P.coral, 5)]),
      g([line([-20, 4], [-22, 28]), line([20, 4], [22, 28]), st(P.panHandle, 3)]),
      g([rc(0, -2, 120, 8, 3), fl(P.white), st(P.coral, 2.5)]),
      g([rc(0, 30, 106, 6, 2), fl(P.goldBright)]),
      g([line([-46, 2], [-46, 42]), line([46, 2], [46, 42]), st(P.panHandle, 4.5)]),
    ],
  },
  // Ușa camerei (Suite 101) în turcoaz-smarald vesel
  {
    nm: "HotelDoor",
    shapes: [
      g([rc(300, 120, 82, 180, 5), fl(P.skyBlue), st(P.navyDeep, 3)]),
      g([rc(300, 80, 56, 60, 3), fl(P.emeraldSoft)]),
      g([rc(300, 160, 56, 70, 3), fl(P.emeraldSoft)]),
      g([rc(300, 45, 36, 15, 3), fl(P.goldBright), st(P.navyDeep, 2)]),
      g([el(268, 126, 7), rc(273, 126, 15, 5, 2), fl(P.goldBright)]),
    ],
  },
  // Fundal luminos roz-lavandă cu parchet cald (fără bleumarin!)
  {
    nm: "Background",
    shapes: [
      g([line([0, 196], [W, 196]), st(P.panHandle, 3, 60)]),
      g([rc(W / 2, 218, W, 44), fl(P.sand)]),
      g([el(190, 115, 320), fl(P.bgRoseAccent)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgRose)]),
    ],
  },
]);
