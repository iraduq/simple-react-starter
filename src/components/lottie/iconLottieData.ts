import { iconBed, iconBell, iconDoor, iconKeycard } from "./icons/iconsSetA";
import { iconCloche, iconCocktail, iconCoffee, iconSpa, iconUmbrella, iconWaves, iconWifi } from "./icons/iconsSetB";
import { iconCalendar, iconCar, iconStars, iconSuitcase } from "./icons/iconsSetC";
import { iconCleaning, iconCompass, iconCrown, iconPin, iconSun } from "./icons/iconsSetD";

export type HotelIconId =
  | "icon-bell"
  | "icon-keycard"
  | "icon-door"
  | "icon-bed"
  | "icon-waves"
  | "icon-umbrella"
  | "icon-cocktail"
  | "icon-coffee"
  | "icon-cloche"
  | "icon-spa"
  | "icon-wifi"
  | "icon-car"
  | "icon-stars"
  | "icon-calendar"
  | "icon-suitcase"
  | "icon-pin"
  | "icon-compass"
  | "icon-crown"
  | "icon-sun"
  | "icon-cleaning";

/**
 * Variabilă de viteză pentru fiecare iconiță în parte.
 * Poți schimba aici viteza pentru oricare iconiță (ex: 3.5, 2.0, 5.0)
 * sau o poți trimite direct ca prop: <HotelIconLottie id="icon-car" speed={3.5} />
 */
export const ICON_SPEEDS: Record<HotelIconId, number> = {
  "icon-bell": 3.5,
  "icon-keycard": 3.5,
  "icon-door": 3.5,
  "icon-bed": 3.5,
  "icon-waves": 3.5,
  "icon-umbrella": 3.5,
  "icon-cocktail": 3.5,
  "icon-coffee": 3.5,
  "icon-cloche": 3.5,
  "icon-spa": 3.5,
  "icon-wifi": 3.5,
  "icon-car": 3.5,
  "icon-stars": 3.5,
  "icon-calendar": 3.5,
  "icon-suitcase": 3.5,
  "icon-pin": 3.5,
  "icon-compass": 3.5,
  "icon-crown": 3.5,
  "icon-sun": 3.5,
  "icon-cleaning": 3.5,
};

export interface HotelIconMeta {
  id: HotelIconId;
  title: string;
  whereToUse: string;
  speed: number;
  bgTint: string;
  animationData: Record<string, unknown>;
}

export const HOTEL_ICONS: HotelIconMeta[] = [
  { id: "icon-bell", title: "Clopoțel de recepție", whereToUse: "Contact, butonul de chat, notificări de la recepție", speed: ICON_SPEEDS["icon-bell"], bgTint: "bg-[#fff7ed]", animationData: iconBell },
  { id: "icon-keycard", title: "Card de cameră", whereToUse: "Check-in online, PIN-ul camerei, cardul din profil", speed: ICON_SPEEDS["icon-keycard"], bgTint: "bg-[#f5f3ff]", animationData: iconKeycard },
  { id: "icon-door", title: "Ușa camerei", whereToUse: "Camerele, statusul camerei la housekeeping", speed: ICON_SPEEDS["icon-door"], bgTint: "bg-[#ecfeff]", animationData: iconDoor },
  { id: "icon-bed", title: "Pat", whereToUse: "Lista de camere, numărul de paturi, pagina camerei", speed: ICON_SPEEDS["icon-bed"], bgTint: "bg-[#fdf2f8]", animationData: iconBed },
  { id: "icon-waves", title: "Marea", whereToUse: "Facilități, vederea la mare, pagina de locații", speed: ICON_SPEEDS["icon-waves"], bgTint: "bg-[#ecfeff]", animationData: iconWaves },
  { id: "icon-umbrella", title: "Umbrelă de plajă", whereToUse: "Plaja privată, facilități, ofertele de vară", speed: ICON_SPEEDS["icon-umbrella"], bgTint: "bg-[#fff7ed]", animationData: iconUmbrella },
  { id: "icon-cocktail", title: "Cocktail", whereToUse: "Meniul barului, room service, happy hour", speed: ICON_SPEEDS["icon-cocktail"], bgTint: "bg-[#fdf2f8]", animationData: iconCocktail },
  { id: "icon-coffee", title: "Cafea", whereToUse: "Mic dejun, meniul de dimineață, extra la rezervare", speed: ICON_SPEEDS["icon-coffee"], bgTint: "bg-[#fff7ed]", animationData: iconCoffee },
  { id: "icon-cloche", title: "Room service", whereToUse: "Butonul de comandă, meniul digital, comanda activă", speed: ICON_SPEEDS["icon-cloche"], bgTint: "bg-[#f5f3ff]", animationData: iconCloche },
  { id: "icon-spa", title: "Spa", whereToUse: "Facilitățile spa, pachetele de relaxare", speed: ICON_SPEEDS["icon-spa"], bgTint: "bg-[#fdf2f8]", animationData: iconSpa },
  { id: "icon-wifi", title: "Wi-Fi", whereToUse: "Datele de Wi-Fi, cardul de check-in", speed: ICON_SPEEDS["icon-wifi"], bgTint: "bg-[#f0fdf4]", animationData: iconWifi },
  { id: "icon-car", title: "Parcare", whereToUse: "Parcarea, indicații de drum, contact", speed: ICON_SPEEDS["icon-car"], bgTint: "bg-[#fff1f2]", animationData: iconCar },
  { id: "icon-stars", title: "Cele trei stele", whereToUse: "Recenzii, rating, secțiunea Despre noi", speed: ICON_SPEEDS["icon-stars"], bgTint: "bg-[#fefce8]", animationData: iconStars },
  { id: "icon-calendar", title: "Rezervare", whereToUse: "Bara de căutare, disponibilitate, confirmarea rezervării", speed: ICON_SPEEDS["icon-calendar"], bgTint: "bg-[#f0fdf4]", animationData: iconCalendar },
  { id: "icon-suitcase", title: "Valiză", whereToUse: "Rezervările mele, check-out, transfer", speed: ICON_SPEEDS["icon-suitcase"], bgTint: "bg-[#ecfeff]", animationData: iconSuitcase },
  { id: "icon-pin", title: "Locație", whereToUse: "Harta, pagina de locații, contact", speed: ICON_SPEEDS["icon-pin"], bgTint: "bg-[#fff1f2]", animationData: iconPin },
  { id: "icon-compass", title: "Busolă", whereToUse: "Ghidul local, pagina 404, explorarea zonei", speed: ICON_SPEEDS["icon-compass"], bgTint: "bg-[#ecfeff]", animationData: iconCompass },
  { id: "icon-crown", title: "Coroană VIP", whereToUse: "Programul de fidelitate, reducerile VIP", speed: ICON_SPEEDS["icon-crown"], bgTint: "bg-[#fefce8]", animationData: iconCrown },
  { id: "icon-sun", title: "Soare", whereToUse: "Vremea în Mamaia, ofertele de vară", speed: ICON_SPEEDS["icon-sun"], bgTint: "bg-[#fff7ed]", animationData: iconSun },
  { id: "icon-cleaning", title: "Curățenie", whereToUse: "Housekeeping, camera curată, cererile de curățenie", speed: ICON_SPEEDS["icon-cleaning"], bgTint: "bg-[#f0fdf4]", animationData: iconCleaning },
];

export const HOTEL_ICON_BY_ID = Object.fromEntries(
  HOTEL_ICONS.map((i) => [i.id, i]),
) as Record<HotelIconId, HotelIconMeta>;
