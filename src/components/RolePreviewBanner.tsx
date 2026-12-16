import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FlaskConical, Loader2, RotateCcw } from "lucide-react";
import {
  getActiveRolePreview,
  onRolePreviewChange,
  restoreOriginalAdmin,
  setActiveRolePreview,
  type StoredRolePreview,
} from "../lib/rolePreview";
import { ApiError } from "../lib/api";
import { onSessionChange } from "../lib/auth";
import { hasStoredAuth } from "../lib/session";
import { humanizeError } from "../lib/errorMessages";
import { useToast } from "./Toast";

/**
 * Bară discretă fixată în colțul din stânga-jos cât timp un administrator testează
 * aplicația cu un alt rol de pe pagina /test, oferind revenire instant la Admin.
 */
export default function RolePreviewBanner() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [preview, setPreview] = useState<StoredRolePreview | null>(() =>
    getActiveRolePreview(),
  );
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    const sync = () => {
      if (!hasStoredAuth()) {
        setPreview(null);
        return;
      }
      setPreview(getActiveRolePreview());
    };
    const offPreview = onRolePreviewChange(sync);
    const offSession = onSessionChange(sync);
    return () => {
      offPreview();
      offSession();
    };
  }, []);

  if (!preview) return null;

  const handleRestore = async () => {
    setRestoring(true);
    try {
      await restoreOriginalAdmin();
      toast("Ai revenit pe contul tău de administrator.", "success", {
        title: "Sesiune Admin restaurată",
      });
      navigate("/test");
    } catch (err: unknown) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setActiveRolePreview(null);
      }
      toast(humanizeError(err, "admin").message, "error");
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[8500] max-w-[calc(100vw-2rem)] rounded-2xl border border-sky-400/35 bg-[#081c3b]/95 px-3.5 py-2.5 text-white shadow-[0_18px_48px_-14px_rgba(4,16,36,0.75)] backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
        <span className="inline-flex items-center gap-1.5 font-bold text-sky-200">
          <FlaskConical size={14} className="text-sky-300 shrink-0" />
          <span>Mod test:</span>
          <strong className="text-white">{preview.label}</strong>
        </span>

        <div className="flex items-center gap-1.5">
          <Link
            to="/test"
            className="inline-flex items-center rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-[11.5px] font-bold text-white hover:bg-white/20 transition no-underline"
          >
            Schimbă rol
          </Link>
          <button
            type="button"
            disabled={restoring}
            onClick={() => void handleRestore()}
            className="inline-flex items-center gap-1 rounded-lg border-none bg-[#0284c7] px-2.5 py-1 text-[11.5px] font-bold text-white hover:bg-[#0ea5e9] transition cursor-pointer disabled:opacity-60"
          >
            {restoring ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <RotateCcw size={12} />
            )}
            <span>Înapoi la Admin</span>
          </button>
        </div>
      </div>
    </div>
  );
}
