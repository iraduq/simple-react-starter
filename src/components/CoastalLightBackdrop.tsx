interface CoastalLightBackdropProps {
  idPrefix: string;
  flip?: boolean;
}

export default function CoastalLightBackdrop({
  idPrefix,
  flip = false,
}: CoastalLightBackdropProps) {
  const azureId = `${idPrefix}WaveAzure`;
  const deepSeaId = `${idPrefix}WaveDeepSea`;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
      {/* Subtle cool ocean-mist wash across the mid-section so the canvas feels fresh & coastal, never flat or yellowish */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-white via-[#f3f8ff]/85 to-white"
      />

      {/* Luminous coastal sky & Aegean azure watercolor glows — safely inside section away from top/bottom wave seams */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-[16%] ${
          flip ? "left-[-6%]" : "right-[-6%]"
        } w-[520px] h-[460px] rounded-full bg-[#38bdf8]/[0.16] blur-[125px] z-0`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-[44%] ${
          flip ? "right-[-8%]" : "left-[-8%]"
        } w-[560px] h-[480px] rounded-full bg-[#2563eb]/[0.10] blur-[135px] z-0`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[20%] ${
          flip ? "left-[-6%]" : "right-[-6%]"
        } w-[500px] h-[420px] rounded-full bg-[#0ea5e9]/[0.12] blur-[130px] z-0`}
      />

      {/* Flowing coastal azure & ocean-blue silk wave contours */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute inset-0 h-full w-full z-0 opacity-[0.46] ${
          flip ? "-scale-x-100" : ""
        }`}
      >
        <defs>
          <linearGradient id={azureId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
            <stop offset="48%" stopColor="#0284c7" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={deepSeaId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0" />
            <stop offset="52%" stopColor="#38bdf8" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-60,210 C280,110 580,310 920,195 C1180,105 1340,230 1500,165"
          stroke={`url(#${azureId})`}
          strokeWidth="1.6"
        />
        <path
          d="M-60,260 C300,160 600,360 940,245 C1200,155 1360,280 1500,215"
          stroke={`url(#${deepSeaId})`}
          strokeWidth="1.15"
        />
        <path
          d="M-60,640 C260,540 540,740 880,625 C1140,535 1320,660 1500,595"
          stroke={`url(#${deepSeaId})`}
          strokeWidth="1.45"
        />
        <path
          d="M-60,695 C280,595 560,795 900,680 C1160,590 1340,715 1500,650"
          stroke={`url(#${azureId})`}
          strokeWidth="1.1"
        />
      </svg>

      {/* Subtle coastal sky dot-grid accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.18]"
        style={{
          backgroundImage: "radial-gradient(#0284c7 1.1px, transparent 1.1px)",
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
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white via-white/85 to-transparent z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/85 to-transparent z-0"
      />
    </div>
  );
}
