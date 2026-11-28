/**
 * Scena 6: Cardul deschide ușa (Smart Lock / Check-in)
 * Cardul digital contactless Hotel Radu se apropie de cititorul yalei,
 * senzorul emite unde de recunoaștere, ledul devine verde smarald,
 * iar clanța coboară și descuie ușa apartamentului.
 */
import {
  P,
  type LayerDef,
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
const T6 = 180;

export const sceneKeycard = lottieDoc("hotel_radu_keycard", W, H, T6, [
  // Unde radio contactless (RFID) emise la atingerea cardului
  ...[0, 1, 2].map((i): LayerDef => ({
    nm: `RfidPulse${i + 1}`,
    p: [248, 126],
    s: ks([[0, 40], [74 + i * 8, 40, "out"], [112 + i * 8, 180], [T6, 180]]),
    o: k1([[0, 0], [74 + i * 8, 0], [78 + i * 8, 90], [112 + i * 8, 0], [T6, 0]]),
    shapes: [g([el(0, 0, 70), st(P.goldBright, 2.5)])],
  })),
  // Cardul de acces contactless Hotel Radu (plutește, atinge yala și se retrage)
  {
    nm: "KeyCard",
    p: kp([
      [0, [90, 140]],
      [48, [90, 140], "out"],
      [76, [225, 128]],             // Atinge cititorul
      [118, [225, 128]],
      [146, [90, 140]],
      [T6, [90, 140]],
    ]),
    r: k1([
      [0, -14],
      [48, -14, "out"],
      [76, 4],                      // Se aliniază cu cititorul
      [118, 4],
      [146, -14],
      [T6, -14],
    ]),
    shapes: [
      g([star(-20, -14, 3.5), star(0, -15, 4.5), star(20, -14, 3.5), fl(P.goldBright)]),
      g([line([-30, 2], [30, 2]), st(P.goldLight, 1.5)]),
      // Cip & bandă magnetică
      g([rc(-24, 14, 14, 11, 2), fl(P.goldLight), st(P.gold, 1)]),
      g([rc(0, 0, 78, 52, 6), fl(P.navyDeep), st(P.gold, 2)]),
    ],
  },
  // Clanța aurie care coboară și descuie ușa
  {
    nm: "DoorHandle",
    p: [265, 168],
    r: k1([
      [0, 0],
      [84, 0, "out"],
      [98, 32],                     // Clanța coboară când se confirmă deblocarea!
      [136, 32],
      [150, 0],                     // Revine la orizontală
      [T6, 0],
    ]),
    shapes: [
      g([rc(24, 0, 48, 12, 4), fl(P.gold), st(P.goldLight, 1.5)]),
      g([el(0, 0, 22), fl(P.goldBright)]),
    ],
  },
  // Led indicator stare yală (albastru -> verde smarald activ la deschidere)
  {
    nm: "StatusLed",
    p: [248, 88],
    shapes: [
      g([el(0, 0, 8), fl(P.emerald)], {
        o: k1([[0, 0], [78, 0], [80, 100], [140, 100], [142, 0], [T6, 0]]),
      }),
      g([el(0, 0, 8), fl(P.skyBlue)], {
        o: k1([[0, 100], [78, 100], [80, 0], [140, 0], [142, 100], [T6, 100]]),
      }),
    ],
  },
  // Corpul yalei inteligente (Smart Lock)
  {
    nm: "SmartLockBody",
    p: [248, 130],
    shapes: [
      // Taste numerice tactile
      ...[-10, 0, 10].flatMap((dy, rIdx) =>
        [-10, 0, 10].map((dx, cIdx) =>
          g([el(dx, dy - 20, 5), fl(P.goldLight, 65)]),
        ),
      ),
      // Placă metalică luxoasă a yalei
      g([rc(0, 0, 48, 150, 10), fl(P.navyDeep), st(P.gold, 2.5)]),
    ],
  },
  // Ușa masivă a camerei
  {
    nm: "DoorPanel",
    shapes: [
      g([rc(260, 120, 170, 220, 4), fl(P.navy2), st(P.navy3, 3)]),
      g([rc(260, 60, 130, 80, 3), fl(P.navy3, 70)]),
      g([rc(260, 160, 130, 80, 3), fl(P.navy3, 70)]),
      g([line([175, 0], [175, H]), st(P.gold, 3, 70)]),
    ],
  },
  // Fundal hol hotel
  {
    nm: "HallBackground",
    shapes: [g([rc(W / 2, H / 2, W, H), fl(P.navy)])],
  },
]);
