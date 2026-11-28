/**
 * Scena 6: Cardul deschide ușa (Smart Lock / Check-in)
 * Cardul VIP turcoaz/auriu se apropie continuu de cititorul yalei inteligente,
 * senzorul emite unde RFID smarald, ledul devine verde, iar clanța coboară și descuie ușa.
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
  rc,
  st,
  star,
} from "../lottieBuilder";

const W = 400;
const H = 240;
const T6 = 120;

export const sceneKeycard = lottieDoc("hotel_radu_keycard", W, H, T6, [
  // Unde radio contactless (RFID) verzi-smarald și turcoaz
  ...[0, 1, 2].map((i): LayerDef => ({
    nm: `RfidPulse${i + 1}`,
    p: [248, 126],
    s: ks(cycle(T6, 60, i * 10, [[0, 45], [59, 185]])),
    o: k1(cycle(T6, 60, i * 10, [[0, 95], [59, 10]])),
    shapes: [g([el(0, 0, 72), st(i % 2 ? P.emerald : P.goldBright, 3.2)])],
  })),
  // Cardul de acces contactless care se apropie de cititorul yalei încă din cadrul 0
  {
    nm: "KeyCard",
    p: kp(cycle(T6, 60, 0, [
      [0, [92, 146] as V2, "out"],
      [25, [218, 126] as V2],
      [38, [218, 126] as V2, "in"],
      [59, [92, 146] as V2],
    ])),
    r: k1(cycle(T6, 60, 0, [
      [0, -16],
      [25, 3],
      [38, 3],
      [59, -16],
    ])),
    shapes: [
      // Mâna care ține cardul
      g([el(-42, 12, 26, 18), fl(P.skin), st(P.panHandle, 2)]),
      // Stele VIP și cip auriu pe cardul turcoaz/coral
      g([star(-18, -14, 4), star(0, -15, 5), star(18, -14, 4), fl(P.goldBright)]),
      g([line([-30, 2], [30, 2]), st(P.white, 2)]),
      g([rc(-22, 14, 15, 12, 2.5), fl(P.goldBright), st(P.flameOrange, 1.5)]),
      g([rc(0, 0, 84, 54, 8), fl(P.skyBlue), st(P.goldBright, 3)]),
    ],
  },
  // Clanța aurie care coboară ori de câte ori cardul se apropie de yală
  {
    nm: "DoorHandle",
    p: [265, 168],
    r: k1(cycle(T6, 60, 0, [
      [0, 0],
      [20, 0, "out"],
      [30, 34],
      [44, 34],
      [56, 0],
    ])),
    shapes: [
      g([rc(24, 0, 50, 13, 5), fl(P.goldBright), st(P.flameOrange, 2)]),
      g([el(0, 0, 24), fl(P.goldBright), st(P.navyDeep, 2)]),
    ],
  },
  // Led indicator stare yală (pulsează verde smarald strălucitor)
  {
    nm: "StatusLed",
    p: [248, 86],
    s: ks(cycle(T6, 60, 0, [[0, 85], [26, 145], [42, 145], [59, 85]])),
    shapes: [
      g([el(0, 0, 12), fl(P.emerald), st(P.emeraldSoft, 2.5)]),
    ],
  },
  // Corpul yalei inteligente (Smart Lock)
  {
    nm: "SmartLockBody",
    p: [248, 130],
    shapes: [
      ...[-11, 0, 11].flatMap((dy) =>
        [-11, 0, 11].map((dx) =>
          g([el(dx, dy - 18, 5.5), fl(P.goldBright, 85)]),
        ),
      ),
      g([rc(0, 0, 52, 154, 11), fl(P.panMetal), st(P.goldBright, 3)]),
    ],
  },
  // Ușa camerei și holul hotelului
  {
    nm: "DoorAndHall",
    shapes: [
      g([rc(260, 120, 170, 220, 4), fl(P.navy2), st(P.goldBright, 2.5)]),
      g([rc(260, 60, 130, 80, 3), fl(P.navy3, 75)]),
      g([rc(260, 160, 130, 80, 3), fl(P.navy3, 75)]),
      g([line([175, 0], [175, H]), st(P.goldBright, 3, 80)]),
      g([rc(W / 2, H / 2, W, H), fl(P.navy)]),
    ],
  },
]);
