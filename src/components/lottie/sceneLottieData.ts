/**
 * Scene animate late (400x240) în culorile Hotel Radu: bleumarin, auriu și crem.
 * Toate se repetă fără cusături.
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
  goldSeal,
  k1,
  kp,
  ks,
  ks2,
  line,
  lottieDoc,
  path,
  pathAnim,
  rc,
  st,
  star,
  trim,
  twinkle,
} from "./lottieBuilder";

const W = 400;
const H = 240;

const bg = (extra: unknown[] = []): LayerDef => ({
  nm: "Background",
  shapes: [...extra, g([rc(W / 2, H / 2, W, H), fl(P.navy)])],
});

function wheel(r: number, rim = P.goldLight) {
  const s = r * 0.58;
  return [
    g([el(0, 0, r * 0.42), fl(P.goldLight)]),
    g([
      line([-s, 0], [s, 0]),
      line([-s / 2, -s * 0.87], [s / 2, s * 0.87]),
      line([-s / 2, s * 0.87], [s / 2, -s * 0.87]),
      st(P.cream, Math.max(1.5, r / 8), 80),
    ]),
    g([el(0, 0, r * 1.3), st(rim, Math.max(1.5, r / 7))]),
    g([el(0, 0, r * 2), fl(P.navyDeep)]),
  ];
}

const spin = (total: number, turns: number) => k1([[0, 0], [total, 360 * turns]], "linear");

/** Siluetă de cloche (capac de room service), folosită ca emblemă. */
function clocheIcon(x: number, y: number, s: number, color = P.navy) {
  return g([
    path(
      [[x - 12 * s, y], [x - 10 * s, y - 8 * s], [x, y - 12 * s], [x + 10 * s, y - 8 * s], [x + 12 * s, y]],
      true,
      [0, 0.33, 0.33, 0.33, 0],
    ),
    rc(x, y + 1.5 * s, 28 * s, 3 * s, 1.5 * s),
    el(x, y - 14 * s, 4 * s),
    fl(color),
  ]);
}

/* ============================================================
 * 1. Comanda a fost primită: clopoțelul de recepție și bonul
 * ========================================================== */
const T1 = 150;
const sceneReceived = lottieDoc("hotel_radu_order_received", W, H, T1, [
  goldSeal("Seal", [334, 150], 44, 98, 128, T1),
  twinkle("Tw1", [70, 62], 7, T1, 50, 0),
  twinkle("Tw2", [228, 38], 5, T1, 50, 18, P.cream),
  twinkle("Tw3", [372, 94], 6, T1, 50, 34),
  {
    nm: "Note",
    p: kp([[0, [292, 140]], [44, [292, 140], "back"], [64, [292, 108]], [128, [292, 108]], [142, [292, 98]], [T1, [292, 98]]]),
    o: k1([[0, 0], [44, 0], [54, 100], [128, 100], [142, 0], [T1, 0]]),
    r: k1([[0, 8], [44, 8, "back"], [64, -3], [T1, -3]]),
    shapes: [
      g([star(-12, -44, 4.5), star(0, -46, 5.5), star(12, -44, 4.5), fl(P.gold)]),
      g([line([-28, -32], [-7, -32]), line([7, -32], [28, -32]), st(P.gold, 1.5)]),
      g([star(0, -32, 3.6, 2.4, 4), fl(P.gold)]),
      ...[
        [-16, 30],
        [-2, 22],
        [12, 27],
        [26, 14],
      ].map(([y, half], i) =>
        g([
          line([-30, y], [-30 + half * 2, y]),
          trim(0, k1([[0, 0], [62 + i * 7, 0], [76 + i * 7, 100], [T1, 100]])),
          st(P.navy, 3.5, 30),
        ]),
      ),
      g([line([-30, 42], [30, 42]), trim(0, k1([[0, 0], [90, 0], [102, 100], [T1, 100]])), st(P.gold, 3)]),
      g([rc(0, 0, 92, 122, 10), fl(P.cream)]),
      g([rc(5, 7, 92, 122, 10), fl(P.navyDeep, 45)]),
    ],
  },
  ...[0, 1, 2].map(
    (i): LayerDef => ({
      nm: `Ring${i + 1}`,
      p: [150, 146],
      s: ks([[0, 70], [26 + i * 8, 70, "out"], [60 + i * 8, 175], [T1, 175]]),
      o: k1([[0, 0], [26 + i * 8, 0], [28 + i * 8, 75], [60 + i * 8, 0], [T1, 0]]),
      shapes: [g([el(0, 0, 100), st(P.goldLight, 2.5)])],
    }),
  ),
  {
    nm: "Plunger",
    parent: "Bell",
    p: kp([[0, [0, 0]], [18, [0, 0], "in"], [25, [0, 8], "out"], [36, [0, 0]], [T1, [0, 0]]]),
    shapes: [
      g([el(0, -60, 22, 12), fl(P.goldLight), st(P.gold, 1.5)]),
      g([rc(0, -50, 7, 14, 2), fl(P.gold)]),
    ],
  },
  {
    nm: "Bell",
    p: [150, 184],
    a: [0, 14],
    s: ks2([[0, [100, 100]], [22, [100, 100]], [27, [105, 95]], [36, [98, 102]], [44, [100, 100]], [T1, [100, 100]]]),
    shapes: [
      g([path([[-32, -4], [-26, -22], [-12, -33]], false, 0.33), st(P.cream, 4, 70)]),
      g([
        path([[-48, 6], [-44, -18], [-24, -38], [0, -43], [24, -38], [44, -18], [48, 6]], true, [0, 0.3, 0.3, 0.3, 0.3, 0.3, 0]),
        fl(P.gold),
      ]),
      g([rc(0, 8, 104, 8, 3), fl(P.goldLight)]),
      g([rc(0, 17, 124, 10, 5), fl(P.navyDeep), st(P.gold, 1.5)]),
    ],
  },
  bg([
    g([el(150, 196, 220, 26), fl(P.goldLight, 10)]),
    g([line([30, 196], [370, 196]), st(P.gold, 1.5, 40)]),
    g([el(200, 120, 340), fl(P.navy2, 70)]),
  ]),
]);

