/**
 * Grafik ranglari — kunduzgi rejim uchun.
 * Barchasi dataviz validatoridan o'tgan (fon #ffffff, light rejim):
 *  - kategorik juftlik #2a78d6 / #eb6834 — hamma tekshiruv PASS
 *  - voronka ordinal rampi (yorug'dan to'qqa) — hamma tekshiruv PASS
 *
 * Qorong'i rejim uchun ranglar shunchaki teskari qilinmaydi: ular
 * o'z foniga qarab qaytadan tanlanadi va qayta tekshiriladi.
 */
export const viz = {
  surface: '#ffffff',
  textPrimary: '#111726',
  textSecondary: '#4d5668',
  muted: '#858da0',
  grid: 'rgba(17,23,38,0.07)',
  axis: 'rgba(17,23,38,0.16)',

  /**
   * Voronka bosqichlari: birinchisi eng och, oxirgisi eng to'q.
   * Oq fonda to'q rang ko'proq e'tibor tortadi — shuning uchun
   * eng qimmatli bosqich (buyurtma) eng to'q bo'ladi.
   */
  funnel: ['#86b6ef', '#5598e7', '#2a78d6', '#1c5cab', '#104281'],

  /** Vaqt grafigi seriyalari */
  series: { views: '#2a78d6', conversions: '#eb6834' },

  /** Manbalar — bitta rang, nomlar yorliqda */
  bar: '#2a78d6',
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
