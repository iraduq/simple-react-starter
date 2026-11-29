import { useEffect, useRef, type CSSProperties } from "react";
import type { AnimationItem } from "lottie-web";

export interface LottiePlayerProps {
  animationData: Record<string, unknown>;
  loop?: boolean | number;
  autoplay?: boolean;
  /**
   * Viteza animației (ex: speed={3.5}).
   * Valoarea 3.5 este calibrată pentru o mișcare lină, relaxată (~5 secunde per ciclu).
   * Valori mai mici (ex: 1.5, 2) o fac și mai lentă; valori mai mari (ex: 5, 7) o accelerează.
   */
  speed?: number;
  className?: string;
  style?: CSSProperties;
}

export default function LottiePlayer({
  animationData,
  loop = true,
  autoplay = true,
  speed = 3.5,
  className = "",
  style,
}: LottiePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !animationData) return;

    let cancelled = false;

    void import("lottie-web").then((mod) => {
      if (cancelled || !containerRef.current) return;
      const lottie = mod.default ?? mod;
      containerRef.current.innerHTML = "";
      const clonedData = JSON.parse(JSON.stringify(animationData)) as Record<string, unknown>;

      const anim = lottie.loadAnimation({
        container: containerRef.current,
        renderer: "svg",
        loop: loop ?? true,
        autoplay: false,
        animationData: clonedData,
        rendererSettings: {
          preserveAspectRatio: "xMidYMid meet",
          progressiveLoad: false,
        },
      });

      const effectiveRate = Math.max(0.08, (speed / 3.5) * 0.85);
      anim.setSpeed(effectiveRate);
      if (autoplay) {
        anim.goToAndPlay(0, true);
      } else {
        anim.goToAndStop(0, true);
      }
      animRef.current = anim;
    });

    return () => {
      cancelled = true;
      animRef.current?.destroy();
      animRef.current = null;
    };
  }, [animationData, loop, autoplay, speed]);

  return <div ref={containerRef} className={className} style={style} />;
}
