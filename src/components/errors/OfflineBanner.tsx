import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WifiOff, RefreshCw } from "lucide-react";
import { useToast } from "../Toast";

/** Permanent discreet offline banner that disappears automatically once back online */
export default function OfflineBanner() {
  const { toast } = useToast();
  const reducedMotion = useReducedMotion();
  const [offline, setOffline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine === false : false,
  );

  useEffect(() => {
    const onOffline = () => setOffline(true);
    const onOnline = () => {
      setOffline(false);
      toast("Conexiunea la internet a revenit.", "success", {
        title: "Din nou online",
        duration: 3000,
      });
    };

    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, [toast]);

  return (
    <AnimatePresence>
      {offline && (
        <motion.div
          role="alert"
          aria-live="assertive"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.2 }}
          className="fixed inset-x-0 top-0 z-[9995] bg-[#0f2950] text-white border-b border-sky-400/30 shadow-lg"
        >
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[12.5px]">
            <div className="flex items-center gap-2 min-w-0">
              <WifiOff size={15} className="shrink-0 text-amber-300" aria-hidden="true" />
              <span className="font-semibold">
                Nu ai conexiune la internet. Pagina se va actualiza automat când revii online.
              </span>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1 text-[11.5px] font-bold text-white hover:bg-white/20 transition cursor-pointer shrink-0"
            >
              <RefreshCw size={12} />
              Reîncearcă
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