/* ============================================================
 * 2. Se gătește: tigaia întoarce un ou ochi
 * ========================================================== */
const T2 = 120;
const eggWhite: V2[] = [[-30, 0], [-24, -9], [-8, -13], [10, -12], [26, -7], [31, 2], [20, 10], [0, 12], [-20, 10]];
const sceneCooking = lottieDoc("hotel_radu_cooking", W, H, T2, [
  ...[
    [160, -10, 0],
    [214, 12, 8],
    [176, -6, 16],
    [228, 8, 22],
  ].map(
    ([x, dx, ph], i): LayerDef => ({
      nm: `Drop${i + 1}`,
      p: kp(cycle(T2, 30, ph, [[0, [x, 154] as V2, "out"], [12, [x + dx, 128] as V2, "in"], [26, [x + dx * 1.6, 152] as V2]])),
      o: k1(cycle(T2, 30, ph, [[0, 0], [2, 100], [24, 100], [26, 0]])),
      shapes: [g([el(0, 0, 4), fl(P.goldLight)])],
    }),
  ),
  ...[176, 196, 216].map(
    (x, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp(cycle(T2, 60, i * 20, [[0, [x, 128] as V2], [59, [x + 4, 64] as V2]]), "linear"),
      o: k1(cycle(T2, 60, i * 20, [[0, 0], [18, 60], [59, 0]])),
      shapes: [g([path([[0, 10], [-5, 0], [4, -10], [-2, -20]], false, 0.45), st(P.cream, 3.5)])],
    }),
  ),
  {
    nm: "Egg",
    p: kp([[0, [190, 156]], [42, [190, 156], "out"], [63, [198, 66], "in"], [86, [192, 156]], [T2, [190, 156]]]),
    s: ks2([
      [0, [100, 100]],
      [44, [100, 100]],
      [53, [100, 0]],
      [64, [100, -100]],
      [75, [100, 0]],
      [86, [100, 100]],
      [89, [112, 86]],
      [95, [100, 100]],
      [T2, [100, 100]],
    ]),
    r: k1([[0, 0], [44, 0], [64, -12], [86, 0], [T2, 0]]),
    shapes: [
      g([el(0, -5, 6, 3.5), fl(P.cream)], { o: k1([[0, 100], [53, 0, "hold"], [75, 100, "hold"], [T2, 100]], "hold") }),
      g([el(4, -2, 20, 13), fl(P.goldLight)], { o: k1([[0, 100], [53, 0, "hold"], [75, 100, "hold"], [T2, 100]], "hold") }),
      g([path(eggWhite, true, 0.45), fl(P.white)], { o: k1([[0, 100], [53, 0, "hold"], [75, 100, "hold"], [T2, 100]], "hold") }),
      g([path(eggWhite, true, 0.45), fl(P.goldPale), st(P.gold, 2.5)], {
        o: k1([[0, 0], [53, 100, "hold"], [75, 0, "hold"], [T2, 0]], "hold"),
      }),
    ],
  },
  {
    nm: "EggShadow",
    p: [192, 160],
    s: ks2([[0, [100, 100]], [42, [100, 100]], [63, [40, 100]], [86, [100, 100]], [T2, [100, 100]]]),
    o: k1([[0, 60], [42, 60], [63, 20], [86, 60], [T2, 60]]),
    shapes: [g([el(0, 0, 62, 8), fl(P.navyDeep)])],
  },
  {
    nm: "Pan",
    p: kp([
      [0, [196, 166]],
      [30, [196, 166], "in"],
      [37, [196, 173], "out"],
      [44, [196, 152]],
      [56, [196, 166]],
      [84, [196, 166]],
      [88, [196, 171]],
      [96, [196, 166]],
      [T2, [196, 166]],
    ]),
    r: k1([[0, 0], [30, 0], [37, 5], [44, -9], [56, 0], [84, 0], [88, 3], [96, 0], [T2, 0]]),
    shapes: [
      g([el(134, -20, 13), fl(P.goldLight)]),
      g([el(71, -7, 5), fl(P.goldLight)]),
      g([el(0, -6, 132, 16), st(P.goldLight, 2.5)]),
      g([el(0, -6, 132, 16), fl(P.navyDeep)]),
      g([path([[-66, -6], [66, -6], [58, 12], [-58, 12]], true), fl(P.navy3), st(P.navy4, 1.5)]),
      g([line([64, -6], [134, -20]), st(P.gold, 10)]),
    ],
  },
  ...[0, 6].map(
    (ph, j): LayerDef => ({
      nm: `Flames${j + 1}`,
      p: [196, 194],
      s: ks2(cycle(T2, 12, ph, [[0, [100, 100] as V2], [6, [92, 126] as V2]])),
      shapes: [
        g([
          ...(j === 0 ? [-44, 0, 44] : [-22, 22]).map((x) =>
            path([[x - 4, 0], [x - 2, -5], [x, -11], [x + 2, -5], [x + 4, 0]], true, [0, 0.3, 0.3, 0.3, 0]),
          ),
          fl(P.goldPale),
        ]),
        g([
          ...(j === 0 ? [-44, 0, 44] : [-22, 22]).map((x) =>
            path([[x - 9, 0], [x - 6, -9], [x, -20], [x + 6, -9], [x + 9, 0]], true, [0, 0.3, 0.3, 0.3, 0]),
          ),
          fl(P.gold),
        ]),
      ],
    }),
  ),
  {
    nm: "Stove",
    shapes: [
      g([el(80, 206, 10), el(320, 206, 10), fl(P.goldLight)]),
      g([el(196, 196, 124, 10), st(P.gold, 2, 60)]),
      g([rc(200, 206, 300, 20, 8), fl(P.navyDeep), st(P.gold, 1.5, 60)]),
    ],
  },
  bg([
    g([line([318, 0], [318, 40]), line([346, 0], [346, 52]), st(P.gold, 2, 45)]),
    g([el(318, 50, 20, 12), rc(346, 60, 12, 18, 3), fl(P.gold, 45)]),
    g([
      ...[40, 80, 120, 160].map((y) => line([0, y], [W, y])),
      ...[0, 1, 2, 3].flatMap((r) =>
        Array.from({ length: 6 }, (_, c) => {
          const x = c * 80 + (r % 2 ? 40 : 0);
          return line([x, r * 40], [x, r * 40 + 40]);
        }),
      ),
      st(P.navy2, 2),
    ]),
  ]),
]);

