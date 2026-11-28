import LottiePlayer from "./LottiePlayer";
import { HOTEL_ICON_BY_ID, ICON_SPEEDS, type HotelIconId } from "./iconLottieData";

interface HotelIconLottieProps {
  id: HotelIconId;
  size?: number;
  /** Viteza animației (ex: speed={3.5}). Implicit se ia din ICON_SPEEDS[id]. */
  speed?: number;
  loop?: boolean;
  autoplay?: boolean;
  className?: string;
  playKey?: number | string;
}

/** Iconiță animată pătrată, în loop non-stop. */
export default function HotelIconLottie({
  id,
  size = 64,
  speed,
  loop = true,
  autoplay = true,
  className = "",
  playKey,
}: HotelIconLottieProps) {
  const icon = HOTEL_ICON_BY_ID[id];
  if (!icon) return null;

  const resolvedSpeed = speed ?? ICON_SPEEDS[id] ?? icon.speed ?? 3.5;

  return (
    <LottiePlayer
      key={playKey !== undefined ? `${id}-${playKey}` : id}
      animationData={icon.animationData}
      speed={resolvedSpeed}
      loop={loop}
      autoplay={autoplay}
      className={`select-none pointer-events-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
