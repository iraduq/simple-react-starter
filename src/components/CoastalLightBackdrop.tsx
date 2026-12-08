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
      {/* Soft sunlit champagne & coastal sky ambient watercolor glows */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-16 ${
          flip ? "left-[-6%]" : "right-[-6%]"
        } w-[520px] h-[520px] rounded-full bg-[#e2be70]/[0.14] blur-[130px] z-0`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-[34%] ${
          flip ? "right-[-10%]" : "left-[-10%]"
        } w-[560px] h-[500px] rounded-full bg-[#38bdf8]/[0.09] blur-[140px] z-0`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[14%] ${
          flip ? "left-[-8%]" : "right-[-8%]"
        } w-[520px] h-[480px] rounded-full bg-[#c69a3f]/[0.11] blur-[140px] z-0`}
      />

      {/* Flowing coastal silk wave contours across white canvas */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute inset-0 h-full w-full z-0 opacity-[0.44] ${
          flip ? "-scale-x-100" : ""
        }`}
      >
        <defs>
          <linearGradient id={goldId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#c69a3f" stopOpacity="0" />
            <stop offset="50%" stopColor="#c69a3f" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={seaId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
            <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#c69a3f" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-60,150 C280,50 580,250 920,135 C1180,45 1340,170 1500,105"
          stroke={`url(#${goldId})`}
          strokeWidth="1.6"
        />
        <path
          d="M-60,200 C300,100 600,300 940,185 C1200,95 1360,220 1500,155"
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
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.22]"
        style={{
          backgroundImage: "radial-gradient(#c69a3f 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          maskImage: flip
            ? "radial-gradient(ellipse 65% 45% at 12% 14%, black 0%, transparent 72%)"
            : "radial-gradient(ellipse 65% 45% at 88% 14%, black 0%, transparent 72%)",
          WebkitMaskImage: flip
            ? "radial-gradient(ellipse 65% 45% at 12% 14%, black 0%, transparent 72%)"
            : "radial-gradient(ellipse 65% 45% at 88% 14%, black 0%, transparent 72%)",
        }}
      />
    </>
  );
}