/* ============================================================
 * 3. Comanda e pe drum: curierul pe scuter, noaptea
 * ========================================================== */
const T3 = 180;
const lamp = (x: number) => [
  g([el(x + 18, 98, 14), fl(P.goldPale, 60)]),
  g([el(x + 18, 98, 46), fl(P.navy4, 40)]),
  g([rc(x + 18, 96, 16, 6, 2), fl(P.goldLight)]),
  g([path([[x, 196], [x, 92], [x + 16, 92]]), st(P.navy3, 4)]),
  g([path([[x + 12, 99], [x + 24, 99], [x + 54, 196], [x - 18, 196]], true), fl(P.navy4, 22)]),
];
const building = (x: number, w: number, h: number, base = 196) => rc(x, base - h / 2, w, h, 3);
const windows = (x: number, w: number, h: number, base = 196) => {
  const out = [];
  for (let yy = base - h + 14; yy < base - 10; yy += 16) {
    for (let xx = x - w / 2 + 9; xx < x + w / 2 - 6; xx += 13) out.push(rc(xx, yy, 6, 8, 1));
  }
  return out;
};
const sceneCourier = lottieDoc("hotel_radu_courier", W, H, T3, [
  {
    nm: "Trail",
    parent: "Drive",
    shapes: [
      [-24, 0, -108, -80],
      [-4, 14, -118, -84],
      [16, 28, -104, -82],
    ].map(([y, ph, x1, x2]) =>
      g([
        line([x1, y], [x2, y]),
        trim(k1(cycle(T3, 30, ph, [[0, 0], [15, 0], [29, 100]])), k1(cycle(T3, 30, ph, [[0, 0], [15, 100], [29, 100]]))),
        st(P.cream, 3, 40),
      ]),
    ),
  },
  { nm: "WheelFront", parent: "Drive", p: [48, 40], r: spin(T3, 6), shapes: wheel(18) },
  { nm: "WheelRear", parent: "Drive", p: [-44, 40], r: spin(T3, 6), shapes: wheel(18) },
  {
    nm: "Body",
    parent: "Drive",
    p: kp(cycle(T3, 20, 0, [[0, [0, 0] as V2], [10, [0, -3] as V2]])),
    r: k1(cycle(T3, 40, 0, [[0, 0], [20, -1.5]])),
    shapes: [
      g([line([5, -72], [22, -75]), st(P.gold, 3)]),
      g([line([15, -63], [27, -63]), st(P.navy, 3)]),
      g([path([[0, -62], [2, -72], [13, -78], [24, -72], [26, -62]], true, [0, 0.33, 0.33, 0.33, 0]), fl(P.cream)]),
      g([el(14, -60, 20), fl(P.face)]),
      g([el(35, -38, 8), fl(P.face)]),
      g([path([[2, -38], [20, -30], [34, -38]], false, 0.33), st(P.navy4, 7)]),
      g([line([1, -38], [8, -41]), st(P.gold, 4)]),
      g([line([-4, -2], [4, -40]), st(P.navy4, 17)]),
      g([rc(22, 25, 14, 7, 3), fl(P.navyDeep)]),
      g([path([[-4, 2], [16, 6], [18, 22]]), st(P.navy3, 10)]),
      g([rc(-12, 6, 36, 9, 4), fl(P.navyDeep), st(P.gold, 1)]),
      g([star(-48, -34, 2.6), star(-40, -35, 3), star(-32, -34, 2.6), fl(P.gold)]),
      clocheIcon(-40, -10, 0.85),
      g([rc(-40, -16, 46, 44, 7), fl(P.cream), st(P.gold, 2.5)]),
      g([line([24, -36], [42, -38]), st(P.goldLight, 5)]),
      g([el(43, -24, 10, 12), fl(P.goldPale)]),
      g([line([38, 30], [32, -36]), st(P.gold, 7)]),
      g([path([[30, 36], [36, 22], [48, 18], [60, 22], [66, 36]], false, 0.33), st(P.gold, 5)]),
      g([el(-66, 22, 6), fl(P.goldLight)]),
      g([
        path([[-68, 34], [-66, 16], [-46, 8], [-10, 8], [4, 28], [36, 28], [38, 38], [-68, 38]], true, [0, 0.3, 0.3, 0, 0.3, 0, 0, 0]),
        fl(P.gold),
        st(P.goldLight, 1.5),
      ]),
    ],
  },
  {
    nm: "Beam",
    parent: "Body",
    o: k1(cycle(T3, 16, 0, [[0, 100], [4, 72], [8, 100], [12, 86]])),
    shapes: [
      g([path([[46, -24], [150, -42], [150, 6]], true), fl(P.goldPale, 22)]),
      g([path([[46, -24], [190, -66], [190, 30]], true), fl(P.goldLight, 12)]),
    ],
  },
  { nm: "RoadLight", parent: "Drive", shapes: [g([el(130, 58, 130, 14), fl(P.goldLight, 14)])] },
  {
    nm: "Drive",
    p: kp([[0, [-150, 147]], [T3, [550, 147]]], "linear"),
    s: 116,
    shapes: [g([el(0, 58, 150, 8), fl(P.navyDeep, 70)])],
  },
  { nm: "Lamps", shapes: [...lamp(70), ...lamp(300)] },
  {
    nm: "Road",
    shapes: [
      g([...[20, 100, 180, 260, 340].map((x) => rc(x, 222, 34, 3, 1.5)), fl(P.goldLight, 45)]),
      g([line([0, 197], [W, 197]), st(P.navy3, 3)]),
      g([rc(W / 2, 219, W, 44), fl(P.navyDeep)]),
    ],
  },
  ...[0, 1, 2].map(
    (i): LayerDef => ({
      nm: `Windows${i + 1}`,
      o: k1(cycle(T3, 90, i * 30, [[0, 100], [40, 100], [45, 35], [80, 35], [85, 100]])),
      shapes: [g([rc(30 + i * 128, 150, 6, 8, 1), rc(43 + i * 128, 166, 6, 8, 1), fl(P.goldLight)])],
    }),
  ),
  {
    nm: "Skyline",
    shapes: [
      g([star(186, 70, 3.5), star(200, 66, 4.2), star(214, 70, 3.5), fl(P.gold)]),
      g([...windows(200, 70, 112), ...windows(48, 50, 70), ...windows(118, 42, 92), ...windows(282, 48, 84), ...windows(352, 56, 66), fl(P.goldLight, 55)]),
      g([building(200, 70, 112), fl(P.navy3)]),
      g([building(48, 50, 70), building(118, 42, 92), building(282, 48, 84), building(352, 56, 66), fl(P.navy2)]),
    ],
  },
  { nm: "Moon", p: [340, 46], shapes: [g([el(10, -7, 36), fl(P.navy)]), g([el(0, 0, 38), fl(P.goldPale)]), g([el(0, 0, 70), fl(P.goldPale, 8)])] },
  twinkle("Star1", [40, 30], 4, T3, 60, 0, P.cream),
  twinkle("Star2", [150, 22], 3, T3, 60, 20, P.cream),
  twinkle("Star3", [258, 40], 4, T3, 60, 40, P.goldPale),
  twinkle("Star4", [96, 58], 3, T3, 60, 30, P.cream),
  bg([g([el(200, 210, 520, 150), fl(P.navy2, 60)])]),
]);

