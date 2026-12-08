import type { SessionUser } from "./auth";

export interface GdprPersonalDataExport {
  export_standard: string;
  exported_at: string;
  operator: {
    company: string;
    cui: string;
    dpo_email: string;
  };
  personal_data: {
    first_name: string | null;
    last_name: string | null;
    email: string;
    phone: string | null;
    language: string;
    account_created_at: string | null;
  } | null;
  cookie_preferences?: unknown;
}

/**
 * Construiește exportul GDPR (Art. 20) pe bază de allowlist strict:
 * include exclusiv datele personale ale oaspetelui, fără roluri RBAC,
 * permisiuni interne, ID-uri de sistem sau metadate de autentificare.
 */
export function buildSafeGdprExport(
  user: SessionUser,
  cookiePreferences?: unknown,
): GdprPersonalDataExport {
  const payload: GdprPersonalDataExport = {
    export_standard: "GDPR Art. 20 — Portabilitate Date Personale",
    exported_at: new Date().toISOString(),
    operator: {
      company: "SC HOTEL RADU SRL",
      cui: "RO 46192045",
      dpo_email: "privacy@hotelradu.ro",
    },
    personal_data: user
      ? {
          first_name: user.first_name?.trim() || null,
          last_name: user.last_name?.trim() || null,
          email: user.email,
          phone: user.phone?.trim() || null,
          language: "ro",
          account_created_at: user.created_at || null,
        }
      : null,
  };

  if (cookiePreferences !== undefined) {
    payload.cookie_preferences = cookiePreferences;
  }

  return payload;
}

export function downloadSafeGdprJson(
  user: SessionUser,
  options: { filename?: string; cookiePreferences?: unknown } = {},
): void {
  const payload = buildSafeGdprExport(user, options.cookiePreferences);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = options.filename || "date-personale-gdpr-hotel-radu.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
