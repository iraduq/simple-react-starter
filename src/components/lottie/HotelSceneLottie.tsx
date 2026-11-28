import LottiePlayer from "./LottiePlayer";
import { HOTEL_SCENE_BY_ID, type HotelSceneId } from "./sceneLottieData";

interface HotelSceneLottieProps {
  id: HotelSceneId;
  loop?: boolean;
  autoplay?: boolean;
  className?: string;
  playKey?: number | string;
}

/** Scenă animată lată (raport 5:3). Lățimea o dă containerul. */
export default function HotelSceneLottie({
  id,
  loop = true,
  autoplay = true,
  className = "",
  playKey,
}: HotelSceneLottieProps) {
  const scene = HOTEL_SCENE_BY_ID[id];
  if (!scene) return null;

  return (
    <LottiePlayer
      key={playKey !== undefined ? `${id}-${playKey}` : id}
      animationData={scene.animationData}
      loop={loop}
      autoplay={autoplay}
      className={`select-none pointer-events-none w-full aspect-[5/3] ${className}`}
    />
  );
}