/* ============================================================
 * 4. Pleci în vacanță: valiza pe plajă, la apus
 * ========================================================== */
const T4 = 180;
function waveBand(nm: string, top: number, amp: number, period: number, color: typeof P.navy, dir: 1 | -1, foam: number, bobPhase: number): LayerDef {
  const pts: V2[] = [];
  const start = -period * 3;
  const end = W + period * 3;
  for (let x = start, i = 0; x <= end; x += period / 2, i++) pts.push([x, top + (i % 2 ? -amp : amp)]);
  const crest = path(pts, false, 0.5);
  const body = path([...pts, [end, H + 10], [start, H + 10]], true, [...pts.map(() => 0.5), 0, 0]);
  const bob = kp(cycle(T4, 90, bobPhase, [[0, [0, 0] as V2], [45, [0, 3] as V2]]));
  return {
    nm,
    p: kp([[0, [0, 0]], [T4, [dir * period * 2, 0]]], "linear"),
    shapes: [g([crest, st(P.cream, 2, foam)], { p: bob }), g([body, fl(color)], { p: bob })],
  };
}
const gull = (nm: string, from: V2, to: V2, phase: number, scale: number): LayerDef => ({
  nm,
  p: kp([[0, from], [T4, to]], "linear"),
  s: scale,
  shapes: [
    g([
      pathAnim(
        cycle(T4, 24, phase, [
          [0, [[-12, -3], [-6, -7], [0, 0], [6, -7], [12, -3]] as V2[]],
          [12, [[-12, 5], [-6, 2], [0, 0], [6, 2], [12, 5]] as V2[]],
        ]),
        false,
        0.3,
      ),
      st(P.cream, 2.4),
    ]),
  ],
});
const sandTop: V2[] = [[-10, 192], [100, 186], [220, 190], [330, 184], [410, 188]];
const sceneVacation = lottieDoc("hotel_radu_vacation", W, H, T4, [
  {
    nm: "Puffs",
    parent: "Roll",
    shapes: [0, 10].map((ph) =>
      g([el(0, 0, 8), fl(P.cream, 70)], {
        p: kp(cycle(T4, 20, ph, [[0, [-26, 222] as V2], [19, [-46, 214] as V2]]), "linear"),
        s: ks(cycle(T4, 20, ph, [[0, 40], [19, 130]])),
        o: k1(cycle(T4, 20, ph, [[0, 80], [19, 0]])),
      }),
    ),
  },
  { nm: "WheelL", parent: "Case", p: [-16, 46], r: spin(T4, 8), shapes: wheel(7, P.gold) },
  { nm: "WheelR", parent: "Case", p: [16, 46], r: spin(T4, 8), shapes: wheel(7, P.gold) },
  {
    nm: "Tag",
    parent: "Case",
    p: [10, -40],
    r: k1(cycle(T4, 40, 0, [[0, -18], [20, 14]])),
    shapes: [g([rc(0, 18, 14, 20, 3), fl(P.cream), st(P.gold, 1.2)]), g([star(0, 20, 3.5), fl(P.gold)]), g([line([0, 0], [0, 8]), st(P.cream, 1.5)])],
  },
  {
    nm: "Case",
    parent: "Roll",
    p: kp(cycle(T4, 20, 0, [[0, [0, 166] as V2], [10, [0, 162] as V2]])),
    r: k1(cycle(T4, 40, 0, [[0, -9], [20, -5]])),
    shapes: [
      g([path([[-24, -30], [-24, 22]]), st(P.goldPale, 3, 60)]),
      g([el(-4, 18, 16), fl(P.cream)]),
      g([star(-4, 18, 5), fl(P.navy)]),
      g([rc(-13, 0, 7, 80), rc(13, 0, 7, 80), fl(P.navy, 75)]),
      g([rc(0, 0, 60, 80, 11), fl(P.gold), st(P.goldLight, 1.5)]),
      g([rc(0, -62, 26, 7, 3), fl(P.navyDeep), st(P.gold, 1.5)]),
      g([path([[-10, -40], [-10, -62], [10, -62], [10, -40]]), st(P.goldLight, 4)]),
    ],
  },
  {
    nm: "Roll",
    p: kp([[0, [-70, 0]], [T4, [470, 0]]], "linear"),
    shapes: [g([el(0, 220, 70, 8), fl(P.navyDeep, 30)])],
  },
  {
    nm: "Umbrella",
    p: [344, 196],
    r: k1(cycle(T4, 90, 0, [[0, -2], [45, 2]])),
    shapes: [
      g([line([0, -84], [-10, -60]), line([0, -84], [10, -60]), st(P.goldPale, 2)]),
      g([path([[-42, -60], [0, -86], [42, -60]], true, [0, 0.3, 0]), fl(P.gold)]),
      g([line([0, 0], [0, -84]), st(P.cream, 3)]),
    ],
  },
  {
    nm: "PalmLeaves",
    p: [62, 104],
    r: k1(cycle(T4, 90, 0, [[0, -4], [45, 4]])),
    shapes: [
      g([
        path([[0, 0], [-22, -8], [-46, 6]], false, 0.4),
        path([[0, 0], [24, -10], [48, 2]], false, 0.4),
        path([[0, 0], [-12, -22], [-34, -26]], false, 0.4),
        path([[0, 0], [12, -24], [34, -28]], false, 0.4),
        path([[0, 0], [-26, 6], [-40, 26]], false, 0.4),
        path([[0, 0], [26, 4], [42, 24]], false, 0.4),
        st(P.navyDeep, 7),
      ]),
    ],
  },
  {
    nm: "Palm",
    shapes: [
      g([el(62, 108, 12), el(54, 112, 10), fl(P.navyDeep)]),
      g([path([[44, 196], [48, 150], [62, 106]], false, 0.33), st(P.navyDeep, 9)]),
    ],
  },
  {
    nm: "Foam",
    p: kp(cycle(T4, 90, 0, [[0, [0, 0] as V2], [45, [0, -5] as V2]])),
    shapes: [g([path(sandTop, false, 0.33), st(P.cream, 3, 75)])],
  },
  {
    nm: "Sand",
    shapes: [g([path([...sandTop, [410, 250], [-10, 250]], true, [0.33, 0.33, 0.33, 0.33, 0.33, 0, 0]), fl(P.sand)])],
  },
  waveBand("WaveNear", 176, 4, 60, P.navy2, 1, 55, 0),
  {
    nm: "Glints",
    shapes: [
      [300, 152, 40, 0],
      [292, 160, 28, 15],
      [310, 166, 34, 30],
      [300, 172, 18, 45],
    ].map(([x, y, w, ph]) =>
      g([line([x - w / 2, y], [x + w / 2, y]), st(P.goldLight, 2.5)], {
        o: k1(cycle(T4, 60, ph, [[0, 20], [30, 90]])),
        s: ks2(cycle(T4, 60, ph, [[0, [70, 100] as V2], [30, [110, 100] as V2]])),
        a: [x, y],
        p: [x, y],
      }),
    ),
  },
  waveBand("WaveMid", 160, 3.5, 70, P.navy3, -1, 40, 30),
  waveBand("WaveFar", 146, 2.5, 50, P.navy4, 1, 30, 60),
  gull("Gull1", [110, 64], [210, 52], 0, 100),
  gull("Gull2", [150, 84], [236, 76], 8, 75),
  {
    nm: "Sun",
    p: kp(cycle(T4, 180, 0, [[0, [300, 142] as V2], [90, [300, 136] as V2]])),
    shapes: [g([el(0, 0, 64), fl(P.goldLight)]), g([el(0, 0, 98), fl(P.goldLight, 16)]), g([el(0, 0, 150), fl(P.goldLight, 7)])],
  },
  {
    nm: "Clouds",
    p: kp(cycle(T4, 180, 0, [[0, [0, 0] as V2], [90, [14, 0] as V2]])),
    shapes: [g([rc(110, 40, 90, 4, 2), rc(150, 50, 60, 4, 2), rc(300, 34, 70, 4, 2), fl(P.goldPale, 22)])],
  },
  bg([g([el(300, 160, 520, 200), fl(P.navy2, 80)]), g([el(300, 150, 300, 120), fl(P.gold, 8)])]),
]);

