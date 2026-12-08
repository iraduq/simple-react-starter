interface CoastalLightBackdropProps {
  idPrefix: string;
  flip?: boolean;
}

export default function CoastalLightBackdrop({
  idPrefix,
  flip = false,
}: CoastalLightBackdropProps) {
  const goldId = `${idPrefix}WaveGold`;
  const seaId = `${idPrefix}WaveSea`;

  return (
    <>
      {/* Soft sunlit champagne & coastal sky watercolor glows — kept safely inside section away from top/bottom wave seams */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-[18%] ${
          flip ? "left-[-8%]" : "right-[-8%]"
        } w-[460px] h-[420px] rounded-full bg-[#e2be70]/[0.09] blur-[130px] z-0`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-[42%] ${
          flip ? "right-[-10%]" : "left-[-10%]"
        } w-[500px] h-[440px] rounded-full bg-[#38bdf8]/[0.07] blur-[140px] z-0`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[22%] ${
          flip ? "left-[-8%]" : "right-[-8%]"
        } w-[460px] h-[400px] rounded-full bg-[#c69a3f]/[0.08] blur-[140px] z-0`}
      />

      {/* Flowing coastal silk wave contours across white canvas */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute inset-0 h-full w-full z-0 opacity-[0.42] ${
          flip ? "-scale-x-100" : ""
        }`}
      >
        <defs>
          <linearGradient id={goldId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#c69a3f" stopOpacity="0" />
            <stop offset="50%" stopColor="#c69a3f" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={seaId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
            <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#c69a3f" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-60,210 C280,110 580,310 920,195 C1180,105 1340,230 1500,165"
          stroke={`url(#${goldId})`}
          strokeWidth="1.6"
        />
        <path
          d="M-60,260 C300,160 600,360 940,245 C1200,155 1360,280 1500,215"
          stroke={`url(#${seaId})`}
          strokeWidth="1.1"
        />
        <path
          d="M-60,640 C260,540 540,740 880,625 C1140,535 1320,660 1500,595"
          stroke={`url(#${seaId})`}
          strokeWidth="1.4"
        />
        <path
          d="M-60,695 C280,595 560,795 900,680 C1160,590 1340,715 1500,650"
          stroke={`url(#${goldId})`}
          strokeWidth="1.1"
        />
      </svg>

      {/* Subtle warm sand dot-grid accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.2]"
        style={{
          backgroundImage: "radial-gradient(#c69a3f 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          maskImage: flip
            ? "radial-gradient(ellipse 55% 38% at 15% 28%, black 0%, transparent 72%)"
            : "radial-gradient(ellipse 55% 38% at 85% 28%, black 0%, transparent 72%)",
          WebkitMaskImage: flip
            ? "radial-gradient(ellipse 55% 38% at 15% 28%, black 0%, transparent 72%)"
            : "radial-gradient(ellipse 55% 38% at 85% 28%, black 0%, transparent 72%)",
        }}
      />

      {/* Pure-white top & bottom seam guards — guarantees 100% seamless transition with WaveDividers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white via-white/80 to-transparent z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/80 to-transparent z-0"
      />
    </>
  );
}
