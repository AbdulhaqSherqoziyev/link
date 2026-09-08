/**
 * Grafik ranglari. Barchasi dataviz validatoridan o'tgan
 * (fon #0b1020, dark rejim):
 *  - kategorik juftlik #3987e5 / #d95926 — hamma tekshiruv PASS
 *  - voronka ordinal rampi — hamma tekshiruv PASS
 */
export const viz = {
  surface: '#0b1020',
  textPrimary: '#ffffff',
  textSecondary: 'rgba(255,255,255,0.72)',
  muted: 'rgba(255,255,255,0.45)',
  grid: 'rgba(255,255,255,0.07)',
  axis: 'rgba(255,255,255,0.16)',

  /** Voronka bosqichlari: eng keng -> eng tor */
  funnel: ['#184f95', '#256abf', '#3987e5', '#6da7ec', '#9ec5f4'],

  /** Vaqt grafigi seriyalari */
  series: { views: '#3987e5', conversions: '#d95926' },

  /** Manbalar — bitta rang, nomlar yorliqda */
  bar: '#3987e5',
} as const;

const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];

/** "2026-09-08" -> "8-sen" */
export function shortDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${d}-${MONTHS[m - 1]}`;
}

export function pct(part: number, whole: number): string {
  if (!whole) return '0%';
  const v = (part / whole) * 100;
  return v >= 10 ? `${Math.round(v)}%` : `${v.toFixed(1)}%`;
}
