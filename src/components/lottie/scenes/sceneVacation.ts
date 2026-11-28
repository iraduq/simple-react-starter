/**
 * Scena 5: Pleci în vacanță (Sejur confirmat)
 * Valiza de călătorie înaintează pe faleza însorită,
 * valurile mării se unduiesc cu spumă albă, soarele auriu radiază,
 * iar pescărușii zboară peste plajă.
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
const T4 = 180;

function waveBand(nm: string, top: number, amp: number, period: number, color: typeof P.navy, dir: 1 | -1, foam: number, bobPhase: number): LayerDef {
  const pts: V2[] = [];
  const start = -period * 3;
  const end = W + period * 3;
  for (let x = start, i = 0; x <= end; x += period / 2, i++) pts.push([x, top + (i % 2 ? -amp : amp)]);
  const crest = path(pts, false, 0.5);
  const body = path([...pts, [end, H + 10], [start, H + 10]], true, [...pts.map(() => 0.5), 0, 0]);
  const bob = kp(cycle(T4, 90, bobPhase, [[0, [0, 0] as V2], [45, [0, 4] as V2]]));
  return {
    nm,
    p: kp([[0, [0, 0]], [T4, [dir * period * 2, 0]]], "linear"),
    shapes: [g([crest, st(P.white, 2.5, foam)], { p: bob }), g([body, fl(color)], { p: bob })],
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
          [0, [[-12, -3], [-6, -8], [0, 0], [6, -8], [12, -3]] as V2[]],
          [12, [[-12, 6], [-6, 3], [0, 0], [6, 3], [12, 6]] as V2[]],
        ]),
        false,
        0.3,
      ),
      st(P.white, 2.6),
    ]),
  ],
});

export const sceneVacation = lottieDoc("hotel_radu_vacation", W, H, T4, [
  // Roți valiză care se învârt
  { nm: "WheelL", parent: "Suitcase", p: [-18, 46], r: k1([[0, 0], [T4, 720]], "linear"), shapes: [g([el(0, 0, 14), fl(P.navyDeep), st(P.gold, 2)])] },
  { nm: "WheelR", parent: "Suitcase", p: [18, 46], r: k1([[0, 0], [T4, 720]], "linear"), shapes: [g([el(0, 0, 14), fl(P.navyDeep), st(P.gold, 2)])] },
  // Etichetă bagaj care se balansează în vânt
  {
    nm: "LuggageTag",
    parent: "Suitcase",
    p: [12, -40],
    r: k1(cycle(T4, 40, 0, [[0, -18], [20, 16]])),
    shapes: [
      g([rc(0, 18, 14, 20, 3), fl(P.cream), st(P.gold, 1.2)]),
      g([star(0, 20, 3.5), fl(P.gold)]),
      g([line([0, 0], [0, 8]), st(P.goldLight, 1.5)]),
    ],
  },
  // Valiza de lux Hotel Radu (în mișcare continuă pe faleză)
  {
    nm: "Suitcase",
    p: kp(cycle(T4, 30, 0, [
      [0, [140, 166] as V2],
      [15, [140, 162] as V2],
    ])),
    r: k1(cycle(T4, 40, 0, [[0, -8], [20, -4]])),
    shapes: [
      g([path([[-24, -30], [-24, 22]]), st(P.goldPale, 3, 60)]),
      g([el(-4, 18, 16), fl(P.cream)]),
      g([star(-4, 18, 5), fl(P.navy)]),
      g([rc(-13, 0, 8, 80), rc(13, 0, 8, 80), fl(P.navyDeep, 80)]),
      g([rc(0, 0, 62, 82, 12), fl(P.gold), st(P.goldBright, 2)]),
      // Mâner telescopic
      g([rc(0, -62, 28, 7, 3), fl(P.navyDeep), st(P.gold, 1.5)]),
      g([path([[-10, -40], [-10, -62], [10, -62], [10, -40]]), st(P.goldLight, 4)]),
    ],
  },
  // Nisip auriu și faleză
  {
    nm: "BeachSand",
    shapes: [
      g([
        path([[-10, 192], [100, 186], [220, 190], [330, 184], [410, 188], [410, 250], [-10, 250]], true),
        fl(P.sand),
      ]),
      g([path([[-10, 192], [100, 186], [220, 190], [330, 184], [410, 188]], false), st(P.white, 3, 75)]),
    ],
  },
  // Valuri mari turcoaz / bleumarin cu spumă albă
  waveBand("WaveNear", 176, 5, 60, P.seaBlue, 1, 60, 0),
  waveBand("WaveMid", 160, 4, 70, P.navy3, -1, 45, 30),
  waveBand("WaveFar", 146, 3, 50, P.navy4, 1, 30, 60),
  // Pescăruși în zbor
  gull("Gull1", [90, 60], [220, 48], 0, 100),
  gull("Gull2", [150, 80], [250, 72], 8, 75),
  // Soare auriu radiant cu raze rotative
  {
    nm: "SunRays",
    p: [310, 136],
    r: k1([[0, 0], [T4, 360]], "linear"),
    shapes: [
      g([
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return line([Math.cos(a) * 36, Math.sin(a) * 36], [Math.cos(a) * 48, Math.sin(a) * 48]);
        }),
        st(P.yolkGlow, 3),
      ]),
    ],
  },
  {
    nm: "SunCore",
    p: [310, 136],
    shapes: [
      g([el(0, 0, 64), fl(P.yolk)]),
      g([el(0, 0, 96), fl(P.yolkGlow, 25)]),
    ],
  },
  // Cer la apus
  {
    nm: "SkyBackground",
    shapes: [g([rc(W / 2, H / 2, W, H), fl(P.navy)])],
  },
]);
