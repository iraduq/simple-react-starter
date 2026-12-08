import { GlobalRegistrator } from "@happy-dom/global-registrator";

// Un singur DOM pentru toată suita; testele existente importă și ele acest fișier.
if (!GlobalRegistrator.isRegistered) {
  GlobalRegistrator.register({ url: "http://localhost:5173/" });
}