/* ============================================================
 * 5. Comanda a ajuns: căruciorul de room service la ușa camerei
 * ========================================================== */
const T5 = 210;
const sceneArrived = lottieDoc("hotel_radu_order_arrived", W, H, T5, [
  goldSeal("Seal", [340, 52], 42, 168, 194, T5),
  ...[
    [300, 34, 0],
    [372, 80, 4],
    [312, 88, 8],
    [364, 24, 12],
  ].map(
    ([x, y, d], i): LayerDef => ({
      nm: `Spark${i + 1}`,
      p: [x, y],
      s: ks([[0, 0], [170 + d, 0], [178 + d, 100], [192 + d, 0], [T5, 0]]),
      r: k1([[0, 0], [T5, 120]], "linear"),
      shapes: [g([star(0, 0, 6, 1.7, 4), fl(i % 2 ? P.cream : P.goldLight)])],
    }),
  ),
  ...[-10, 4, 18].map(
    (dx, i): LayerDef => ({
      nm: `Steam${i + 1}`,
      p: kp([[0, [158 + dx, 136]], [158 + i * 6, [158 + dx, 136]], [196 + i * 6, [162 + dx, 84]], [T5, [162 + dx, 84]]], "linear"),
      o: k1([[0, 0], [158 + i * 6, 0], [168 + i * 6, 70], [196 + i * 6, 0], [T5, 0]]),
      shapes: [g([path([[0, 10], [-4, 0], [3, -10], [-1, -18]], false, 0.45), st(P.cream, 3)])],
    }),
  ),
  {
    nm: "Lid",
    parent: "Plate",
    p: kp([[0, [0, 0]], [148, [0, 0], "out"], [166, [24, -54]], [192, [24, -54]], [204, [0, 0]], [T5, [0, 0]]]),
    r: k1([[0, 0], [148, 0, "out"], [166, 28], [192, 28], [204, 0], [T5, 0]]),
    shapes: [
      g([el(0, -37, 10), fl(P.goldLight)]),
      g([path([[-20, -10], [-15, -23]], false), st(P.cream, 3, 70)]),
      g([path([[-34, -2], [-30, -23], [0, -34], [30, -23], [34, -2]], true, [0, 0.33, 0.33, 0.33, 0]), fl(P.gold), st(P.goldLight, 1.5)]),
    ],
  },
  {
    nm: "Plate",
    parent: "Cart",
    p: [8, -6],
    shapes: [
      g([el(12, -5, 18, 10), fl(P.goldLight)]),
      g([path([[-22, -3], [-14, -12], [-2, -12], [4, -3]], true, [0, 0.4, 0.4, 0]), fl(P.gold)]),
      g([el(0, 0, 78, 8), fl(P.white), st(P.gold, 1.5)]),
    ],
  },
  { nm: "CartWheelL", parent: "Cart", p: [-46, 44], r: k1([[0, 0], [86, 640, "out"], [T5, 640]]), shapes: wheel(7, P.gold) },
  { nm: "CartWheelR", parent: "Cart", p: [46, 44], r: k1([[0, 0], [86, 640, "out"], [T5, 640]]), shapes: wheel(7, P.gold) },
  {
    nm: "Cart",
    p: kp([[0, [-150, 149], "out"], [86, [150, 149]], [T5, [150, 149]]]),
    o: k1([[0, 100], [192, 100], [204, 0], [T5, 0]]),
    shapes: [
      g([path([[-58, -2], [-70, -16], [-78, -16]]), st(P.gold, 4)]),
      g([line([-20, 4], [-22, 26]), line([20, 4], [22, 26]), st(P.goldPale, 2)]),
      g([rc(0, -2, 118, 6, 3), fl(P.white)]),
      g([line([-52, 28], [52, 28]), st(P.gold, 3)]),
      g([path([[-56, -2], [56, -2], [52, 28], [-52, 28]], true), fl(P.cream)]),
      g([line([-46, 28], [-46, 40]), line([46, 28], [46, 40]), line([-50, 36], [50, 36]), st(P.gold, 3.5)]),
      g([el(0, 52, 130, 6), fl(P.navyDeep, 60)]),
    ],
  },
  {
    nm: "DoorLeaf",
    p: [210, 118],
    s: ks2([[0, [100, 100]], [112, [100, 100]], [134, [20, 100]], [190, [20, 100]], [206, [100, 100]], [T5, [100, 100]]]),
    shapes: [
      g([star(36, -70, 2.6), star(46, -70, 3), star(56, -70, 2.6), fl(P.cream)]),
      g([rc(46, -70, 38, 13, 3), fl(P.gold)]),
      g([line([82, 6], [72, 6]), st(P.goldLight, 3)]),
      g([el(82, 6, 8), fl(P.goldLight)]),
      g([rc(46, -34, 64, 52, 3), rc(46, 38, 64, 62, 3), st(P.gold, 1.2, 60)]),
      g([rc(46, 0, 92, 160, 3), fl(P.navy3), st(P.gold, 1.5)]),
    ],
  },
  {
    nm: "Room",
    o: k1([[0, 0], [112, 0], [134, 100], [190, 100], [206, 0], [T5, 0]]),
    shapes: [
      g([rc(276, 176, 44, 14, 4), rc(262, 166, 14, 10, 3), fl(P.gold, 70)]),
      g([el(286, 92, 16), fl(P.cream, 80)]),
      g([rc(256, 118, 92, 160), fl(P.goldLight)]),
    ],
  },
  {
    nm: "Hall",
    shapes: [
      g([rc(256, 118, 92, 160), fl(P.navyDeep)]),
      g([rc(256, 116, 106, 168, 4), st(P.gold, 2.5)]),
      g([rc(110, 92, 10, 18, 3), rc(372, 92, 10, 18, 3), fl(P.gold)]),
      g([el(110, 88, 22), el(372, 88, 22), fl(P.goldPale, 45)]),
      g([el(110, 88, 70), el(372, 88, 70), fl(P.navy4, 35)]),
      g([line([0, 199], [W, 199]), st(P.gold, 2)]),
      g([line([210, 199], [302, 199]), st(P.goldLight, 4)], { o: k1([[0, 0], [112, 0], [134, 100], [190, 100], [206, 0], [T5, 0]]) }),
      g([line([0, 150], [200, 150]), line([312, 150], [W, 150]), st(P.navy3, 2)]),
      g([rc(W / 2, 220, W, 42), fl(P.navyDeep)]),
      g([rc(W / 2, 222, W, 14), fl(P.navy2)]),
    ],
  },
  bg(),
]);

