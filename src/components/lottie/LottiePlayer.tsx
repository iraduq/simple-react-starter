import { useEffect, useRef, type CSSProperties } from "react";
import lottie, { type AnimationItem } from "lottie-web";

export interface LottiePlayerProps {
  animationData: Record<string, unknown>;
  loop?: boolean | number;
  autoplay?: boolean;
  speed?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Player Lottie bazat direct pe lottie-web (renderer SVG).
 * Pornește întotdeauna animația când autoplay=true, chiar dacă Windows are
 * activat prefers-reduced-motion, și clonează datele JSON pentru a evita mutațiile interne.
 */
export default function LottiePlayer({
  animationData,
  loop = true,
  autoplay = true,
  speed = 1,
  className = "",
  style,
}: LottiePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !animationData) return;

    container.innerHTML = "";
    const clonedData = JSON.parse(JSON.stringify(animationData)) as Record<string, unknown>;

    const anim = lottie.loadAnimation({
      container,
      renderer: "svg",
      loop,
      autoplay: false,
      animationData: clonedData,
      rendererSettings: {
        preserveAspectRatio: "xMidYMid meet",
        progressiveLoad: false,
      },
    });

    anim.setSpeed(speed);
    if (autoplay) {
      anim.goToAndPlay(0, true);
    } else {
      anim.goToAndStop(0, true);
    }
    animRef.current = anim;

    return () => {
      anim.destroy();
      animRef.current = null;
    };
  }, [animationData, loop, autoplay, speed]);

  return <div ref={containerRef} className={className} style={style} />;
}
