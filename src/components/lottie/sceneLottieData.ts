/**
 * Scene animate Lottie (raport 5:3, 400x240) pentru Hotel Radu:
 * - Primită (clopoțel recepție, bon comandă, sigiliu stele)
 * - Se gătește (tigaia aruncă oul, oul se întoarce la 360°, flăcări, abur)
 * - Pe drum (curier dedicat pe scuter, roți învârtite, drum și stâlpi în mers continuu)
 * - Livrată (cărucior room service la ușa Suite 101, ridicare cloche, mâncare caldă)
 * - Pleci în vacanță (valiză pe faleză, valuri marine, soare radiant, pescăruși)
 * - Cardul deschide ușa (smart lock, card contactless RFID, led verde, clanță)
 */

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

export interface HotelSceneMeta {
  id: HotelSceneId;
  title: string;
  description: string;
  whereToUse: string[];
  route: string;
  animationData: Record<string, unknown>;
}

export const HOTEL_SCENES: HotelSceneMeta[] = [
  {
    id: "scene-order-received",
    title: "Comanda a fost primită",
    description: "Clopoțelul auriu sună dinamic, bonul fiscal se derulează cu detaliile comenzii și se aplică sigiliul cu 5 stele.",
    whereToUse: ["Pasul 1 din urmărirea comenzii de room service", "Ecranul de după trimiterea comenzii"],
    route: "/comanda/:orderCode",
    animationData: sceneReceived,
  },
  {
    id: "scene-cooking",
    title: "Se gătește",
    description: "Tigaia bucătarului se mișcă energic și aruncă oul în aer, acesta se întoarce la 360° și aterizează înapoi pe flăcările vii.",
    whereToUse: ["Pasul 2 din urmărirea comenzii", "Pagina de mic dejun, cât comanda e în pregătire"],
    route: "/comanda/:orderCode",
    animationData: sceneCooking,
  },
  {
    id: "scene-courier",
    title: "Comanda e pe drum",
    description: "Curierul Hotel Radu pe scuter traversează noaptea în viteză, cu roțile învârtite continuu, far aprins și drum în defilare.",
    whereToUse: ["Pasul 3 din urmărirea comenzii", "Bannerul cu comanda activă"],
    route: "/comanda/:orderCode",
    animationData: sceneCourier,
  },
  {
    id: "scene-order-arrived",
    title: "Comanda a ajuns",
    description: "Căruciorul sosește la ușa Suite 101, capacul argintiu se ridică eliberând abur cald, iar ușa se descuie.",
    whereToUse: ["Pasul 4 din urmărirea comenzii", "Mesajul de după livrare"],
    route: "/comanda/:orderCode",
    animationData: sceneArrived,
  },
  {
    id: "scene-vacation",
    title: "Pleci în vacanță",
    description: "Valiza înaintează pe faleza mării, valurile azurii se sparg în spumă, soarele strălucește și pescărușii zboară.",
    whereToUse: ["Pagina de după plata rezervării", "Profilul oaspetelui fără rezervări"],
    route: "/booking-success",
    animationData: sceneVacation,
  },
  {
    id: "scene-keycard",
    title: "Cardul deschide ușa",
    description: "Cardul contactless Hotel Radu atinge yala digitală, senzorul emite impulsuri RFID, ledul devine verde și clanța coboară.",
    whereToUse: ["Check-in online, după ce oaspetele termină formularul", "Cardul cu PIN-ul camerei din profil"],
    route: "/checkin/:bookingCode",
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