/* ============================================================
 * 6. Cardul de cameră Hotel Radu deschide ușa
 * ========================================================== */
const T6 = 180;
const cardShape = rc(0, 0, 120, 76, 9);
const sceneKeycard = lottieDoc("hotel_radu_keycard", W, H, T6, [
  goldSeal("Seal", [348, 50], 40, 100, 140, T6),
  {
    nm: "Card",
    p: kp([
      [0, [104, 170]],
      [20, [104, 163]],
      [38, [104, 170], "ease"],
      [72, [262, 88], "out"],
      [76, [262, 92]],
      [82, [262, 88]],
      [112, [262, 88]],
      [150, [104, 170]],
      [165, [104, 163]],
      [T6, [104, 170]],
    ]),
    r: k1([[0, -16], [38, -16], [72, 0], [112, 0], [150, -16], [T6, -16]]),
    s: ks([[0, 100], [38, 100], [72, 78], [76, 72], [82, 78], [112, 78], [150, 100], [T6, 100]]),
    mask: cardShape,
    shapes: [
      g([path([[-12, -50], [8, -50], [-12, 50], [-32, 50]], true), fl(P.white, 24)], {
        p: kp([[0, [-130, 0]], [6, [-130, 0]], [40, [130, 0]], [119, [130, 0], "hold"], [120, [-130, 0]], [124, [-130, 0]], [156, [130, 0]], [T6, [130, 0]]]),
      }),
      g([arc(40, -2, 5, -45, 45), arc(40, -2, 10, -45, 45), arc(40, -2, 15, -45, 45), st(P.goldLight, 2)]),
      g([line([-27, 23], [-7, 23]), line([7, 23], [27, 23]), st(P.gold, 1.4)]),
      g([star(0, 23, 3.6, 2.4, 4), fl(P.gold)]),
      g([line([-22, -8], [-22, 12]), line([-8, -8], [-8, 12]), line([-22, 2], [-8, 2]), st(P.goldLight, 2.8)]),
      g([
        path([[2, 12], [2, -8], [11, -8], [16, -5], [16, -1], [11, 2], [2, 2]], false, [0, 0, 0.3, 0.3, 0.3, 0.3, 0]),
        line([9, 2], [17, 12]),
        st(P.goldLight, 2.8),
      ]),
      g([star(-12, -25, 3.4), star(0, -27, 4.2), star(12, -25, 3.4), fl(P.goldLight)]),
      g([rc(0, 0, 108, 64, 6), st(P.gold, 1, 55)]),
      g([cardShape, fl(P.navy), st(P.gold, 2.5)]),
    ],
  },
  { nm: "CardShadow", parent: "Card", shapes: [g([rc(6, 9, 120, 76, 9), fl(P.navyDeep, 55)])] },
  ...[0, 1, 2].map(
    (i): LayerDef => ({
      nm: `Nfc${i + 1}`,
      p: [262, 86],
      s: ks([[0, 60], [74 + i * 8, 60, "out"], [98 + i * 8, 175], [T6, 175]]),
      o: k1([[0, 0], [74 + i * 8, 0], [76 + i * 8, 80], [98 + i * 8, 0], [T6, 0]]),
      shapes: [g([el(0, 0, 40), st(P.goldLight, 2.5)])],
    }),
  ),
  {
    nm: "LedRing",
    p: [262, 86],
    o: k1([[0, 25], [74, 25], [78, 100], [140, 100], [150, 25], [T6, 25]]),
    shapes: [g([el(0, 0, 44), st(P.goldLight, 3)]), g([el(0, 0, 66), fl(P.goldLight, 22)])],
  },
  {
    nm: "Lever",
    p: [262, 160],
    r: k1([[0, 0], [86, 0, "out"], [98, -30], [128, -30], [142, 0], [T6, 0]]),
    shapes: [g([el(0, 0, 16), fl(P.goldLight)]), g([line([0, 0], [-46, 0]), st(P.gold, 8)])],
  },
  {
    nm: "Lock",
    p: [262, 120],
    shapes: [
      g([arc(-4, -34, 5, -50, 50), arc(-4, -34, 10, -50, 50), st(P.cream, 2, 60)]),
      g([el(0, -34, 34), st(P.gold, 2)]),
      g([rc(0, 0, 58, 150, 29), fl(P.navyDeep), st(P.gold, 2)]),
    ],
  },
  {
    nm: "Seam",
    o: k1([[0, 0], [96, 0], [106, 100], [132, 100], [146, 0], [T6, 0]]),
    shapes: [g([rc(202, 120, 5, 240), fl(P.goldLight)]), g([rc(196, 120, 26, 240), fl(P.navy4, 45)])],
  },
  {
    nm: "Door",
    shapes: [
      g([line([200, 0], [200, H]), st(P.gold, 2)]),
      g([rc(334, 56, 104, 70, 4), rc(334, 168, 104, 100, 4), st(P.gold, 1.2, 35)]),
      g([rc(300, 120, 200, 240), fl(P.navy2)]),
    ],
  },
  bg([g([el(90, 70, 24), fl(P.goldPale, 45)]), g([el(90, 70, 90), fl(P.navy4, 35)]), g([rc(90, 74, 10, 18, 3), fl(P.gold)])]),
]);

