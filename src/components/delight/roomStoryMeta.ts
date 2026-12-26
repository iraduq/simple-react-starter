import type { DisplayRoom } from "../../types/roomsPage";

export interface RoomStoryMeta {
  tag: string;
  accent: "waves" | "heart" | "sun" | "sparkle";
}

const FALLBACK_TAGS: RoomStoryMeta[] = [
  { tag: "Ideală pentru 2 prieteni", accent: "waves" },
  { tag: "Escapadă romantică", accent: "heart" },
  { tag: "Preferata familiilor", accent: "sun" },
];

export function getRoomStoryMeta(
  room: DisplayRoom,
  index: number,
  usedTags: Set<string>,
): RoomStoryMeta {
  const haystack = `${room.title} ${room.category} ${room.badge ?? ""}`.toLowerCase();

  let candidate: RoomStoryMeta;
  if (/famil|copii/.test(haystack) || room.guests >= 4) {
    candidate = { tag: "Preferata familiilor", accent: "sun" };
  } else if (/suit|panoram|vip|penthouse|apart/.test(haystack)) {
    candidate = { tag: "Răsfăț panoramic la mare", accent: "sparkle" };
  } else if (/deluxe|king|double|dubl/.test(haystack)) {
    candidate = { tag: "Escapadă romantică", accent: "heart" };
  } else if (/twin|standard|confort|single/.test(haystack)) {
    candidate = { tag: "Ideală pentru 2 prieteni", accent: "waves" };
  } else {
    candidate = FALLBACK_TAGS[index % FALLBACK_TAGS.length];
  }

  if (usedTags.has(candidate.tag)) {
    const alt = FALLBACK_TAGS.find((f) => !usedTags.has(f.tag)) ?? {
      tag: "Alegere populară vara asta",
      accent: "sparkle" as const,
    };
    usedTags.add(alt.tag);
    return alt;
  }

  usedTags.add(candidate.tag);
  return candidate;
}
