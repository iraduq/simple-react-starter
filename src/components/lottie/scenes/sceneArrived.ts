/**
 * Scena 4: Comanda a ajuns (Livrată)
 * Hol de hotel de lux cu ușă arhitecturală detaliată (toc din lemn, panouri în relief,
 * plăcuță aurie 101, vizor, clanță mobilă), aplice de perete luminoase, covor roșu
 * și cărucior de room service cu față de masă, carafă pe raftul de jos și cloche mov-ametist.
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
    g([el(0, 0, 5), fl(P.coral)]),
    g([line([-r * 0.7, 0], [r * 0.7, 0]), line([0, -r * 0.7], [0, r * 0.7]), st(P.goldBright, 2.8)]),
    g([el(0, 0, r * 2), fl(P.panMetal), st(P.navyDeep, 2.8)]),
  ];
}

export const sceneArrived = lottieDoc("hotel_radu_order_arrived", W, H, T5, [
  // 1. Sigiliu verde smarald cu bifă
  {
    nm: "Seal",
    p: [356, 48],
    s: ks(cycle(T5, 120, 0, [[0, 94], [60, 112], [120, 94]])),
    r: k1(cycle(T5, 120, 0, [[0, -6], [60, 6], [120, -6]])),
    shapes: [
      g([path([[-8, 0], [-2, 6], [10, -7]]), st(P.white, 3.8)]),
      g([el(0, 0, 32), fl(P.emerald), st(P.white, 2.2)]),
      g([star(0, 0, 23, 19, 14), fl(P.goldBright), st(P.panHandle, 1.5)]),
    ],
  },
  // 2. Abur aromat din preparat
  ...[-14, 2, 18].map(
    (dx, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      parent: "Cart",
      p: kp(cycle(T5, 120, i * 40, [
        [0, [4 + dx, -18] as V2, "linear"],
        [120, [8 + dx, -70] as V2, "hold"],
      ])),
      o: k1(cycle(T5, 120, i * 40, [[0, 15], [55, 90], [120, 15]])),
      shapes: [g([path([[0, 10], [-6, 0], [5, -10], [-3, -20]], false, 0.45), st(P.flameOrange, 3.5)])],
    }),
  ),
  // 3. Capacul cloche mov-ametist cu inel auriu și reflexie (față -> spate!)
  {
    nm: "ClocheLid",
    parent: "Cart",
    p: kp(cycle(T5, 120, 0, [
      [0, [4, -10] as V2],
      [45, [22, -56] as V2],
      [75, [22, -56] as V2],
      [120, [4, -10] as V2],
    ])),
    r: k1(cycle(T5, 120, 0, [
      [0, 0],
      [45, 20],
      [75, 20],
      [120, 0],
    ])),
    shapes: [
      g([path([[-22, -12], [-15, -24], [-4, -30]], false, 0.35), st(P.white, 4, 90)]),
      g([rc(0, -2, 74, 6, 3), fl(P.goldBright), st(P.navyDeep, 2.2)]),
      g([el(0, -38, 13), fl(P.goldBright), st(P.navyDeep, 2.5)]),
      g([
        path([[-35, -2], [-30, -24], [0, -36], [30, -24], [35, -2]], true, [0, 0.33, 0.33, 0.33, 0]),
        fl(P.violet),
        st(P.navyDeep, 2.8),
      ]),
    ],
  },
  // 4. Roțile căruciorului cu spițe
  {
    nm: "CartWheelL",
    parent: "Cart",
    p: [-44, 44],
    r: k1([[0, 0], [T5, 360]], "linear"),
    shapes: spokedWheel(11),
  },
  {
    nm: "CartWheelR",
    parent: "Cart",
    p: [44, 44],
    r: k1([[0, 0], [T5, 360]], "linear"),
    shapes: spokedWheel(11),
  },
  // 5. Căruciorul de room service detaliat (față de masă, preparat, pahar, carafă și vază jos)
  {
    nm: "Cart",
    p: kp(cycle(T5, 120, 0, [
      [0, [118, 146] as V2],
      [60, [164, 146] as V2],
      [120, [118, 146] as V2],
    ])),
    shapes: [
      // Față de masă albă drapată cu bordură aurie (peste masa de sus)
      g([line([-52, 4], [52, 4]), st(P.goldBright, 3)]),
      g([
        path([[-58, -4], [58, -4], [54, 12], [36, 6], [18, 13], [0, 6], [-18, 13], [-36, 6], [-54, 12]], true),
        fl(P.white),
        st(P.navyDeep, 2.4),
      ]),
      // Platoul cu friptură, garnitură și pahar de vin pe blatul de sus
      g([path([[42, -24], [52, -24], [47, -14]], true), fl(P.coral), st(P.navyDeep, 2)]),
      g([line([47, -14], [47, -6]), line([43, -6], [51, -6]), st(P.navyDeep, 2)]),
      g([el(4, -6, 70, 9), fl(P.white), st(P.navyDeep, 2.2)]),
      g([el(12, -11, 18, 11), fl(P.flameOrange), st(P.navyDeep, 1.8)]),
      g([el(-8, -12, 22, 12), fl(P.coral), st(P.navyDeep, 1.8)]),
      g([el(2, -15, 16, 8), fl(P.emerald)]),
      // Raftul de jos: carafă cu băutură și vază cu floare
      g([el(18, 12, 9), fl(P.magenta), st(P.navyDeep, 1.8)]),
      g([rc(18, 22, 10, 12, 3), fl(P.skyBlue), st(P.navyDeep, 2)]),
      g([path([[-26, 28], [-22, 12], [-14, 12], [-10, 28]], true), fl(P.coral), st(P.navyDeep, 2)]),
      // Cadrul din alamă și mânerul căruciorului
      g([path([[-58, -2], [-70, -16], [-78, -16]]), st(P.coral, 5)]),
      g([rc(0, 30, 102, 7, 3), fl(P.goldBright), st(P.navyDeep, 2.4)]),
      g([line([-44, 0], [-44, 42]), line([44, 0], [44, 42]), st(P.panHandle, 5)]),
    ],
  },
  // 6. Clanța ușii care se apasă când căruciorul ajunge la ușă
  {
    nm: "DoorHandle",
    p: [262, 118],
    r: k1(cycle(T5, 120, 0, [[0, 0], [45, 0], [60, 28], [80, 28], [100, 0], [120, 0]])),
    shapes: [
      g([rc(8, 0, 18, 5, 2.5), fl(P.goldBright), st(P.navyDeep, 2)]),
      g([el(0, 0, 9), fl(P.goldBright), st(P.navyDeep, 2)]),
    ],
  },
  // 7. Ușa arhitecturală Suite 101 + holul hotelului cu aplică luminoasă și covor (ordine corectă față -> spate!)
  {
    nm: "HotelDoorAndHall",
    shapes: [
      // ELEMENTELE DE PE UȘĂ (PRIMELE = DESENATE DEASUPRA UȘII!):
      // Plăcuța aurie cu numărul camerei "101" și vizorul
      g([el(296, 82, 6), fl(P.goldBright), st(P.navyDeep, 2)]),
      g([
        line([287, 52], [287, 58]),
        rc(296, 55, 6, 6, 2),
        line([305, 52], [305, 58]),
        st(P.navyDeep, 2.4),
      ]),
      g([rc(296, 55, 40, 18, 5), fl(P.goldBright), st(P.navyDeep, 2.4)]),
      // Casetele arhitecturale în relief (sus și jos) pe foaia ușii
      g([rc(296, 78, 52, 44, 3), fl(P.emeraldSoft), st(P.navyDeep, 2.2)]),
      g([rc(296, 148, 52, 62, 3), fl(P.emeraldSoft), st(P.navyDeep, 2.2)]),
      // Foaia ușii turcoaz-smarald
      g([rc(296, 110, 78, 168, 4), fl(P.skyBlue), st(P.navyDeep, 2.8)]),
      // Tocul exterior masiv din lemn auriu și pragul ușii (în spatele foii ușii)
      g([rc(296, 192, 98, 7, 2), fl(P.panHandle), st(P.navyDeep, 2.2)]),
      g([rc(296, 108, 92, 176, 6), fl(P.gold), st(P.navyDeep, 2.8)]),
      // Aplică de perete luminoasă în stânga holului
      g([el(48, 62, 22), fl(P.goldBright), st(P.navyDeep, 2.2)]),
      g([rc(48, 78, 12, 16, 3), fl(P.panHandle), st(P.navyDeep, 2.2)]),
      g([el(48, 62, 46), fl(P.flameYellow, 45)]),
      // Covor roșu-coral cu bordură aurie pe podeaua din parchet
      g([rc(W / 2, 206, W, 14), fl(P.coral), st(P.goldBright, 2.5)]),
      g([line([0, 192], [W, 192]), st(P.navyDeep, 2.8)]),
      g([rc(W / 2, 216, W, 48), fl(P.sand)]),
      // Brâu decorativ și panouri de perete pe hol (fără semicerc!)
      g([line([0, 132], [250, 132]), st(P.bgRoseAccent, 4)]),
      g([rc(148, 72, 96, 76, 6), st(P.bgRoseAccent, 3)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgRose)]),
    ],
  },
]);
