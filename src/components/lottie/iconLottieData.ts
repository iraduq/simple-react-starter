/**
 * Catalogul celor 20 de iconițe animate Hotel Radu (120x120),
 * cu paletă bogată și mișcare continuă pe toate cadrele.
 */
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

export interface HotelIconMeta {
  id: HotelIconId;
  title: string;
  whereToUse: string;
  animationData: Record<string, unknown>;
}

export const HOTEL_ICONS: HotelIconMeta[] = [
  { id: "icon-bell", title: "Clopoțel de recepție", whereToUse: "Contact, butonul de chat, notificări de la recepție", animationData: iconBell },
  { id: "icon-keycard", title: "Card de cameră", whereToUse: "Check-in online, PIN-ul camerei, cardul din profil", animationData: iconKeycard },
  { id: "icon-door", title: "Ușa camerei", whereToUse: "Camerele, statusul camerei la housekeeping", animationData: iconDoor },
  { id: "icon-bed", title: "Pat", whereToUse: "Lista de camere, numărul de paturi, pagina camerei", animationData: iconBed },
  { id: "icon-waves", title: "Marea", whereToUse: "Facilități, vederea la mare, pagina de locații", animationData: iconWaves },
  { id: "icon-umbrella", title: "Umbrelă de plajă", whereToUse: "Plaja privată, facilități, ofertele de vară", animationData: iconUmbrella },
  { id: "icon-cocktail", title: "Cocktail", whereToUse: "Meniul barului, room service, happy hour", animationData: iconCocktail },
  { id: "icon-coffee", title: "Cafea", whereToUse: "Mic dejun, meniul de dimineață, extra la rezervare", animationData: iconCoffee },
  { id: "icon-cloche", title: "Room service", whereToUse: "Butonul de comandă, meniul digital, comanda activă", animationData: iconCloche },
  { id: "icon-spa", title: "Spa", whereToUse: "Facilitățile spa, pachetele de relaxare", animationData: iconSpa },
  { id: "icon-wifi", title: "Wi-Fi", whereToUse: "Datele de Wi-Fi, cardul de check-in", animationData: iconWifi },
  { id: "icon-car", title: "Parcare", whereToUse: "Parcarea, indicații de drum, contact", animationData: iconCar },
  { id: "icon-stars", title: "Cele trei stele", whereToUse: "Recenzii, rating, secțiunea Despre noi", animationData: iconStars },
  { id: "icon-calendar", title: "Rezervare", whereToUse: "Bara de căutare, disponibilitate, confirmarea rezervării", animationData: iconCalendar },
  { id: "icon-suitcase", title: "Valiză", whereToUse: "Rezervările mele, check-out, transfer", animationData: iconSuitcase },
  { id: "icon-pin", title: "Locație", whereToUse: "Harta, pagina de locații, contact", animationData: iconPin },
  { id: "icon-compass", title: "Busolă", whereToUse: "Ghidul local, pagina 404, explorarea zonei", animationData: iconCompass },
  { id: "icon-crown", title: "Coroană VIP", whereToUse: "Programul de fidelitate, reducerile VIP", animationData: iconCrown },
  { id: "icon-sun", title: "Soare", whereToUse: "Vremea în Mamaia, ofertele de vară", animationData: iconSun },
  { id: "icon-cleaning", title: "Curățenie", whereToUse: "Housekeeping, camera curată, cererile de curățenie", animationData: iconCleaning },
];

export const HOTEL_ICON_BY_ID = Object.fromEntries(
  HOTEL_ICONS.map((i) => [i.id, i]),
) as Record<HotelIconId, HotelIconMeta>;
