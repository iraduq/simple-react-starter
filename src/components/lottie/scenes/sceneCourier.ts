/**
 * Scena 3: Comanda e pe drum (Pe drum)
 * Un curier dedicat Hotel Radu pe scuter traversează noaptea în viteză,
 * roțile se învârt continuu, marcajele drumului și stâlpii de iluminat defilează,
 * farul luminează șoseaua, iar cutia termică transportă comanda proaspătă.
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
  line,
  lottieDoc,
  path,
  rc,
  st,
  star,
  trim,
  twinkle,
} from "../lottieBuilder";

const W = 400;
const H = 240;
const T3 = 120; // 2 secunde la 60fps per ciclu infinit

function wheel(r: number) {
  const s = r * 0.58;
  return [
    g([el(0, 0, r * 0.45), fl(P.goldBright)]),
    g([
      line([-s, 0], [s, 0]),
      line([-s / 2, -s * 0.87], [s / 2, s * 0.87]),
      line([-s / 2, s * 0.87], [s / 2, -s * 0.87]),
      st(P.cream, 2),
    ]),
    g([el(0, 0, r * 1.3), st(P.goldLight, 2.5)]),
    g([el(0, 0, r * 2), st(P.navyDeep, 5.5)]),
  ];
}

const spin = (total: number, turns: number) => k1([[0, 0], [total, 360 * turns]], "linear");

export const sceneCourier = lottieDoc("hotel_radu_courier", W, H, T3, [
  // Liniile de viteză și abur din spatele scuterului
  {
    nm: "SpeedLines",
    parent: "Scooter",
    shapes: [
      [-20, 0, -110, -75],
      [-5, 15, -125, -80],
      [15, 30, -105, -70],
    ].map(([y, ph, x1, x2]) =>
      g([
        line([x1, y], [x2, y]),
        trim(
          k1(cycle(T3, 24, ph, [[0, 0], [12, 0], [23, 100]])),
          k1(cycle(T3, 24, ph, [[0, 0], [12, 100], [23, 100]])),
        ),
        st(P.cream, 2.5, 60),
      ]),
    ),
  },
  // Roata față care se rotește continuu
  { nm: "WheelFront", parent: "Scooter", p: [56, 38], r: spin(T3, 8), shapes: wheel(18) },
  // Roata spate care se rotește continuu
  { nm: "WheelRear", parent: "Scooter", p: [-48, 38], r: spin(T3, 8), shapes: wheel(18) },
  // Corpul curierului și al scuterului (vibrație naturală de mers pe drum)
  {
    nm: "Scooter",
    p: kp(cycle(T3, 20, 0, [
      [0, [175, 148] as V2],
      [10, [175, 145] as V2],
    ])),
    r: k1(cycle(T3, 30, 0, [
      [0, 0],
      [15, -1.2],
    ])),
    shapes: [
      // Cască curier Hotel Radu
      g([path([[0, -66], [4, -76], [16, -82], [28, -76], [30, -66]], true, [0, 0.33, 0.33, 0.33, 0]), fl(P.navyDeep)]),
      g([line([8, -78], [24, -78]), st(P.gold, 3)]),
      // Față / vizieră cască
      g([el(16, -64, 20, 16), fl(P.face)]),
      g([path([[14, -66], [26, -66], [24, -58], [12, -58]], true), fl(P.navy)]),
      // Corp curier cu geacă Hotel Radu
      g([line([-4, -6], [6, -44]), st(P.navy, 18)]),
      g([line([2, -44], [22, -32]), st(P.navy2, 8)]),
      g([el(23, -31, 8), fl(P.face)]), // Mână pe ghidon
      // Cutie livrare alimente pe portbagaj
      g([rc(-42, -18, 48, 46, 8), fl(P.cream), st(P.gold, 3)]),
      g([star(-50, -34, 2.5), star(-42, -35, 3), star(-34, -34, 2.5), fl(P.gold)]),
      g([rc(-42, -12, 28, 16, 4), fl(P.navyDeep)]),
      g([line([-52, -12], [-32, -12]), st(P.gold, 2)]),
      // Ghidon și furcă scuter
      g([line([24, -34], [44, -36]), st(P.goldLight, 5)]),
      g([line([40, 28], [34, -34]), st(P.gold, 7)]),
      // Carenaj roșu / auriu scuter
      g([rc(22, 25, 16, 8, 3), fl(P.scooterRed)]),
      g([
        path([[-68, 34], [-66, 16], [-46, 8], [-10, 8], [6, 28], [38, 28], [40, 38], [-68, 38]], true, [0, 0.3, 0.3, 0, 0.3, 0, 0, 0]),
        fl(P.scooterRed),
        st(P.gold, 2),
      ]),
      // Far strălucitor
      g([el(44, -22, 11, 13), fl(P.goldPale)]),
    ],
  },
  // Fascicul de lumină far (proiecție pe drum)
  {
    nm: "HeadlightBeam",
    parent: "Scooter",
    o: k1(cycle(T3, 16, 0, [[0, 90], [8, 100], [16, 90]])),
    shapes: [
      g([path([[48, -22], [165, -42], [165, 14]], true), fl(P.flameYellow, 25)]),
      g([path([[48, -22], [210, -68], [210, 40]], true), fl(P.flameYellow, 12)]),
    ],
  },
  // Marcajele benzilor de drum: defilează continuu de la dreapta la stânga
  {
    nm: "RoadStripes",
    p: kp(cycle(T3, 20, 0, [
      [0, [0, 0] as V2],
      [19, [-80, 0] as V2],
    ]), "linear"),
    shapes: [
      g([
        ...Array.from({ length: 9 }, (_, i) => rc(i * 80 - 40, 222, 44, 4, 2)),
        fl(P.goldBright, 70),
      ]),
    ],
  },
  // Șoseaua asfaltată
  {
    nm: "RoadSurface",
    shapes: [
      g([line([0, 196], [W, 196]), st(P.navy3, 3)]),
      g([rc(W / 2, 219, W, 46), fl(P.navyDeep)]),
    ],
  },
  // Stâlpi de iluminat stradal care trec continuu în fundal (efect de deplasare)
  ...[0, 1].map((idx): LayerDef => ({
    nm: `StreetLamp${idx + 1}`,
    p: kp(cycle(T3, 60, idx * 30, [
      [0, [420, 0] as V2],
      [59, [-40, 0] as V2],
    ]), "linear"),
    shapes: [
      g([el(0, 96, 24), fl(P.flameYellow, 50)]),
      g([rc(0, 94, 16, 6, 2), fl(P.goldLight)]),
      g([path([[-18, 196], [-18, 92], [0, 92]]), st(P.navy3, 3.5)]),
      g([path([[-10, 99], [10, 99], [35, 196], [-35, 196]], true), fl(P.flameYellow, 14)]),
    ],
  })),
  // Clădiri urbane și lună în noapte
  {
    nm: "CitySkyline",
    shapes: [
      g([
        rc(80, 135, 60, 120, 3),
        rc(180, 145, 75, 100, 3),
        rc(285, 130, 65, 130, 3),
        rc(370, 150, 50, 90, 3),
        fl(P.navy3, 80),
      ]),
      g([el(340, 46, 38), fl(P.goldPale)]),
      g([el(350, 40, 36), fl(P.navy)]),
    ],
  },
  twinkle("Star1", [45, 30], 4, T3, 60, 0, P.cream),
  twinkle("Star2", [160, 24], 3, T3, 60, 20, P.cream),
  twinkle("Star3", [240, 38], 4, T3, 60, 40, P.goldPale),
  {
    nm: "SkyBackground",
    shapes: [g([rc(W / 2, H / 2, W, H), fl(P.navy)])],
  },
]);
