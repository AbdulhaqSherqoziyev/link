/**
 * Buyurtma va ariza holatlari — bitta manba.
 *
 * Ilgari ro'yxat uch joyda takrorlanardi: zod enum (API), yorliqlar va
 * ranglar (interfeys). Biri qolib ketsa, foydalanuvchi holatni tanlay
 * olardi-yu, saqlashda 400 xato chiqardi.
 */

export const ORDER_STATUSES = ['new', 'paid', 'shipped', 'done', 'cancelled'] as const;
export const LEAD_STATUSES = ['new', 'contacted', 'done', 'cancelled'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type Kind = 'orders' | 'leads';

export const STATUS_LABELS: Record<Kind, Record<string, string>> = {
  orders: {
    new: 'Yangi',
    paid: 'To‘langan',
    shipped: 'Yo‘lda',
    done: 'Yakunlandi',
    cancelled: 'Bekor',
  },
  leads: {
    new: 'Yangi',
    contacted: 'Bog‘lanildi',
    done: 'Yakunlandi',
    cancelled: 'Bekor',
  },
};

/** Ranglar `globals.css` tokenlaridan — kunduzgi palitrada o'qiladi */
export const STATUS_TONE: Record<string, string> = {
  new: 'bg-[var(--brand)]/10 text-[var(--brand)] border-[var(--brand)]/25',
  paid: 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/25',
  contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  shipped: 'bg-amber-50 text-amber-700 border-amber-200',
  done: 'bg-[var(--surface-2)] text-[var(--ink-2)] border-[var(--line-2)]',
  cancelled: 'bg-red-50 text-red-600 border-red-200',
};

export function statusesOf(kind: Kind): readonly string[] {
  return kind === 'orders' ? ORDER_STATUSES : LEAD_STATUSES;
}

/**
 * Yakunlangan deb hisoblanadigan holatlar — «faol ishlar» sanog'ida
 * hisobga olinmaydi.
 */
export const CLOSED = new Set(['done', 'cancelled']);

export const PAYMENT_LABELS: Record<string, string> = {
  payme: 'Payme',
  click: 'Click',
  cash: 'Naqd',
};

/** +998901234567 -> +998 90 123 45 67 */
export function prettyPhone(p: string | null): string {
  if (!p) return '';
  const d = p.replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('998')) {
    return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
  }
  return p;
}

/**
 * Sana — server ICU siga bog'lanib qolmaslik uchun qo'lda.
 * `toLocaleString` har serverda har xil natija berardi: `uz-UZ` topilmasa
 * jimgina boshqa tilga o'tib ketardi.
 */
const MONTHS: Record<string, string[]> = {
  uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'],
  ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

export function whenShort(d: Date, locale = 'uz'): string {
  const months = MONTHS[locale] ?? MONTHS.uz;
  const t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  // Inglizchada oy oldinda turadi: "10 Sep, 15:35" emas, "Sep 10, 15:35"
  return locale === 'en'
    ? `${months[d.getMonth()]} ${d.getDate()}, ${t}`
    : `${d.getDate()}-${months[d.getMonth()]}, ${t}`;
}

export function dateOnly(d: Date): string {
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}
