/**
 * Sursă unică de adevăr pentru cota de TVA (configurabilă prin VITE_VAT_RATE, implicit 21%).
 * Acceptă atât format zecimal (0.21), cât și procentual (21).
 */
const rawEnv = Number(import.meta.env.VITE_VAT_RATE);

export const VAT_RATE: number =
  Number.isFinite(rawEnv) && rawEnv > 0
    ? rawEnv > 1
      ? rawEnv / 100
      : rawEnv
    : 0.21;

export const VAT_PERCENT: number = Math.round(VAT_RATE * 100);
export const VAT_MULTIPLIER: number = 1 + VAT_RATE;
export const VAT_LABEL = `TVA ${VAT_PERCENT}%`;
