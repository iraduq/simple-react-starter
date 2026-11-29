/**
 * Scena 5: Pleci în vacanță (Sejur confirmat)
 * Cer tropical aqua-luminos (fără bleumarin!), soare portocaliu-auriu, palmier verde-smarald,
 * valuri turcoaz și valiză coral-roz care rulează lin pe roți cu spițe.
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
  pathAnim,
  rc,
  st,
  star,
} from "../lottieBuilder";

const W = 400;
const H = 240;
const T4 = 120;

function waveBand(nm: string, top: number, amp: number, period: number, color: typeof P.skyBlue, dir: 1 | -1, foam: number, bobPhase: number): LayerDef {
  const pts: V2[] = [];
  const start = -period * 3;
  const end = W + period * 3;
  for (let x = start, i = 0; x <= end; x += period / 2, i++) pts.push([x, top + (i % 2 ? -amp : amp)]);
  const crest = path(pts, false, 0.5);
  const body = path([...pts, [end, H + 10], [start, H + 10]], true, [...pts.map(() => 0.5), 0, 0]);
  const bob = kp(cycle(T4, 120, bobPhase, [[0, [0, 0] as V2], [60, [0, 5] as V2], [120, [0, 0] as V2]]));
  return {
    nm,
    p: kp([[0, [0, 0]], [T4, [dir * period, 0]]], "linear"),
    shapes: [g([crest, st(P.white, 3, foam)], { p: bob }), g([body, fl(color)], { p: bob })],
  };
}

const gull = (nm: string, from: V2, to: V2, phase: number, scale: number): LayerDef => ({
  nm,
  p: kp(cycle(T4, 120, 0, [[0, from], [60, to], [120, from]])),
  s: scale,
  shapes: [
    g([
      pathAnim(
        cycle(T4, 60, phase, [
          [0, [[-12, -4], [-6, -9], [0, 0], [6, -9], [12, -4]] as V2[]],
          [30, [[-12, 6], [-6, 3], [0, 0], [6, 3], [12, 6]] as V2[]],
          [60, [[-12, -4], [-6, -9], [0, 0], [6, -9], [12, -4]] as V2[]],
        ]),
        false,
        0.3,
      ),
      st(P.panHandle, 2.8),
    ]),
  ],
});

export const sceneVacation = lottieDoc("hotel_radu_vacation", W, H, T4, [
  // Roțile valizei cu spițe vizibile (rotație lină de 360° pe 120 cadre)
  {
    nm: "WheelL",
    parent: "Suitcase",
    p: [-20, 46],
    r: k1([[0, 0], [T4, 360]], "linear"),
    shapes: [
      g([line([-5, 0], [5, 0]), line([0, -5], [0, 5]), st(P.goldBright, 2.5)]),
      g([el(0, 0, 16), fl(P.panMetal), st(P.goldBright, 2.5)]),
    ],
  },
  {
    nm: "WheelR",
    parent: "Suitcase",
    p: [20, 46],
    r: k1([[0, 0], [T4, 360]], "linear"),
    shapes: [
      g([line([-5, 0], [5, 0]), line([0, -5], [0, 5]), st(P.goldBright, 2.5)]),
      g([el(0, 0, 16), fl(P.panMetal), st(P.goldBright, 2.5)]),
    ],
  },
  // Etichetă bagaj turcoaz care se leagănă lin
  {
    nm: "LuggageTag",
    parent: "Suitcase",
    p: [14, -40],
    r: k1(cycle(T4, 120, 0, [[0, -18], [60, 18], [120, -18]])),
    shapes: [
      g([rc(0, 18, 15, 21, 3), fl(P.emerald), st(P.white, 1.5)]),
      g([star(0, 20, 4), fl(P.goldBright)]),
      g([line([0, 0], [0, 8]), st(P.navyDeep, 2)]),
    ],
  },
  // Valiză coral-roz cu curele galben-solare în mișcare calmă pe plajă
  {
    nm: "Suitcase",
    p: kp(cycle(T4, 120, 0, [
      [0, [118, 164] as V2],
      [60, [182, 160] as V2],
      [120, [118, 164] as V2],
    ])),
    r: k1(cycle(T4, 120, 0, [[0, -7], [60, -2], [120, -7]])),
    shapes: [
      g([el(-6, 16, 18), fl(P.violet), st(P.white, 2)]),
      g([star(-6, 16, 6), fl(P.goldBright)]),
      g([rc(-14, 0, 8, 82), rc(14, 0, 8, 82), fl(P.goldBright)]),
      g([rc(0, 0, 64, 82, 12), fl(P.coral), st(P.navyDeep, 2.8)]),
      g([rc(0, -62, 30, 8, 3), fl(P.violet), st(P.navyDeep, 2)]),
      g([path([[-10, -40], [-10, -62], [10, -62], [10, -40]]), st(P.navyDeep, 4)]),
    ],
  },
  // Palmier tropical verde-smarald care se leagănă lin
  {
    nm: "PalmTree",
    p: [48, 192],
    r: k1(cycle(T4, 120, 0, [[0, -4], [60, 5], [120, -4]])),
    shapes: [
      g([
        path([[0, -78], [-32, -88], [-44, -72]], false, 0.4),
        path([[0, -78], [34, -90], [48, -74]], false, 0.4),
        path([[0, -78], [-22, -104], [-38, -96]], false, 0.4),
        path([[0, -78], [24, -106], [42, -94]], false, 0.4),
        st(P.emerald, 7),
      ]),
      g([path([[0, 0], [-6, -38], [0, -78]], false, 0.35), st(P.panHandle, 9)]),
    ],
  },
  {
    nm: "BeachSand",
    shapes: [
      g([path([[-10, 192], [100, 185], [220, 190], [330, 184], [410, 188], [410, 250], [-10, 250]], true), fl(P.sand)]),
      g([path([[-10, 192], [100, 185], [220, 190], [330, 184], [410, 188]], false), st(P.white, 3.5, 90)]),
    ],
  },
  waveBand("WaveNear", 174, 5, 60, P.skyBlue, 1, 80, 0),
  waveBand("WaveMid", 158, 4, 70, P.seaBlue, -1, 60, 40),
  waveBand("WaveFar", 144, 3, 50, P.emeraldSoft, 1, 45, 80),
  gull("Gull1", [100, 56], [190, 44], 0, 100),
  gull("Gull2", [160, 76], [240, 66], 20, 80),
  {
    nm: "SunRays",
    p: [316, 78],
    r: k1([[0, 0], [T4, 180]], "linear"),
    shapes: [
      g([
        ...Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return line([Math.cos(a) * 34, Math.sin(a) * 34], [Math.cos(a) * 48, Math.sin(a) * 48]);
        }),
        st(P.flameOrange, 4),
      ]),
    ],
  },
  // Cer aqua-luminos de vară cu nori pufoși (fără semicerc!)
  {
    nm: "SunAndSky",
    shapes: [
      g([el(316, 78, 56), fl(P.goldBright), st(P.flameOrange, 3)]),
      g([el(316, 78, 86), fl(P.flameYellow, 45)]),
      g([el(110, 42, 64, 22), el(138, 38, 44, 26), el(220, 52, 56, 20), fl(P.white, 85)]),
      g([rc(W / 2, H / 2, W, H), fl(P.bgAqua)]),
    ],
  },
]);
