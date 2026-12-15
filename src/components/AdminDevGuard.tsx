import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { fetchSession, getCachedUser, type SessionUser } from "../lib/auth";
import { ForbiddenView } from "./errors/ErrorPageShell";

/**
 * Permite accesul direct la paginile de previzualizare (/dev/alerte, /dev/eroare/:code)
 * în modul local de dezvoltare, iar în producție (Netlify) doar administratorilor autentificați.
 */
export default function AdminDevGuard({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isDev = import.meta.env.DEV;
  const cached = getCachedUser();
  const [user, setUser] = useState<SessionUser | "loading">(
    isDev ? cached : cached ? cached : "loading",
  );

  useEffect(() => {
    if (isDev) return;
    let active = true;
    (async () => {
      const session = await fetchSession(true);
      if (!active) return;
      setUser(session);
    })();
    return () => {
      active = false;
    };
  }, [isDev]);

  if (isDev) {
    return <>{children}</>;
  }

  if (user === "loading") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f5f8fc] px-4 text-[#0f2950]"
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#0284c7]" />
        <p className="text-sm font-semibold">Se verifică permisiunile…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <ForbiddenView
        authenticated={false}
        returnTo={`${location.pathname}${location.search}`}
      />
    );
  }

  const role = (user.role || "").toLowerCase().trim();
  if (role !== "admin") {
    return <ForbiddenView authenticated />;
  }

  return <>{children}</>;
}
