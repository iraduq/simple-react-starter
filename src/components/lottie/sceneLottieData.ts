import { sceneReceived } from "./scenes/sceneReceived";
import { sceneCooking } from "./scenes/sceneCooking";
import { sceneCourier } from "./scenes/sceneCourier";
import { sceneArrived } from "./scenes/sceneArrived";
import { sceneVacation } from "./scenes/sceneVacation";
import { sceneKeycard } from "./scenes/sceneKeycard";

export {
  sceneReceived,
  sceneCooking,
  sceneCourier,
  sceneArrived,
  sceneVacation,
  sceneKeycard,
};

export type HotelSceneId =
  | "scene-order-received"
  | "scene-cooking"
  | "scene-courier"
  | "scene-order-arrived"
  | "scene-vacation"
  | "scene-keycard";

/**
 * Variabilă de viteză pentru fiecare scenă în parte.
 * Poți schimba aici viteza implicită pentru oricare scenă (ex: 3.5, 2.5, 4.5)
 * sau o poți pasa direct ca prop: <HotelSceneLottie id="scene-cooking" speed={3.5} />
 */
export const SCENE_SPEEDS: Record<HotelSceneId, number> = {
  "scene-order-received": 3.5,
  "scene-cooking": 3.5,
  "scene-courier": 3.5,
  "scene-order-arrived": 3.5,
  "scene-vacation": 3.5,
  "scene-keycard": 3.5,
};

export interface HotelSceneMeta {
  id: HotelSceneId;
  title: string;
  description: string;
  whereToUse: string[];
  route: string;
  speed: number;
  animationData: Record<string, unknown>;
}

export const HOTEL_SCENES: HotelSceneMeta[] = [
  {
    id: "scene-order-received",
    title: "Comanda a fost primită",
    description: "Clopoțelul auriu-coral sună lin pe fundal piersică luminos, bonul comenzii plutește și sigiliul smarald confirmă preluarea.",
    whereToUse: ["Pasul 1 din urmărirea comenzii de room service", "Ecranul de după trimiterea comenzii"],
    route: "/comanda/:orderCode",
    speed: SCENE_SPEEDS["scene-order-received"],
    animationData: sceneReceived,
  },
  {
    id: "scene-cooking",
    title: "Se gătește",
    description: "Tigaia bucătarului se mișcă lin pe fundal verde-mentă și aruncă oul în aer, acesta se rotește 360° și aterizează deasupra flăcărilor.",
    whereToUse: ["Pasul 2 din urmărirea comenzii", "Pagina de mic dejun, cât comanda e în pregătire"],
    route: "/comanda/:orderCode",
    speed: SCENE_SPEEDS["scene-cooking"],
    animationData: sceneCooking,
  },
  {
    id: "scene-courier",
    title: "Comanda e pe drum",
    description: "Curierul cu cască galbenă și geacă turcoaz conduce scuterul roșu-coral pe un drum însorit cu dealuri verzi, în loop continuu.",
    whereToUse: ["Pasul 3 din urmărirea comenzii", "Bannerul cu comanda activă"],
    route: "/comanda/:orderCode",
    speed: SCENE_SPEEDS["scene-courier"],
    animationData: sceneCourier,
  },
  {
    id: "scene-order-arrived",
    title: "Comanda a ajuns",
    description: "Căruciorul rulează lin la ușa Suite 101 turcoaz, iar capacul mov-ametist se ridică eliberând abur cald din preparat.",
    whereToUse: ["Pasul 4 din urmărirea comenzii", "Mesajul de după livrare"],
    route: "/comanda/:orderCode",
    speed: SCENE_SPEEDS["scene-order-arrived"],
    animationData: sceneArrived,
  },
  {
    id: "scene-vacation",
    title: "Pleci în vacanță",
    description: "Valiza coral-roz înaintează pe plaja însorită lângă palmierul verde-smarald, valurile turcoaz și cerul aqua luminos.",
    whereToUse: ["Pagina de după plata rezervării", "Profilul oaspetelui fără rezervări"],
    route: "/booking-success",
    speed: SCENE_SPEEDS["scene-vacation"],
    animationData: sceneVacation,
  },
  {
    id: "scene-keycard",
    title: "Cardul deschide ușa",
    description: "Cardul VIP violet-magenta se apropie lin de yala inteligentă, emite unde verzi-smarald și coboară clanța ușii.",
    whereToUse: ["Check-in online, după ce oaspetele termină formularul", "Cardul cu PIN-ul camerei din profil"],
    route: "/checkin/:bookingCode",
    speed: SCENE_SPEEDS["scene-keycard"],
    animationData: sceneKeycard,
  },
];

export const HOTEL_SCENE_BY_ID = Object.fromEntries(HOTEL_SCENES.map((s) => [s.id, s])) as Record<
  HotelSceneId,
  HotelSceneMeta
>;

export const ORDER_TRACKER_SCENES: Array<{ id: HotelSceneId; step: string; label: string }> = [
  { id: "scene-order-received", step: "1", label: "Primită" },
  { id: "scene-cooking", step: "2", label: "Se gătește" },
  { id: "scene-courier", step: "3", label: "Pe drum" },
  { id: "scene-order-arrived", step: "4", label: "Livrată" },
];
