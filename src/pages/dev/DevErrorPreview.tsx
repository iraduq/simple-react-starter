import { useParams, Link } from "react-router-dom";
import {
  ChunkUpdateView,
  ForbiddenView,
  NotFoundView,
  PaymentIssueView,
  RateLimitView,
  ServerErrorView,
  ServerWakingView,
} from "../../components/errors/ErrorPageShell";

/**
 * Pagină de previzualizare directă pentru paginile de eroare (doar în modul DEV).
 * Rute suportate: /dev/eroare/404, 403, 403-auth, 500, 429, 503, chunk, plata, plata-esuata
 */
export default function DevErrorPreview() {
  const { code = "404" } = useParams<{ code: string }>();
  const normalized = code.toLowerCase();

  const renderPreview = () => {
    switch (normalized) {
      case "404":
        return <NotFoundView />;
      case "403":
        return <ForbiddenView authenticated />;
      case "403-auth":
        return <ForbiddenView authenticated={false} returnTo="/rezervarile-mele" />;
      case "500":
        return <ServerErrorView requestId="REQ-9F4A2B1C" onRetry={() => window.location.reload()} />;
      case "429":
        return <RateLimitView retryAfterSeconds={15} onRetry={() => window.location.reload()} />;
      case "503":
        return <ServerWakingView autoRetry={false} onRetry={() => window.location.reload()} />;
      case "chunk":
        return <ChunkUpdateView />;
      case "plata":
      case "plata-anulata":
        return <PaymentIssueView reason="cancelled" />;
      case "plata-esuata":
        return <PaymentIssueView reason="failed" />;
      default:
        return <NotFoundView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f8fc]">
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#0f2950] px-2 py-0.5 font-semibold text-white">DEV</span>
            <span className="font-medium text-slate-700">Previzualizare pagină de eroare: {normalized}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {["404", "403", "403-auth", "500", "429", "503", "chunk", "plata", "plata-esuata"].map((item) => (
              <Link
                key={item}
                to={`/dev/eroare/${item}`}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  normalized === item
                    ? "bg-[#0284c7] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {item}
              </Link>
            ))}
            <Link
              to="/dev/alerte"
              className="ml-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-[#0f2950] hover:bg-slate-50"
            >
              Galerie alerte
            </Link>
          </div>
        </div>
      </div>
      {renderPreview()}
    </div>
  );
}
