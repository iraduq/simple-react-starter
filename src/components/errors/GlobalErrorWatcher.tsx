import { useEffect, useRef } from "react";
import { useToast } from "../Toast";
import { humanizeError, isChunkLoadError } from "../../lib/errorMessages";

/** Captures uncaught runtime errors and unhandled promise rejections and surfaces human Romanian feedback */
export default function GlobalErrorWatcher() {
  const { toast } = useToast();
  const lastShownAtRef = useRef<number>(0);

  useEffect(() => {
    const notifySafely = (raw: unknown) => {
      const now = Date.now();
      if (now - lastShownAtRef.current < 4000) return;
      lastShownAtRef.current = now;

      if (isChunkLoadError(raw)) {
        toast(
          "Aplicația a fost actualizată recent. Reîncarcă pagina pentru a continua.",
          "info",
          {
            title: "Există o versiune nouă a site-ului",
            persistent: true,
            action: {
              label: "Reîncarcă",
              onClick: () => window.location.reload(),
            },
          },
        );
        return;
      }

      const h = humanizeError(raw, "general");
      toast(h.message, h.kind === "offline" ? "warning" : "error", {
        title: h.title,
        duration: 5500,
      });
    };

    const onWindowError = (event: ErrorEvent) => {
      // Ignore benign ResizeObserver browser noise
      if (typeof event.message === "string" && /ResizeObserver loop/i.test(event.message)) {
        return;
      }
      notifySafely(event.error ?? event.message);
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      notifySafely(event.reason);
    };

    window.addEventListener("error", onWindowError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    return () => {
      window.removeEventListener("error", onWindowError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, [toast]);

  return null;
}
