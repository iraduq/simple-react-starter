import { apiFetch, ApiError } from "../lib/api";
import { humanizeError, isTechnicalOrEnglishMessage } from "../lib/errorMessages";

export { apiFetch, ApiError };

/** Uniform, user-facing message for any thrown error (401/422/500/network). */
export function httpErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.status === 401) return "Trebuie să fii autentificat.";
    if (err.status === 403) return "Nu ai permisiunea necesară.";
    if (err.status === 404) return "Resursa nu a fost găsită.";
    if (err.status === 422) {
      if (err.message && !isTechnicalOrEnglishMessage(err.message)) return err.message;
      return "Datele trimise nu sunt valide.";
    }
    if (err.message && !isTechnicalOrEnglishMessage(err.message)) return err.message;
    return fallback;
  }
  if (err instanceof Error && err.message) {
    if (isTechnicalOrEnglishMessage(err.message)) {
      return humanizeError(err).message;
    }
    return err.message;
  }
  return fallback;
}

export const json = (body: unknown) => JSON.stringify(body);
