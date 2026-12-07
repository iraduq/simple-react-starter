interface WaveDividerProps {
  /** Fill color of the NEXT section below this divider */
  to: "white" | "dark";
  /** Shape variation so consecutive waves feel natural and organic */
  variant?: "a" | "b" | "c";
  /** Optional subtle champagne-gold crest accent line */
  goldAccent?: boolean;
}

const PATHS = {
  a: {
    back: "M0,48 C220,108 420,4 660,52 C880,96 1060,26 1200,56 L1200,120 L0,120 Z",
    mid: "M0,74 C240,18 480,106 740,60 C940,24 1090,82 1200,48 L1200,120 L0,120 Z",
    front: "M0,84 C200,32 420,108 680,72 C900,42 1060,94 1200,62 L1200,120 L0,120 Z",
    crest: "M0,84 C200,32 420,108 680,72 C900,42 1060,94 1200,62",
  },
  b: {
    back: "M0,62 C260,10 520,104 800,50 C980,16 1110,68 1200,44 L1200,120 L0,120 Z",
    mid: "M0,46 C220,96 460,24 720,76 C940,116 1090,40 1200,72 L1200,120 L0,120 Z",
    front: "M0,66 C260,112 520,28 790,74 C980,106 1110,54 1200,78 L1200,120 L0,120 Z",
    crest: "M0,66 C260,112 520,28 790,74 C980,106 1110,54 1200,78",
  },
  c: {
    back: "M0,70 C280,16 540,98 840,42 C1020,10 1120,56 1200,38 L1200,120 L0,120 Z",
    mid: "M0,52 C240,102 520,20 820,70 C1000,100 1120,48 1200,68 L1200,120 L0,120 Z",
    front: "M0,78 C240,26 520,104 820,58 C1000,30 1120,78 1200,54 L1200,120 L0,120 Z",
    crest: "M0,78 C240,26 520,104 820,58 C1000,30 1120,78 1200,54",
  },
};

export default function WaveDivider({
  to,
  variant = "a",
  goldAccent = true,
}: WaveDividerProps) {
  const fill = to === "white" ? "#ffffff" : "#081c3b";
  const p = PATHS[variant];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 w-full overflow-hidden leading-none z-20 translate-y-[1px]"
    >
      <svg
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        className="relative block w-full h-[54px] sm:h-[74px] lg:h-[96px]"
      >
        <path d={p.back} fill={fill} fillOpacity="0.22" />
        <path d={p.mid} fill={fill} fillOpacity="0.48" />
        <path d={p.front} fill={fill} />
        {goldAccent && (
          <path
            d={p.crest}
            fill="none"
            stroke="#c69a3f"
            strokeOpacity="0.38"
            strokeWidth="1.4"
          />
        )}
      </svg>
    </div>
  );
}
