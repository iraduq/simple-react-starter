/**
 * Normalizează rutele vechi, cu majuscule, slash la final sau diacritice
 * către rutele canonice ale aplicației, păstrând nealterate ID-urile sau codurile dinamice.
 */

const STATIC_ALIASES: Record<string, string> = {
  "/rooms": "/camere",
  "/cazare": "/camere",
  "/camere-disponibile": "/camere",
  "/disponibilitate": "/camere",
  "/rezervari": "/rezervarile-mele",
  "/rezervarilemele": "/rezervarile-mele",
  "/bookings": "/rezervarile-mele",
  "/my-bookings": "/rezervarile-mele",
  "/locatii": "/places",
  "/restaurante": "/places",
  "/localuri": "/places",
  "/exploreaza": "/places",
  "/facilities": "/facilitati",
  "/servicii": "/facilitati",
  "/plaja": "/facilitati?item=plaja-privata",
  "/check-in": "/checkin",
  "/self-checkin": "/checkin",
  "/self-check-in": "/checkin",
  "/autentificare": "/login",
  "/conectare": "/login",
  "/signin": "/login",
  "/sign-in": "/login",
  "/inregistrare": "/register",
  "/cont-nou": "/register",
  "/signup": "/register",
  "/sign-up": "/register",
  "/parola-uitata": "/forgot-password",
  "/resetare-parola": "/forgot-password",
  "/reset-password": "/forgot-password",
  "/profil": "/profile",
  "/cont": "/profile",
  "/contul-meu": "/profile",
  "/account": "/profile",
  "/termeni": "/termeni-si-conditii",
  "/terms": "/termeni-si-conditii",
  "/privacy": "/confidentialitate",
  "/politica-confidentialitate": "/confidentialitate",
  "/politica-de-confidentialitate": "/confidentialitate",
  "/politica-cookies": "/cookies",
  "/cookie-uri": "/cookies",
  "/contacte": "/contact",
  "/contacteaza-ne": "/contact",
  "/payment-cancelled": "/plata-anulata",
  "/booking-cancelled": "/plata-anulata",
  "/payment-failed": "/plata-esuata",
  "/booking-failed": "/plata-esuata",
  "/panou": "/admin",
  "/administrare": "/admin",
  "/dashboard": "/admin",
};

const KNOWN_STATIC_PATHS = new Set<string>([
  "/",
  "/login",
  "/register",
  "/verify-email",
  "/forgot-password",
  "/camere",
  "/places",
  "/facilitati",
  "/design-system",
  "/lottie",
  "/contact",
  "/booking-success",
  "/plata-anulata",
  "/plata-esuata",
  "/checkin",
  "/sejur",
  "/seed",
  "/termeni-si-conditii",
  "/confidentialitate",
  "/cookies",
  "/gdpr",
  "/rezervarile-mele",
  "/profile",
  "/admin",
  "/admin/analytics",
  "/housekeeping",
  "/dev/alerte",
  "/test",
]);

const PREFIX_ALIASES: Record<string, string> = {
  camere: "/camere",
  camera: "/camere",
  rooms: "/camere",
  room: "/camere",
  places: "/places",
  locatii: "/places",
  checkin: "/checkin",
  "check-in": "/checkin",
  "self-checkin": "/checkin",
  sejur: "/sejur",
  feedback: "/feedback",
  comanda: "/comanda",
  dev: "/dev",
};

function stripDiacritics(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function safeDecode(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

/**
 * Întoarce calea canonică dacă ruta curentă trebuie redirecționată, sau `null` dacă este deja corectă.
 */
export function resolveCanonicalPath(pathname: string): string | null {
  if (!pathname || pathname === "/") return null;

  const decoded = safeDecode(pathname);
  // Elimină slash-urile multiple și pe cel de la final
  const collapsed = decoded.replace(/\/{2,}/g, "/").replace(/\/+$/, "") || "/";
  const normalizedFull = stripDiacritics(collapsed).toLowerCase();

  // 1. Alias static exact (ex: /Rezervările-mele/ -> /rezervarile-mele)
  if (STATIC_ALIASES[normalizedFull]) {
    const target = STATIC_ALIASES[normalizedFull];
    return target !== pathname ? target : null;
  }

  // 2. Rută statică cunoscută cu majuscule / diacritice / slash final (ex: /CAMERE/ -> /camere)
  if (KNOWN_STATIC_PATHS.has(normalizedFull)) {
    return normalizedFull !== pathname ? normalizedFull : null;
  }

  // 3. Rute dinamice cu un prefix cunoscut (păstrează exact case-ul parametrului: UUID, cod rezervare etc.)
  const segments = collapsed.split("/").filter(Boolean);
  if (segments.length >= 2) {
    const firstNorm = stripDiacritics(segments[0]).toLowerCase();
    const mappedPrefix = PREFIX_ALIASES[firstNorm];
    if (mappedPrefix) {
      const rest = segments.slice(1).join("/");
      const candidate = `${mappedPrefix}/${rest}`;
      if (candidate !== pathname) {
        return candidate;
      }
      return null;
    }
  }

  // 4. Doar eliminarea slash-ului final pe alte rute (dacă există), fără a strica 404
  if (collapsed !== pathname && pathname.endsWith("/")) {
    return collapsed;
  }

  return null;
}
