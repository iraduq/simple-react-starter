/**
 * Scena 5: Pleci în vacanță (Sejur confirmat)
 * Valiza turcoaz/aurie înaintează pe faleza însorită cu roți cu spițe care se învârt continuu,
 * palmierul verde se leagănă în briză, valurile mării se unduiesc, iar soarele strălucește.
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

function waveBand(nm: string, top: number, amp: number, period: number, color: typeof P.navy, dir: 1 | -1, foam: number, bobPhase: number): LayerDef {
  const pts: V2[] = [];
  const start = -period * 3;
  const end = W + period * 3;
  for (let x = start, i = 0; x <= end; x += period / 2, i++) pts.push([x, top + (i % 2 ? -amp : amp)]);
  const crest = path(pts, false, 0.5);
  const body = path([...pts, [end, H + 10], [start, H + 10]], true, [...pts.map(() => 0.5), 0, 0]);
  const bob = kp(cycle(T4, 60, bobPhase, [[0, [0, 0] as V2], [30, [0, 5] as V2]]));
  return {
    nm,
    p: kp([[0, [0, 0]], [T4, [dir * period * 2, 0]]], "linear"),
    shapes: [g([crest, st(P.white, 3, foam)], { p: bob }), g([body, fl(color)], { p: bob })],
  };
}

const gull = (nm: string, from: V2, to: V2, phase: number, scale: number): LayerDef => ({
  nm,
  p: kp([[0, from], [T4, to]], "linear"),
  s: scale,
  shapes: [
    g([
      pathAnim(
        cycle(T4, 20, phase, [
          [0, [[-12, -4], [-6, -9], [0, 0], [6, -9], [12, -4]] as V2[]],
          [10, [[-12, 6], [-6, 3], [0, 0], [6, 3], [12, 6]] as V2[]],
        ]),
        false,
        0.3,
      ),
      st(P.white, 2.8),
    ]),
  ],
});

export const sceneVacation = lottieDoc("hotel_radu_vacation", W, H, T4, [
  // Roțile valizei cu spițe vizibile care se învârt continuu 1080°
  {
    nm: "WheelL",
    parent: "Suitcase",
    p: [-20, 46],
    r: k1([[0, 0], [T4, 1080]], "linear"),
    shapes: [
      g([line([-5, 0], [5, 0]), line([0, -5], [0, 5]), st(P.goldBright, 2.5)]),
      g([el(0, 0, 16), fl(P.panMetal), st(P.goldBright, 2.5)]),
    ],
  },
  {
    nm: "WheelR",
    parent: "Suitcase",
    p: [20, 46],
    r: k1([[0, 0], [T4, 1080]], "linear"),
    shapes: [
      g([line([-5, 0], [5, 0]), line([0, -5], [0, 5]), st(P.goldBright, 2.5)]),
      g([el(0, 0, 16), fl(P.panMetal), st(P.goldBright, 2.5)]),
    ],
  },
  // Etichetă bagaj coral care se balansează în vânt
  {
    nm: "LuggageTag",
    parent: "Suitcase",
    p: [14, -40],
    r: k1(cycle(T4, 30, 0, [[0, -24], [15, 22]])),
    shapes: [
      g([rc(0, 18, 15, 21, 3), fl(P.coral), st(P.white, 1.5)]),
      g([star(0, 20, 4), fl(P.goldBright)]),
      g([line([0, 0], [0, 8]), st(P.goldBright, 2)]),
    ],
  },
  // Valiza de vacanță care se deplasează activ pe faleză
  {
    nm: "Suitcase",
    p: kp(cycle(T4, 60, 0, [
      [0, [115, 164] as V2],
      [15, [150, 158] as V2],
      [30, [185, 164] as V2],
      [45, [150, 158] as V2],
    ])),
    r: k1(cycle(T4, 30, 0, [[0, -9], [15, -2]])),
    shapes: [
      g([el(-6, 16, 18), fl(P.coral), st(P.white, 2)]),
      g([star(-6, 16, 6), fl(P.goldBright)]),
      g([rc(-14, 0, 8, 82), rc(14, 0, 8, 82), fl(P.goldBright)]),
      g([rc(0, 0, 64, 82, 12), fl(P.skyBlue), st(P.white, 2.5)]),
      g([rc(0, -62, 30, 8, 3), fl(P.coral), st(P.goldBright, 1.5)]),
      g([path([[-10, -40], [-10, -62], [10, -62], [10, -40]]), st(P.goldBright, 4)]),
    ],
  },
  // Palmier tropical verde care se leagănă în briză pe plajă
  {
    nm: "PalmTree",
    p: [48, 192],
    r: k1(cycle(T4, 60, 0, [[0, -4], [30, 5]])),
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
      g([path([[-10, 192], [100, 185], [220, 190], [330, 184], [410, 188], [410, 250], [-10, 250]], true), fl(P.goldLight)]),
      g([path([[-10, 192], [100, 185], [220, 190], [330, 184], [410, 188]], false), st(P.white, 3.5, 85)]),
    ],
  },
  waveBand("WaveNear", 174, 6, 60, P.skyBlue, 1, 75, 0),
  waveBand("WaveMid", 158, 5, 70, P.seaBlue, -1, 55, 20),
  waveBand("WaveFar", 144, 3.5, 50, P.navy3, 1, 40, 40),
  gull("Gull1", [80, 58], [240, 44], 0, 100),
  gull("Gull2", [140, 78], [270, 68], 8, 80),
  {
    nm: "SunRays",
    p: [316, 86],
    r: k1([[0, 0], [T4, 360]], "linear"),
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
  {
    nm: "SunAndSky",
    shapes: [
      g([el(316, 86, 56), fl(P.goldBright)]),
      g([el(316, 86, 84), fl(P.flameOrange, 30)]),
      g([rc(W / 2, H / 2, W, H), fl(P.navy)]),
    ],
  },
]);
