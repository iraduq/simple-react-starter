import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_NAME = "Hotel Radu · Eforie Nord";

function resolveTitle(pathname: string): string {
  if (pathname === "/") return `${SITE_NAME} — Hotel 3★ la malul Mării Negre`;
  if (pathname === "/camere") return `Camere și Tarife · ${SITE_NAME}`;
  if (pathname.startsWith("/camere/")) return `Detalii cameră · ${SITE_NAME}`;
  if (pathname === "/places") return `Locații și Room Service · ${SITE_NAME}`;
  if (pathname.startsWith("/places/")) return `Locație și meniu · ${SITE_NAME}`;
  if (pathname === "/facilitati") return `Facilități Resort · ${SITE_NAME}`;
  if (pathname === "/contact") return `Contact și Direcții · ${SITE_NAME}`;
  if (pathname.startsWith("/sejur")) return `Portalul Camerei Tale · ${SITE_NAME}`;
  if (pathname.startsWith("/checkin")) return `Self Check-in Online · ${SITE_NAME}`;
  if (pathname === "/profile") return `Profil și Rezervări · ${SITE_NAME}`;
  if (pathname === "/booking-success") return `Rezervare confirmată · ${SITE_NAME}`;
  if (pathname === "/login") return `Autentificare · ${SITE_NAME}`;
  if (pathname === "/register") return `Creează cont · ${SITE_NAME}`;
  if (pathname === "/termeni-si-conditii") return `Termeni și condiții · ${SITE_NAME}`;
  if (pathname === "/confidentialitate") return `Politică de confidențialitate · ${SITE_NAME}`;
  if (pathname === "/cookies") return `Politică de cookies · ${SITE_NAME}`;
  if (pathname === "/gdpr") return `Drepturi GDPR · ${SITE_NAME}`;
  if (pathname.startsWith("/admin")) return `Panou Administrare · ${SITE_NAME}`;
  return SITE_NAME;
}

export default function PageTitleSync() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = resolveTitle(pathname);
  }, [pathname]);

  return null;
}
