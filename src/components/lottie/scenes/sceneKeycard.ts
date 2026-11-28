/**
 * Scena 6: Cardul deschide ușa (Smart Lock / Check-in)
 * Fundal luminos lavandă-pastel, ușă caldă din lemn de stejar auriu,
 * card VIP violet-magenta care se apropie lin de cititor și aprinde undele verzi-smarald.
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
  // Unde radio contactless (RFID) verzi-smarald și magenta în loop lin
  ...[0, 1, 2].map((i): LayerDef => ({
    nm: `RfidPulse${i + 1}`,
    p: [248, 126],
    s: ks(cycle(T6, 120, i * 40, [[0, 45, "linear"], [120, 185, "hold"]])),
    o: k1(cycle(T6, 120, i * 40, [[0, 90, "linear"], [120, 0, "hold"]])),
    shapes: [g([el(0, 0, 72), st(i % 2 ? P.emerald : P.magenta, 3.2)])],
  })),
  // Cardul VIP violet-magenta ținut în mână: 1 apropiere lină și completă pe ciclul de 120 cadre
  {
    nm: "KeyCard",
    p: kp(cycle(T6, 120, 0, [
      [0, [92, 146] as V2],
      [50, [218, 126] as V2],
      [70, [218, 126] as V2],
      [120, [92, 146] as V2],
    ])),
    r: k1(cycle(T6, 120, 0, [
      [0, -14],
      [50, 3],
      [70, 3],
      [120, -14],
    ])),
    shapes: [
      g([el(-42, 12, 26, 18), fl(P.skin), st(P.panHandle, 2.2)]),
      g([star(-18, -14, 4), star(0, -15, 5), star(18, -14, 4), fl(P.goldBright)]),
      g([line([-30, 2], [30, 2]), st(P.white, 2)]),
      g([rc(-22, 14, 15, 12, 2.5), fl(P.goldBright), st(P.flameOrange, 1.5)]),
      g([rc(0, 0, 84, 54, 8), fl(P.violet), st(P.magenta, 3)]),
    ],
  },
  // Clanța aurie-coral care coboară lin când cardul atinge yala
  {
    nm: "DoorHandle",
    p: [265, 168],
    r: k1(cycle(T6, 120, 0, [
      [0, 0],
      [42, 0],
      [60, 32],
      [84, 32],
      [110, 0],
      [120, 0],
    ])),
    shapes: [
      g([rc(24, 0, 50, 13, 5), fl(P.coral), st(P.navyDeep, 2.5)]),
      g([el(0, 0, 24), fl(P.goldBright), st(P.navyDeep, 2.5)]),
    ],
  },
  // Led indicator stare yală (verde smarald strălucitor)
  {
    nm: "StatusLed",
    p: [248, 86],
    s: ks(cycle(T6, 120, 0, [[0, 85], [55, 145], [75, 145], [120, 85]])),
    shapes: [
      g([el(0, 0, 12), fl(P.emerald), st(P.white, 2.5)]),
    ],
  },
  // Corpul yalei inteligente (Smart Lock)
  {
    nm: "SmartLockBody",
    p: [248, 130],
    shapes: [
      ...[-11, 0, 11].flatMap((dy) =>
        [-11, 0, 11].map((dx) =>
          g([el(dx, dy - 18, 5.5), fl(P.skyBlue)]),
        ),
      ),
      g([rc(0, 0, 52, 154, 11), fl(P.panMetal), st(P.navyDeep, 3)]),
    ],
  },
  // Ușa din lemn cald auriu-stejar și fundal lavandă luminos (fără bleumarin!)
  {
    nm: "DoorAndHall",
    shapes: [
      g([rc(260, 120, 170, 220, 4), fl(P.gold), st(P.panHandle, 3)]),
      g([rc(260, 60, 130, 80, 3), fl(P.goldLight)]),
      g([rc(260, 160, 130, 80, 3), fl(P.goldLight)]),
      g([line([175, 0], [175, H]), st(P.panHandle, 3.5)]),
      g([el(140, 120, 280), fl(P.bgLavenderAccent)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgLavender)]),
    ],
  },
]);
