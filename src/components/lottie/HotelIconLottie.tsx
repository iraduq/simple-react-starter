import LottiePlayer from "./LottiePlayer";
import { HOTEL_ICON_BY_ID, type HotelIconId } from "./iconLottieData";

interface HotelIconLottieProps {
  id: HotelIconId;
  size?: number;
  loop?: boolean;
  autoplay?: boolean;
  className?: string;
  playKey?: number | string;
}

/** Iconiță animată Hotel Radu, pătrată. */
export default function HotelIconLottie({
  id,
  size = 64,
  loop = true,
  autoplay = true,
  className = "",
  playKey,
}: HotelIconLottieProps) {
  const icon = HOTEL_ICON_BY_ID[id];
  if (!icon) return null;

  return (
    <LottiePlayer
      key={playKey !== undefined ? `${id}-${playKey}` : id}
      animationData={icon.animationData}
      loop={loop}
      autoplay={autoplay}
      className={`select-none pointer-events-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
