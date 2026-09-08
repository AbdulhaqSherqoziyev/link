/**
 * Pul tiyinda saqlanadi (1 so'm = 100 tiyin).
 * Payme tiyin bilan ishlaydi, Click so'm bilan — konvertatsiya shu yerda.
 */
export const TIYIN = 100;

export function somToTiyin(som: number): number {
  return Math.round(som * TIYIN);
}

export function tiyinToSom(tiyin: number): number {
  return tiyin / TIYIN;
}

/**
 * 1250000 tiyin -> "12 500 so'm"
 * Ajratgich qo'lda qo'yiladi: toLocaleString serverdagi ICU locale'ga bog'liq
 * bo'lib, uz-UZ topilmasa vergulga o'tib ketadi.
 * Uzilmas bo'shliq (U+00A0) — narx qatorda bo'linib qolmasin.
 */
export function formatSom(
  tiyin: number,
  opts?: { withCurrency?: boolean; currency?: string },
): string {
  const som = Math.round(tiyin / TIYIN);
  const formatted = String(Math.abs(som)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  const signed = som < 0 ? `-${formatted}` : formatted;
  if (opts?.withCurrency === false) return signed;
  return `${signed}\u00A0${opts?.currency ?? "so'm"}`;
}

/** Katta summalar uchun qisqa ko'rinish: 1 250 000 -> "1,25 mln" */
export function formatSomShort(tiyin: number): string {
  const som = Math.round(tiyin / TIYIN);
  if (som >= 1_000_000) return `${(som / 1_000_000).toFixed(2).replace('.', ',')} mln`;
  if (som >= 1_000) return `${(som / 1_000).toFixed(0)} ming`;
  return String(som);
}
