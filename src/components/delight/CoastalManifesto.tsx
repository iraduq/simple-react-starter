import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { MOTION_CONFIG } from "../../lib/motionConfig";

interface WordToken {
  text: string;
  accent?: boolean;
}

const MANIFESTO_WORDS: WordToken[] = [
  { text: "Credem" },
  { text: "că" },
  { text: "adevăratul" },
  { text: "lux" },
  { text: "la" },
  { text: "mare" },
  { text: "înseamnă" },
  { text: "liniște,", accent: true },
  { text: "lumină", accent: true },
  { text: "naturală", accent: true },
  { text: "și" },
  { text: "libertatea" },
  { text: "de" },
  { text: "a" },
  { text: "ajunge" },
  { text: "direct" },
  { text: "în" },
  { text: "camera" },
  { text: "ta" },
  { text: "—" },
  { text: "fără" },
  { text: "cozi," },
  { text: "fără" },
  { text: "grabă," },
  { text: "la" },
  { text: "doar" },
  { text: "câțiva" },
  { text: "pași" },
  { text: "de" },
  { text: "valuri.", accent: true },
];

const HIGHLIGHTS = [
  { index: "01", label: "150 m până la plajă" },
  { index: "02", label: "Acces digital Smart Lock PIN" },
  { index: "03", label: "Check-in fără așteptare" },
];

function ManifestoWord({
  token,
  range,
  progress,
  reduced,
}: {
  token: WordToken;
  range: [number, number];
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  const y = useTransform(progress, range, [4, 0]);

  return (
    <span className="relative mr-[0.26em] inline-block">
      <motion.span
        style={reduced ? undefined : { opacity, y }}
        className={`inline-block will-change-transform ${
          token.accent ? "text-[#0284c7]" : "text-[#081c3b]"
        }`}
      >
        {token.text}
      </motion.span>
    </span>
  );
}

export default function CoastalManifesto() {
  const reduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.84", "end 0.52"],
  });

  const ruleScaleX = useTransform(scrollYProgress, [0.05, 0.95], [0, 1]);

  if (!MOTION_CONFIG.wordByWordManifesto) return null;

  const total = MANIFESTO_WORDS.length;

  return (
    <section
      ref={sectionRef}
      aria-label="Filosofia Hotel Radu"
      className="relative bg-white pt-16 sm:pt-24 pb-10 sm:pb-16 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="mx-auto max-w-[1040px]">
        {/* Eyebrow editorial */}
        <div className="mb-7 sm:mb-9 flex items-center gap-3">
          <span className="h-px w-8 bg-[#0284c7]" />
          <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#0369a1]">
            Filosofia Hotel Radu · Eforie Nord
          </span>
        </div>

        {/* Paragraf manifest — fiecare cuvânt se iluminează sincronizat cu scroll-ul */}
        <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.65rem,3.6vw,3.05rem)] font-bold leading-[1.28] tracking-[-0.03em] m-0">
          {MANIFESTO_WORDS.map((token, idx) => {
            const start = (idx / total) * 0.82;
            const end = Math.min(1, start + 0.18);
            return (
              <ManifestoWord
                key={`${token.text}-${idx}`}
                token={token}
                range={[start, end]}
                progress={scrollYProgress}
                reduced={reduced}
              />
            );
          })}
        </p>

        {/* Linie de orizont trasată 1:1 cu scroll-ul */}
        <div className="mt-10 sm:mt-14 h-px w-full bg-slate-200/75 overflow-hidden">
          <motion.div
            style={
              reduced
                ? { scaleX: 1, transformOrigin: "0% 50%" }
                : { scaleX: ruleScaleX, transformOrigin: "0% 50%" }
            }
            className="h-full w-full bg-gradient-to-r from-[#081c3b] via-[#0284c7] to-[#38bdf8]"
          />
        </div>

        {/* Rând discret de repere + semnătură Caveat */}
        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.index}
                className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#0f2950]"
              >
                <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                  {item.index}
                </span>
                <span className="text-slate-600 font-medium">{item.label}</span>
              </div>
            ))}
          </div>

          <span
            className="text-[22px] sm:text-[24px] leading-none text-[#0f2950]/85 -rotate-1 self-start sm:self-auto"
            style={{ fontFamily: "'Caveat', cursive", fontWeight: 600 }}
          >
            Te așteptăm pe malul mării — Hotel Radu
          </span>
        </div>
      </div>
    </section>
  );
}
