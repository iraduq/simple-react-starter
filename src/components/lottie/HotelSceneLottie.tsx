import LottiePlayer from "./LottiePlayer";
import { HOTEL_SCENE_BY_ID, SCENE_SPEEDS, type HotelSceneId } from "./sceneLottieData";

interface HotelSceneLottieProps {
  id: HotelSceneId;
  /** Viteza animației (ex: speed={3.5}). Implicit se ia din SCENE_SPEEDS[id]. */
  speed?: number;
  loop?: boolean;
  autoplay?: boolean;
  className?: string;
  playKey?: number | string;
}

/** Scenă animată lată (raport 5:3), în loop non-stop. */
export default function HotelSceneLottie({
  id,
  speed,
  loop = true,
  autoplay = true,
  className = "",
  playKey,
}: HotelSceneLottieProps) {
  const scene = HOTEL_SCENE_BY_ID[id];
  if (!scene) return null;

  const resolvedSpeed = speed ?? SCENE_SPEEDS[id] ?? scene.speed ?? 3.5;

  return (
    <LottiePlayer
      key={playKey !== undefined ? `${id}-${playKey}` : id}
      animationData={scene.animationData}
      speed={resolvedSpeed}
      loop={loop}
      autoplay={autoplay}
      className={`select-none pointer-events-none w-full aspect-[5/3] ${className}`}
    />
  );
}
