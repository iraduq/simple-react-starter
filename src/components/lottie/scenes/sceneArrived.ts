/**
 * Scena 4: Comanda a ajuns (Livrată)
 * Căruciorul de room service ajunge la ușa camerei (Suite 101),
 * capacul argintiu se ridică și eliberează abur cald peste preparatul apetisant,
 * ușa se deschide, iar sigiliul smarald/auriu confirmă livrarea cu succes.
 */
import {
  P,
  type LayerDef,
  el,
  fl,
  g,
  goldSeal,
  k1,
  kp,
  line,
  lottieDoc,
  path,
  rc,
  st,
  star,
} from "../lottieBuilder";

const W = 400;
const H = 240;
const T5 = 180;

export const sceneArrived = lottieDoc("hotel_radu_order_arrived", W, H, T5, [
  goldSeal("Seal", [336, 56], 46, 120, 165, T5),
  // Steluțe festive la sosirea comenzii
  ...[
    [290, 38, 0],
    [370, 78, 6],
    [310, 92, 12],
    [360, 26, 18],
  ].map(
    ([x, y, d], i): LayerDef => ({
      nm: `Spark${i + 1}`,
      p: [x, y],
      s: kp([[0, [0, 0]], [122 + d, [0, 0]], [132 + d, [110, 110]], [148 + d, [0, 0]], [T5, [0, 0]]]),
      r: k1([[0, 0], [T5, 120]], "linear"),
      shapes: [g([star(0, 0, 7, 2.2, 4), fl(i % 2 ? P.yolkGlow : P.emeraldSoft)])],
    }),
  ),
  // Abur aromat care se ridică când se ridică capacul
  ...[-12, 4, 20].map(
    (dx, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp([
        [0, [156 + dx, 134]],
        [110 + i * 6, [156 + dx, 134]],
        [148 + i * 6, [160 + dx, 76]],
        [T5, [160 + dx, 76]],
      ], "linear"),
      o: k1([[0, 0], [110 + i * 6, 0], [120 + i * 6, 85], [148 + i * 6, 0], [T5, 0]]),
      shapes: [g([path([[0, 10], [-5, 0], [4, -10], [-2, -20]], false, 0.45), st(P.white, 3.5, 90)])],
    }),
  ),
  // Capacul de room service: se ridică grațios și lasă aburul să iasă
  {
    nm: "ClocheLid",
    parent: "Plate",
    p: kp([
      [0, [0, 0]],
      [104, [0, 0], "out"],
      [126, [24, -58]],
      [158, [24, -58]],
      [172, [0, 0]],
      [T5, [0, 0]],
    ]),
    r: k1([
      [0, 0],
      [104, 0, "out"],
      [126, 26],
      [158, 26],
      [172, 0],
      [T5, 0],
    ]),
    shapes: [
      g([el(0, -38, 12), fl(P.goldLight)]),
      g([path([[-22, -12], [-16, -24]], false), st(P.cream, 3.5, 80)]),
      g([
        path([[-34, -2], [-30, -24], [0, -36], [30, -24], [34, -2]], true, [0, 0.33, 0.33, 0.33, 0]),
        fl(P.gold),
        st(P.goldLight, 2),
      ]),
    ],
  },
  // Platoul gastronomic de porțelan cu mâncare caldă
  {
    nm: "Plate",
    parent: "Cart",
    p: [8, -6],
    shapes: [
      g([el(12, -5, 18, 10), fl(P.yolk)]),
      g([path([[-22, -3], [-14, -12], [-2, -12], [4, -3]], true, [0, 0.4, 0.4, 0]), fl(P.emerald)]),
      g([el(0, 0, 78, 9), fl(P.white), st(P.gold, 2)]),
    ],
  },
  // Roți cărucior cu rotație activă în mers
  {
    nm: "CartWheelL",
    parent: "Cart",
    p: [-46, 44],
    r: k1([[0, 0], [60, 480, "out"], [T5, 480]]),
    shapes: [g([el(0, 0, 16), fl(P.goldLight), st(P.navyDeep, 3)])],
  },
  {
    nm: "CartWheelR",
    parent: "Cart",
    p: [46, 44],
    r: k1([[0, 0], [60, 480, "out"], [T5, 480]]),
    shapes: [g([el(0, 0, 16), fl(P.goldLight), st(P.navyDeep, 3)])],
  },
  // Căruciorul de room service care intră în cadru și oprește la ușă
  {
    nm: "Cart",
    p: kp([
      [0, [-120, 149], "out"],
      [60, [150, 149]],
      [T5, [150, 149]],
    ]),
    shapes: [
      g([path([[-58, -2], [-70, -16], [-78, -16]]), st(P.gold, 4.5)]),
      g([line([-20, 4], [-22, 28]), line([20, 4], [22, 28]), st(P.goldPale, 2.5)]),
      g([rc(0, -2, 118, 7, 3), fl(P.white)]),
      g([rc(0, 30, 104, 5, 2), fl(P.gold)]),
      g([line([-46, 2], [-46, 42]), line([46, 2], [46, 42]), st(P.navyDeep, 4)]),
    ],
  },
  // Ușa camerei (Suite 101)
  {
    nm: "HotelDoor",
    shapes: [
      g([rc(300, 120, 80, 180, 5), fl(P.navy2), st(P.gold, 3)]),
      g([rc(300, 80, 56, 60, 3), fl(P.navy3)]),
      g([rc(300, 160, 56, 70, 3), fl(P.navy3)]),
      // Număr cameră 101
      g([rc(300, 45, 34, 14, 2), fl(P.goldLight)]),
      // Clanță aurie
      g([el(268, 126, 6), rc(272, 126, 14, 4, 2), fl(P.gold)]),
    ],
  },
  // Podea mochetă și fundal hol hotel
  {
    nm: "Background",
    shapes: [
      g([line([0, 196], [W, 196]), st(P.gold, 2, 60)]),
      g([rc(W / 2, 218, W, 44), fl(P.navyDeep)]),
      g([rc(W / 2, H / 2, W, H), fl(P.navy)]),
    ],
  },
]);
