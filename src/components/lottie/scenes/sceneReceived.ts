/**
 * Scena 1: Comanda a fost primită (Primită)
 * Recepție detaliată de hotel boutique (fără semicerc pe fundal):
 * blat de marmură și nuc cu panouri, lampă suspendată, tablou înrămat,
 * clopoțel de recepție auriu detaliat, terminal POS cu bon fiscal și sigiliu smarald.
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
  ks2,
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
const T1 = 120;

export const sceneReceived = lottieDoc("hotel_radu_order_received", W, H, T1, [
  // 1. Sigiliu de confirmare cu 14 colțuri și bifă albă (deasupra bonului)
  {
    nm: "Seal",
    p: [346, 156],
    s: ks(cycle(T1, 120, 0, [[0, 94], [60, 112], [120, 94]])),
    r: k1(cycle(T1, 120, 0, [[0, -6], [60, 6], [120, -6]])),
    shapes: [
      g([path([[-9, 0], [-2, 7], [11, -8]]), st(P.white, 4)]),
      g([el(0, 0, 32), st(P.white, 2)]),
      g([el(0, 0, 38), fl(P.emerald)]),
      g([star(0, 0, 27, 22, 14), fl(P.goldBright), st(P.panHandle, 1.5)]),
    ],
  },
  twinkle("Tw1", [76, 86], 8, T1, 120, 0, P.flameOrange),
  twinkle("Tw2", [214, 48], 7, T1, 120, 40, P.coral),
  twinkle("Tw3", [372, 74], 7, T1, 120, 80, P.emerald),
  // 2. Bonul detaliat al comenzii care iese din terminalul POS
  {
    nm: "Note",
    p: kp(cycle(T1, 120, 0, [[0, [292, 110] as V2], [60, [292, 98] as V2], [120, [292, 110] as V2]])),
    r: k1(cycle(T1, 120, 0, [[0, -2.5], [60, 2.5], [120, -2.5]])),
    shapes: [
      // Antet bon cu 3 stele și badge comandă
      g([star(-14, -45, 4.5), star(0, -47, 6), star(14, -45, 4.5), fl(P.flameOrange)]),
      g([rc(0, -32, 62, 8, 4), fl(P.bgPeachAccent)]),
      g([line([-24, -32], [24, -32]), st(P.coral, 2.5)]),
      // Rânduri produse comandate (bulină + nume produs + preț în dreapta)
      ...[
        [-16, 14, P.violet],
        [-3, 20, P.skyBlue],
        [10, 16, P.coral],
        [23, 10, P.gold],
      ].flatMap(([y, w, col], i) => [
        g([el(-31, y as number, 5), fl(col as typeof P.violet)]),
        g([line([20, y as number], [31, y as number]), st(P.panRim, 3)]),
        g([
          line([-22, y as number], [-22 + (w as number) * 2, y as number]),
          trim(0, k1(cycle(T1, 120, i * 15, [[0, 50], [60, 100], [120, 50]]))),
          st(col as typeof P.violet, 3.8),
        ]),
      ]),
      // Linie total verde-smarald
      g([rc(0, 41, 66, 11, 4), fl(P.bgMintAccent)]),
      g([line([-26, 41], [26, 41]), st(P.emerald, 3.5)]),
      // Foaia bonului cu margine zimțată sus și umbră
      g([rc(0, 0, 98, 126, 10), fl(P.white), st(P.navyDeep, 2.8)]),
      g([rc(6, 8, 98, 126, 10), fl(P.panHandle, 16)]),
    ],
  },
  // 3. Unde sonore concentrice când clopoțelul sună
  ...[0, 1, 2].map(
    (i): LayerDef => ({
      nm: `Ring${i + 1}`,
      p: [152, 138],
      s: ks(cycle(T1, 120, i * 40, [[0, 55, "linear"], [120, 165, "hold"]])),
      o: k1(cycle(T1, 120, i * 40, [[0, 85, "linear"], [120, 0, "hold"]])),
      shapes: [
        g([
          arc(-38, -10, 26, 135, 225),
          arc(38, -10, 26, -45, 45),
          st(i % 2 ? P.coral : P.flameOrange, 3.2),
        ]),
      ],
    }),
  ),
  // 4. Butonul clopoțelului (Plunger)
  {
    nm: "Plunger",
    parent: "Bell",
    p: kp(cycle(T1, 120, 0, [[0, [0, 0] as V2], [30, [0, 10] as V2], [70, [0, 0] as V2], [120, [0, 0] as V2]])),
    shapes: [
      g([el(-4, -63, 7, 3), fl(P.white, 80)]),
      g([el(0, -61, 26, 13), fl(P.coral), st(P.navyDeep, 2.6)]),
      g([rc(0, -50, 9, 15, 2), fl(P.gold), st(P.navyDeep, 2.2)]),
    ],
  },
  // 5. Clopoțelul de recepție detaliat (reflexii, gravură, bază dublă din lemn și alamă)
  {
    nm: "Bell",
    p: [152, 176],
    a: [0, 14],
    r: k1(cycle(T1, 120, 0, [[0, 0], [30, -5], [55, 5], [85, -2], [120, 0]])),
    s: ks2(cycle(T1, 120, 0, [[0, [100, 100] as V2], [30, [108, 92] as V2], [60, [96, 104] as V2], [120, [100, 100] as V2]])),
    shapes: [
      // Luciu specular și stea gravată pe cupolă (primele = desenate deasupra!)
      g([star(0, -18, 7, 3.2, 5), fl(P.white, 85)]),
      g([path([[-32, -4], [-26, -24], [-10, -35]], false, 0.35), st(P.white, 5, 90)]),
      g([line([-45, -4], [45, -4]), st(P.flameOrange, 2.5)]),
      // Cupola aurie a clopoțelului
      g([
        path([[-50, 6], [-45, -18], [-25, -40], [0, -46], [25, -40], [45, -18], [50, 6]], true, [0, 0.3, 0.3, 0.3, 0.3, 0.3, 0]),
        fl(P.goldBright),
        st(P.navyDeep, 3),
      ]),
      // Inel coral și soclu din lemn de nuc
      g([rc(0, 8, 110, 9, 4), fl(P.coral), st(P.navyDeep, 2.5)]),
      g([rc(0, 17, 130, 12, 5), fl(P.panMetal), st(P.navyDeep, 2.8)]),
    ],
  },
  // 6. Decor recepție hotel: blat de marmură & lemn cu panouri, lampă caldă, tablou și plantă (fără semicerc!)
  {
    nm: "ReceptionEnvironment",
    shapes: [
      // Blatul de recepție (în față, jos: y = 186..240)
      g([rc(110, 216, 110, 30, 5), rc(270, 216, 110, 30, 5), fl(P.goldLight), st(P.panHandle, 2)]),
      g([rc(W / 2, 188, W, 10), fl(P.white), st(P.navyDeep, 2.5)]),
      g([rc(W / 2, 216, W, 48), fl(P.gold), st(P.navyDeep, 2.5)]),
      // Ghiveci cu plantă verde pe stânga blatului
      g([rc(36, 170, 26, 26, 5), fl(P.coral), st(P.navyDeep, 2.5)]),
      g([
        path([[36, 158], [16, 136], [24, 124], [36, 146]], true, 0.3),
        path([[36, 158], [56, 134], [48, 122], [36, 144]], true, 0.3),
        path([[36, 158], [36, 118], [44, 126]], true, 0.3),
        fl(P.emerald),
        st(P.navyDeep, 2.2),
      ]),
      // Lampă suspendată elegantă sus-stânga
      g([path([[148, 34], [122, 86], [174, 86]], true), fl(P.goldPale, 35)]),
      g([path([[126, 34], [134, 18], [162, 18], [170, 34]], true), fl(P.coral), st(P.navyDeep, 2.5)]),
      g([el(148, 35, 16, 8), fl(P.goldBright)]),
      g([line([148, 0], [148, 18]), st(P.navyDeep, 2.5)]),
      // Tablou decorativ înrămat pe perete
      g([el(62, 54, 12), fl(P.flameOrange)]),
      g([path([[38, 76], [54, 60], [70, 72], [84, 58], [94, 76]], true), fl(P.emeraldSoft)]),
      g([rc(66, 60, 62, 44, 4), fl(P.bgAqua), st(P.panHandle, 3)]),
      // Lambriu și perete cald
      g([line([0, 124], [W, 124]), st(P.bgPeachAccent, 4)]),
      g([rc(60, 154, 86, 44, 4), rc(200, 154, 86, 44, 4), rc(340, 154, 86, 44, 4), st(P.bgPeachAccent, 2.5)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgPeach)]),
    ],
  },
]);
