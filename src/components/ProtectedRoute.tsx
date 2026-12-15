import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { fetchSession, type SessionUser } from "../lib/auth";
import { hasStoredAuth } from "../lib/session";
import { ServerWakingView } from "./errors/ErrorPageShell";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [user, setUser] = useState<SessionUser | "loading">("loading");

  useEffect(() => {
    let active = true;
    (async () => {
      const s = await fetchSession(true);
      if (!active) return;
      setUser(s);
    })();
    return () => {
      active = false;
    };
  }, []);

  if (user === "loading") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-4 text-[#64748b]"
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#e2e8f0] border-t-[#0284c7]" />
        <p className="text-sm font-medium text-[#0f2950]">Se verifică sesiunea ta…</p>
      </div>
    );
  }

  if (!user && hasStoredAuth()) {
    return (
      <ServerWakingView
        onRetry={() => {
          void fetchSession(true).then((refreshed) => {
            if (refreshed) setUser(refreshed);
          });
        }}
      />
    );
  }

  if (!user) {
    const returnTo = `${location.pathname}${location.search}`;
    const loginTarget = returnTo && returnTo !== "/" ? `/login?next=${encodeURIComponent(returnTo)}` : "/login";
    return <Navigate to={loginTarget} replace />;
  }

  return <>{children}</>;
}
