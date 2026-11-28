/**
 * Scena 3: Comanda e pe drum (Pe drum)
 * Fundal însorit de zi (galben-cald cu dealuri verzi de smarald, fără bleumarin!),
 * curierul cu cască galbenă și geacă turcoaz conduce scuterul roșu-coral în loop continuu.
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
} from "../lottieBuilder";

const W = 400;
const H = 240;
const T3 = 120;

function wheel(r: number) {
  const s = r * 0.62;
  return [
    g([el(0, 0, r * 0.45), fl(P.goldBright)]),
    g([
      line([-s, 0], [s, 0]),
      line([-s / 2, -s * 0.87], [s / 2, s * 0.87]),
      line([-s / 2, s * 0.87], [s / 2, -s * 0.87]),
      st(P.white, 2.5),
    ]),
    g([el(0, 0, r * 1.35), st(P.goldBright, 2.5)]),
    g([el(0, 0, r * 2), st(P.panMetal, 5.5)]),
  ];
}

// Rotație lină (2 ture complete pe întregul ciclu de 120 cadre)
const spin = (total: number, turns: number) => k1([[0, 0], [total, 360 * turns]], "linear");

export const sceneCourier = lottieDoc("hotel_radu_courier", W, H, T3, [
  // Roata față și roata spate cu rotație calmă și continuă
  { nm: "WheelFront", parent: "Scooter", p: [56, 38], r: spin(T3, 2), shapes: wheel(18) },
  { nm: "WheelRear", parent: "Scooter", p: [-48, 38], r: spin(T3, 2), shapes: wheel(18) },
  // Curierul și scuterul roșu-coral cu balans lin
  {
    nm: "Scooter",
    p: kp(cycle(T3, 60, 0, [
      [0, [175, 148] as V2],
      [30, [175, 143] as V2],
      [60, [175, 148] as V2],
    ])),
    r: k1(cycle(T3, 120, 0, [
      [0, 0],
      [60, -1.5],
      [120, 0],
    ])),
    shapes: [
      // Cască galben-solar
      g([path([[0, -66], [4, -76], [16, -82], [28, -76], [30, -66]], true, [0, 0.33, 0.33, 0.33, 0]), fl(P.goldBright), st(P.navyDeep, 2.5)]),
      g([line([8, -78], [24, -78]), st(P.coral, 3)]),
      g([el(16, -64, 20, 16), fl(P.skin)]),
      g([path([[14, -66], [26, -66], [24, -58], [12, -58]], true), fl(P.skyBlue)]),
      // Geacă turcoaz-vie pentru curier
      g([line([-4, -6], [6, -44]), st(P.skyBlue, 18)]),
      g([line([2, -44], [22, -32]), st(P.emerald, 8)]),
      g([el(23, -31, 8), fl(P.skin)]),
      // Cutie termică violet-mov cu stele aurii
      g([rc(-42, -18, 48, 46, 8), fl(P.violet), st(P.goldBright, 3)]),
      g([star(-50, -34, 3), star(-42, -35, 3.5), star(-34, -34, 3), fl(P.goldBright)]),
      g([rc(-42, -12, 28, 16, 4), fl(P.white)]),
      // Ghidon și furcă
      g([line([24, -34], [44, -36]), st(P.goldBright, 5)]),
      g([line([40, 28], [34, -34]), st(P.panHandle, 7)]),
      // Carenaj roșu-coral scuter
      g([
        path([[-68, 34], [-66, 16], [-46, 8], [-10, 8], [6, 28], [38, 28], [40, 38], [-68, 38]], true, [0, 0.3, 0.3, 0, 0.3, 0, 0, 0]),
        fl(P.scooterRed),
        st(P.navyDeep, 2.5),
      ]),
      g([el(44, -22, 11, 13), fl(P.goldBright), st(P.navyDeep, 2)]),
    ],
  },
  // Marcajele șoselei care defilează lin în loop fără sacadare
  {
    nm: "RoadStripes",
    p: kp(cycle(T3, 60, 0, [
      [0, [0, 0] as V2, "linear"],
      [60, [-80, 0] as V2, "hold"],
    ])),
    shapes: [
      g([
        ...Array.from({ length: 9 }, (_, i) => rc(i * 80 - 40, 218, 42, 5, 2.5)),
        fl(P.goldBright),
      ]),
    ],
  },
  // Șosea gri-ardezie deschisă cu bordură verde
  {
    nm: "RoadSurface",
    shapes: [
      g([line([0, 194], [W, 194]), st(P.emerald, 5)]),
      g([rc(W / 2, 218, W, 46), fl(P.panMetal)]),
    ],
  },
  // Copaci verzi-smarald și portocalii care trec lin prin spatele curierului
  ...[0, 1].map((idx): LayerDef => ({
    nm: `Tree${idx + 1}`,
    p: kp(cycle(T3, 120, idx * 60, [
      [0, [440, 0] as V2, "linear"],
      [120, [-40, 0] as V2, "hold"],
    ])),
    shapes: [
      g([el(0, 134, 46, 52), fl(idx === 0 ? P.emerald : P.flameOrange), st(P.navyDeep, 2.5)]),
      g([el(10, 126, 20, 22), fl(idx === 0 ? P.emeraldSoft : P.goldBright)]),
      g([line([0, 156], [0, 194]), st(P.panHandle, 7)]),
    ],
  })),
  // Dealuri verzi, nori pufoși și cer galben-solar luminos (fără bleumarin!)
  {
    nm: "SunnyHillsAndSky",
    shapes: [
      g([el(110, 205, 240, 70), el(310, 200, 260, 80), fl(P.emeraldSoft)]),
      g([el(90, 56, 70, 26), el(120, 52, 50, 30), el(260, 46, 80, 26), fl(P.white)]),
      g([el(340, 56, 54), fl(P.flameOrange, 85)]),
      g([el(340, 56, 78), fl(P.bgSunnyAccent)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgSunny)]),
    ],
  },
]);