/* ── catalog ───────────────────────────────────────────────── */

export type HotelSceneId =
  | "scene-order-received"
  | "scene-cooking"
  | "scene-courier"
  | "scene-order-arrived"
  | "scene-vacation"
  | "scene-keycard";

export interface HotelSceneMeta {
  id: HotelSceneId;
  title: string;
  description: string;
  whereToUse: string[];
  route: string;
  animationData: Record<string, unknown>;
}

export const HOTEL_SCENES: HotelSceneMeta[] = [
  {
    id: "scene-order-received",
    title: "Comanda a fost primită",
    description: "Se apasă clopoțelul de la recepție, apare bonul cu cele trei stele și se pune sigiliul auriu.",
    whereToUse: ["Pasul 1 din urmărirea comenzii de room service", "Ecranul de după trimiterea comenzii"],
    route: "/comanda/:orderCode",
    animationData: sceneReceived,
  },
  {
    id: "scene-cooking",
    title: "Se gătește",
    description: "Tigaia aruncă oul ochi în aer, îl întoarce și îl prinde înapoi, cu foc și abur.",
    whereToUse: ["Pasul 2 din urmărirea comenzii", "Pagina de mic dejun, cât comanda e în pregătire"],
    route: "/comanda/:orderCode",
    animationData: sceneCooking,
  },
  {
    id: "scene-courier",
    title: "Comanda e pe drum",
    description: "Curierul traversează orașul noaptea pe scuter, cu farul aprins și cutia Hotel Radu în spate.",
    whereToUse: ["Pasul 3 din urmărirea comenzii", "Bannerul cu comanda activă"],
    route: "/comanda/:orderCode",
    animationData: sceneCourier,
  },
  {
    id: "scene-order-arrived",
    title: "Comanda a ajuns",
    description: "Căruciorul vine la ușa camerei, ușa se deschide, capacul se ridică și apare sigiliul auriu.",
    whereToUse: ["Pasul 4 din urmărirea comenzii", "Mesajul de după livrare"],
    route: "/comanda/:orderCode",
    animationData: sceneArrived,
  },
  {
    id: "scene-vacation",
    title: "Pleci în vacanță",
    description: "Valiza traversează plaja la apus, valurile se mișcă, pescărușii zboară.",
    whereToUse: ["Pagina de după plata rezervării", "Profilul oaspetelui fără rezervări"],
    route: "/booking-success",
    animationData: sceneVacation,
  },
  {
    id: "scene-keycard",
    title: "Cardul deschide ușa",
    description: "Cardul Hotel Radu, cu monograma HR și cele trei stele, se apropie de yală, iar clanța coboară.",
    whereToUse: ["Check-in online, după ce oaspetele termină formularul", "Cardul cu PIN-ul camerei din profil"],
    route: "/checkin/:bookingCode",
    animationData: sceneKeycard,
  },
];

export const HOTEL_SCENE_BY_ID = Object.fromEntries(HOTEL_SCENES.map((s) => [s.id, s])) as Record<
  HotelSceneId,
  HotelSceneMeta
>;

export const ORDER_TRACKER_SCENES: Array<{ id: HotelSceneId; step: string; label: string }> = [
  { id: "scene-order-received", step: "1", label: "Primită" },
  { id: "scene-cooking", step: "2", label: "Se gătește" },
  { id: "scene-courier", step: "3", label: "Pe drum" },
  { id: "scene-order-arrived", step: "4", label: "Livrată" },
];
