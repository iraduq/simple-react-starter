import { GlobalRegistrator } from "@happy-dom/global-registrator";

// Un singur DOM pentru toată suita; testele existente importă și ele acest fișier.
if (!GlobalRegistrator.isRegistered) {
  GlobalRegistrator.register({ url: "http://localhost:5173/" });
}

// happy-dom nu are canvas, iar lottie-web îl cere încă de la import.
HTMLCanvasElement.prototype.getContext = (() =>
  new Proxy({}, { get: () => () => {}, set: () => true })) as unknown as HTMLCanvasElement["getContext"];
// Animațiile native din happy-dom aruncă erori la anulare; fără ele framer-motion animează din JS.
delete (Element.prototype as { animate?: unknown }).animate;
