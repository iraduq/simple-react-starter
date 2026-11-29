/**
 * Scena 6: Cardul deschide ușa (Smart Lock / Check-in)
 * Ușă de apartament hotelier extrem de detaliată (toc stratificat, panouri din lemn de nuc și stejar,
 * plăcuță luminoasă SUITE 101 pe perete, plantă decorativă), yală Smart Lock cu ecran OLED,
 * tastatură iluminată, clanță ergonomică și mână cu manșetă care apropie cardul VIP.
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
const T6 = 120;

export const sceneKeycard = lottieDoc("hotel_radu_keycard", W, H, T6, [
  // 1. Unde radio contactless (RFID) verzi-smarald și magenta
  ...[0, 1, 2].map((i): LayerDef => ({
    nm: `RfidPulse${i + 1}`,
    p: [252, 128],
    s: ks(cycle(T6, 120, i * 40, [[0, 45, "linear"], [120, 175, "hold"]])),
    o: k1(cycle(T6, 120, i * 40, [[0, 90, "linear"], [120, 0, "hold"]])),
    shapes: [g([el(0, 0, 68), st(i % 2 ? P.emerald : P.magenta, 3.2)])],
  })),
  // 2. Mâna oaspetelui cu manșetă și cardul VIP detaliat (ordine față -> spate!)
  {
    nm: "KeyCard",
    p: kp(cycle(T6, 120, 0, [
      [0, [96, 146] as V2],
      [50, [216, 128] as V2],
      [70, [216, 128] as V2],
      [120, [96, 146] as V2],
    ])),
    r: k1(cycle(T6, 120, 0, [
      [0, -12],
      [50, 3],
      [70, 3],
      [120, -12],
    ])),
    shapes: [
      // Față: degetul mare peste colțul cardului + manșeta cămășii
      g([el(-34, 14, 24, 14), fl(P.skin), st(P.navyDeep, 2.4)]),
      g([rc(-58, 20, 22, 26, 5), fl(P.skyBlue), st(P.navyDeep, 2.5)]),
      // Detalii pe card: 3 stele aurii, cip electronic EMV, linii text și bandă magenta
      g([star(-14, -15, 4.5), star(0, -16, 5.5), star(14, -15, 4.5), fl(P.goldBright)]),
      g([line([-6, 6], [28, 6]), line([-6, 14], [18, 14]), st(P.white, 2.5)]),
      g([rc(-22, 11, 16, 13, 3), fl(P.goldBright), st(P.navyDeep, 2)]),
      g([rc(0, -2, 86, 7), fl(P.magenta)]),
      // Corpul cardului VIP violet-ametist
      g([rc(0, 0, 88, 56, 9), fl(P.violet), st(P.navyDeep, 3)]),
      // Palma în spatele cardului
      g([el(-42, 16, 28, 22), fl(P.skin), st(P.navyDeep, 2.4)]),
    ],
  },
  // 3. Clanța ergonomică din alamă aurie și coral (coboară când cardul deblochează yala)
  {
    nm: "DoorHandle",
    p: [252, 168],
    r: k1(cycle(T6, 120, 0, [
      [0, 0],
      [42, 0],
      [60, 30],
      [84, 30],
      [110, 0],
      [120, 0],
    ])),
    shapes: [
      g([line([10, -2], [38, -2]), st(P.white, 2.5, 80)]),
      g([rc(24, 0, 52, 14, 7), fl(P.coral), st(P.navyDeep, 2.6)]),
      g([el(0, 0, 24), fl(P.goldBright), st(P.navyDeep, 2.6)]),
    ],
  },
  // 4. Ledul OLED de status al yalei (pulsează verde-smarald la apropiere)
  {
    nm: "StatusLed",
    p: [252, 78],
    s: ks(cycle(T6, 120, 0, [[0, 88], [55, 136], [75, 136], [120, 88]])),
    shapes: [
      g([path([[-4, 0], [-1, 3], [5, -3]]), st(P.white, 2.5)]),
      g([el(0, 0, 15), fl(P.emerald), st(P.white, 2.2)]),
    ],
  },
  // 5. Corpul yalei inteligente Smart Lock (ordine față -> spate!)
  {
    nm: "SmartLockBody",
    p: [252, 128],
    shapes: [
      // Zonă cititor NFC și tastatură numerică iluminată
      g([arc(0, 8, 8, -60, 60), arc(0, 8, 13, -60, 60), st(P.goldBright, 2.2)]),
      ...[-24, -14, -4].flatMap((dy) =>
        [-12, 0, 12].map((dx) =>
          g([el(dx, dy, 5.5), fl(P.skyBlue)]),
        ),
      ),
      // Ecran superior OLED
      g([rc(0, -50, 40, 24, 6), fl(P.navyDeep), st(P.emeraldSoft, 1.8)]),
      // Placă interioară grafit și ramă exterioară aurie a yalei
      g([rc(0, 0, 54, 156, 13), fl(P.panMetal), st(P.navyDeep, 2.8)]),
      g([rc(0, 0, 64, 166, 16), fl(P.goldBright), st(P.navyDeep, 2.8)]),
    ],
  },
  // 6. Ușa arhitecturală detaliată cu panouri în relief + peretele cu plăcuța SUITE 101 (față -> spate!)
  {
    nm: "DoorAndHall",
    shapes: [
      // DETALIILE DE PE UȘĂ (PRIMELE = DESENATE ÎN FAȚA FOII DE UȘĂ!):
      // Casete arhitecturale din lemn cu ramă dublă (stânga și dreapta yalei)
      g([rc(332, 68, 72, 74, 4), fl(P.goldLight), st(P.panHandle, 2.5)]),
      g([rc(332, 68, 86, 88, 5), fl(P.sand), st(P.navyDeep, 2.5)]),
      g([rc(332, 174, 72, 74, 4), fl(P.goldLight), st(P.panHandle, 2.5)]),
      g([rc(332, 174, 86, 88, 5), fl(P.sand), st(P.navyDeep, 2.5)]),
      // Foaia masivă a ușii și tocul stratificat din lemn de nuc
      g([rc(296, 120, 208, 240), fl(P.gold), st(P.navyDeep, 3)]),
      g([rc(184, 120, 16, 240), fl(P.panHandle), st(P.navyDeep, 2.8)]),
      // Plăcuța iluminată "SUITE 101" de pe peretele din stânga
      g([star(66, 50, 4.5), star(82, 50, 5.5), star(98, 50, 4.5), fl(P.goldBright)]),
      g([line([58, 66], [106, 66]), st(P.emeraldSoft, 3.5)]),
      g([rc(82, 58, 82, 38, 8), fl(P.panMetal), st(P.navyDeep, 2.8)]),
      g([rc(82, 58, 92, 48, 11), fl(P.goldBright), st(P.navyDeep, 2.5)]),
      // Plantă decorativă în ghiveci jos-stânga
      g([rc(56, 218, 34, 32, 5), fl(P.coral), st(P.navyDeep, 2.5)]),
      g([
        path([[56, 204], [34, 176], [44, 164], [56, 188]], true, 0.3),
        path([[56, 204], [78, 176], [68, 164], [56, 188]], true, 0.3),
        path([[56, 204], [56, 158], [66, 168]], true, 0.3),
        fl(P.emerald),
        st(P.navyDeep, 2.2),
      ]),
      // Lambriu și tapet pe peretele din stânga (fără semicerc!)
      g([line([0, 142], [176, 142]), st(P.violetSoft, 4)]),
      g([rc(88, 188, 124, 62, 6), st(P.violetSoft, 3)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgLavender)]),
    ],
  },
]);
