/**
 * Sursă unică de adevăr pentru cota de TVA cazare hotelieră România
 * (Legea nr. 141/2025 · Art. 291 alin. 2 Cod Fiscal — implicit 11% cazare).
 * Configurabilă live din Admin → Setări fiscale (fără redeploy).
 */
const rawEnv = Number(import.meta.env.VITE_VAT_RATE);

export const VAT_RATE: number =
  Number.isFinite(rawEnv) && rawEnv > 0
    ? rawEnv > 1
      ? rawEnv / 100
      : rawEnv
    : 0.11;

export const VAT_PERCENT: number = Math.round(VAT_RATE * 100);
export const VAT_MULTIPLIER: number = 1 + VAT_RATE;
export const VAT_LABEL = `TVA ${VAT_PERCENT}%`;
