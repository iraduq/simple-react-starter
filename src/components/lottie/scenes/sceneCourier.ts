/**
 * Scena 3: Comanda e pe drum (Pe drum)
 * Bulevard însorit de coastă cu clădiri de hotel boutique, ferestre, palmieri,
 * nori pufoși, soare cu raze rotative și curier detaliat pe scuter Vespa coral.
 */
import {
  P,
  type LayerDef,
  type V2,
  arc,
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
    g([el(0, 0, r * 0.45), fl(P.goldBright), st(P.navyDeep, 2)]),
    g([
      line([-s, 0], [s, 0]),
      line([-s / 2, -s * 0.87], [s / 2, s * 0.87]),
      line([-s / 2, s * 0.87], [s / 2, -s * 0.87]),
      st(P.navyDeep, 2.2),
    ]),
    g([el(0, 0, r * 1.35), fl(P.white), st(P.goldBright, 2.5)]),
    g([el(0, 0, r * 2), fl(P.panMetal), st(P.navyDeep, 3)]),
  ];
}

const spin = (total: number, turns: number) => k1([[0, 0], [total, 360 * turns]], "linear");

export const sceneCourier = lottieDoc("hotel_radu_courier", W, H, T3, [
  // 1. Roata față și roata spate cu spițe care se învârt lin
  { nm: "WheelFront", parent: "Scooter", p: [56, 38], r: spin(T3, 2), shapes: wheel(18) },
  { nm: "WheelRear", parent: "Scooter", p: [-48, 38], r: spin(T3, 2), shapes: wheel(18) },
  // 2. Scuterul Vespa și curierul (ordine corectă față -> spate!)
  {
    nm: "Scooter",
    p: kp(cycle(T3, 60, 0, [
      [0, [182, 146] as V2],
      [30, [182, 141] as V2],
      [60, [182, 146] as V2],
    ])),
    r: k1(cycle(T3, 120, 0, [
      [0, 0],
      [60, -1.5],
      [120, 0],
    ])),
    shapes: [
      // Față: mâna pe ghidon, brațul în geacă turcoaz și eșarfa fluturând
      g([el(25, -31, 9), fl(P.skin), st(P.navyDeep, 2)]),
      g([line([4, -44], [24, -31]), st(P.emerald, 9)]),
      g([path([[-8, -50], [-26, -54], [-34, -48]], false, 0.35), st(P.coral, 5)]),
      // Casca galbenă cu vizieră și capul curierului
      g([path([[14, -66], [28, -66], [26, -58], [12, -58]], true), fl(P.skyBlue), st(P.navyDeep, 2)]),
      g([line([4, -66], [29, -66]), st(P.coral, 3.5)]),
      g([path([[0, -66], [4, -78], [16, -84], [28, -78], [30, -66]], true, [0, 0.33, 0.33, 0.33, 0]), fl(P.goldBright), st(P.navyDeep, 2.6)]),
      g([el(16, -62, 20, 17), fl(P.skin), st(P.navyDeep, 2.2)]),
      // Trunchiul curierului, șaua din piele și piciorul pe podea
      g([rc(12, 25, 16, 7, 3), fl(P.navyDeep)]),
      g([line([-2, -6], [10, 22]), st(P.navy, 10)]),
      g([rc(-8, 4, 34, 11, 5), fl(P.panHandle), st(P.navyDeep, 2.4)]),
      g([line([-4, -6], [6, -46]), st(P.skyBlue, 18)]),
      // Cutia termică VIP pe portbagaj (etichetă cu stele în față, cutie violet în spate)
      g([star(-50, -22, 3.5), star(-42, -23, 4.5), star(-34, -22, 3.5), fl(P.flameOrange)]),
      g([rc(-42, -18, 32, 20, 4), fl(P.white), st(P.navyDeep, 2)]),
      g([rc(-42, -39, 52, 8, 3), fl(P.coral), st(P.navyDeep, 2.4)]),
      g([rc(-42, -18, 48, 44, 8), fl(P.violet), st(P.navyDeep, 2.8)]),
      // Carenaj scuter Vespa roșu-coral, far cromat și aripă față
      g([el(45, -24, 11, 14), fl(P.goldBright), st(P.navyDeep, 2.4)]),
      g([line([24, -34], [43, -36]), st(P.navyDeep, 5)]),
      g([line([-56, 22], [-30, 22]), st(P.white, 3)]),
      g([
        path([[-68, 34], [-66, 14], [-44, 6], [-10, 6], [6, 28], [34, 28], [40, -26], [46, -24], [42, 38], [-68, 38]], true, [0, 0.3, 0.3, 0, 0.2, 0, 0, 0, 0, 0]),
        fl(P.scooterRed),
        st(P.navyDeep, 2.8),
      ]),
      g([arc(56, 36, 22, 195, 340), st(P.scooterRed, 7)]),
    ],
  },
  // 3. Marcajele șoselei și bordura colorată în loop lin
  {
    nm: "RoadStripes",
    p: kp(cycle(T3, 60, 0, [
      [0, [0, 0] as V2, "linear"],
      [60, [-80, 0] as V2, "hold"],
    ])),
    shapes: [
      g([
        ...Array.from({ length: 9 }, (_, i) => rc(i * 80 - 40, 216, 42, 5, 2.5)),
        fl(P.goldBright),
      ]),
    ],
  },
  {
    nm: "RoadSurface",
    shapes: [
      g([line([0, 190], [W, 190]), st(P.navyDeep, 3)]),
      g([rc(W / 2, 194, W, 7), fl(P.emerald)]),
      g([rc(W / 2, 218, W, 44), fl(P.panMetal)]),
    ],
  },
  // 4. Copaci și felinare stradale care defilează lin în planul secund
  ...[0, 1].map((idx): LayerDef => ({
    nm: `Tree${idx + 1}`,
    p: kp(cycle(T3, 120, idx * 60, [
      [0, [440, 0] as V2, "linear"],
      [120, [-40, 0] as V2, "hold"],
    ])),
    shapes: [
      g([el(8, 124, 18, 20), fl(idx === 0 ? P.emeraldSoft : P.goldBright)]),
      g([el(0, 132, 44, 50), fl(idx === 0 ? P.emerald : P.flameOrange), st(P.navyDeep, 2.5)]),
      g([line([0, 154], [0, 190]), st(P.panHandle, 7)]),
    ],
  })),
  // 5. Soare cu raze rotative pe cer
  {
    nm: "SunRays",
    p: [342, 50],
    r: spin(T3, 1),
    shapes: [
      g([
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return line([Math.cos(a) * 26, Math.sin(a) * 26], [Math.cos(a) * 37, Math.sin(a) * 37]);
        }),
        st(P.flameOrange, 3.5),
      ]),
    ],
  },
  // 6. Clădiri de oraș și hoteluri cu ferestre, dealuri verzi și cer luminos
  {
    nm: "CityAndHills",
    shapes: [
      // Dealuri verzi la baza clădirilor
      g([el(110, 196, 240, 44), el(310, 194, 250, 48), fl(P.emeraldSoft), st(P.emerald, 2)]),
      // Ferestre și acoperișuri clădiri (desenate ÎNAINTEA corpurilor clădirilor!)
      g([
        rc(58, 110, 10, 12, 2), rc(76, 110, 10, 12, 2),
        rc(58, 130, 10, 12, 2), rc(76, 130, 10, 12, 2),
        rc(252, 104, 12, 12, 2), rc(272, 104, 12, 12, 2),
        rc(252, 124, 12, 12, 2), rc(272, 124, 12, 12, 2),
        fl(P.goldPale),
      ]),
      g([rc(67, 88, 56, 8, 3), fl(P.coral), st(P.navyDeep, 2)]),
      g([rc(67, 136, 48, 90, 3), fl(P.violetSoft), st(P.navyDeep, 2.2)]),
      g([rc(262, 82, 62, 8, 3), fl(P.flameOrange), st(P.navyDeep, 2)]),
      g([rc(262, 132, 54, 94, 3), fl(P.bgAquaAccent), st(P.navyDeep, 2.2)]),
      // Nori albi și soare strălucitor
      g([el(110, 46, 56, 22), el(134, 42, 40, 26), el(210, 38, 64, 22), fl(P.white)]),
      g([el(342, 50, 40), fl(P.goldBright), st(P.flameOrange, 2.5)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgSunny)]),
    ],
  },
]);
