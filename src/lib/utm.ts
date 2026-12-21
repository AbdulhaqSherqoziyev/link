/**
 * UTM havolalar — umumiy qism (server ham, brauzer ham ishlatadi).
 *
 * UTM — havola oxiriga qo'shiladigan belgilar:
 *   taplink.uz/dilnoza?utm_source=kun-uz&utm_medium=telegram&utm_campaign=yangi-yil&utm_content=uz-post
 * Sahifa ochilganda Analytics skripti ularni o'qib events.utm ga yozadi
 * (kalitlar "utm_" siz: source, medium, campaign, content).
 *
 * Sotuvchi belgilarni ko'rmaydi — u media-reja jadvalini to'ldiradi
 * (Tur, Joy, Til, Format), belgilar shundan yasaladi:
 *   source   = joy nomi       (Kun.uz -> kun-uz)
 *   medium   = tur            (telegram, instagram, maqola ...)
 *   campaign = kampaniya nomi (Yangi yil -> yangi-yil)
 *   content  = til + format   (UZ, Post с роликом -> uz-post-s-rolikom)
 */
import { toUrlPart } from './translit';

export type UtmTags = {
  source: string;
  medium: string;
  campaign: string;
  content: string;
};

export const UTM_KEYS = ['source', 'medium', 'campaign', 'content'] as const;

/** Bitta belgi uzunligi — bazadagi varchar(50) bilan bir xil */
export const UTM_MAX = 50;

/** Bitta sahifaga nechta havola saqlash mumkin */
export const UTM_LINKS_LIMIT = 300;

/** Bir yuborishda nechta qator */
export const UTM_BATCH_LIMIT = 50;

/**
 * Turlar. Kalitlar utm_medium ga tushadi — tarmoq nomlari Analytics
 * skriptidagi NETWORKS bilan bir xil, shunda «Trafik qayerdan keladi»
 * grafigida ham to'g'ri tarmoq ko'rinadi.
 */
export const UTM_KINDS = [
  { id: 'telegram', label: 'Telegram' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'maqola', label: 'Maqola / PR' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'bloger', label: 'Bloger' },
  { id: 'sms', label: 'SMS' },
  { id: 'qr', label: 'QR-kod / flayer' },
  { id: 'boshqa', label: 'Boshqa' },
] as const;

export type UtmKind = (typeof UTM_KINDS)[number]['id'];
export const UTM_KIND_IDS = UTM_KINDS.map((k) => k.id) as [UtmKind, ...UtmKind[]];

export const UTM_LANGS = [
  { id: 'uz', label: 'UZ' },
  { id: 'ru', label: 'RU' },
  { id: 'uz-ru', label: 'UZ+RU' },
  { id: 'en', label: 'EN' },
  { id: '', label: '—' },
] as const;

export type UtmLang = (typeof UTM_LANGS)[number]['id'];
export const UTM_LANG_IDS = UTM_LANGS.map((l) => l.id) as [UtmLang, ...UtmLang[]];

/** Jadvaldagi bitta qator */
export type PlanRow = {
  kind: UtmKind;
  place: string;
  lang: UtmLang;
  format: string;
};

export function kindLabel(id: string): string {
  return UTM_KINDS.find((k) => k.id === id)?.label ?? id;
}

export function langLabel(id: string): string {
  return UTM_LANGS.find((l) => l.id === id)?.label ?? id;
}

/** Belgi qiymatini tozalaydi: kichik harf, lotin, bo'sh joy o'rniga "-" */
export function utmValue(input: string): string {
  return toUrlPart(input, UTM_MAX);
}

/** Jadval qatoridan UTM belgilari */
export function rowTags(row: PlanRow, campaign: string): UtmTags {
  return {
    // Joy nomi faqat belgilardan iborat bo'lsa ("!!!"), tur nomi olinadi
    source: utmValue(row.place) || row.kind,
    medium: row.kind,
    campaign: utmValue(campaign),
    content: utmValue(`${row.lang} ${row.format}`),
  };
}

/** Sahifa havolasiga UTM belgilarini qo'shadi. Bo'sh belgilar tashlab ketiladi. */
export function buildUtmUrl(pageUrl: string, tags: UtmTags): string {
  const url = new URL(pageUrl);
  for (const k of UTM_KEYS) {
    if (tags[k]) url.searchParams.set(`utm_${k}`, tags[k]);
  }
  return url.toString();
}

// ---------- Google Sheets / Excel'dan joylash ----------

/** «Telegram», «Статья / PR», «Insta» -> tur kaliti */
export function guessKind(text: string): UtmKind {
  const t = text.toLowerCase();
  if (/telegram|телеграм|\btg\b/.test(t)) return 'telegram';
  if (/insta|инста/.test(t)) return 'instagram';
  if (/стат|maqol|\bpr\b|сайт|sayt|article|news/.test(t)) return 'maqola';
  if (/tik ?tok|тик ?ток/.test(t)) return 'tiktok';
  if (/youtube|ютуб|you tube/.test(t)) return 'youtube';
  if (/facebook|фейсбук|\bfb\b/.test(t)) return 'facebook';
  if (/blog|блог/.test(t)) return 'bloger';
  if (/\bsms\b|смс/.test(t)) return 'sms';
  if (/\bqr\b|flayer|флаер|листовк/.test(t)) return 'qr';
  return 'boshqa';
}

/** «RU+UZ», «Узб», «o‘zbek» -> til kaliti */
export function guessLang(text: string): UtmLang {
  const t = text.toLowerCase();
  const ru = /\bru\b|рус|rus/.test(t);
  const uz = /\buz\b|узб|o[‘'’`]?zb|uzb/.test(t);
  if (ru && uz) return 'uz-ru';
  if (ru) return 'ru';
  if (uz) return 'uz';
  if (/\ben\b|eng|англ/.test(t)) return 'en';
  return '';
}

/**
 * Jadvaldan nusxalangan matn (ustunlar Tab bilan ajratilgan).
 * Ustunlar tartibi: Tur · Joy · Til · Format. Sarlavha qatori tashlab ketiladi.
 */
export function parseSheet(text: string): PlanRow[] {
  const rows: PlanRow[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = line.split('\t').map((c) => c.trim());

    // Bitta ustun bo'lsa — bu faqat joy nomlari ro'yxati
    if (cells.length === 1) {
      rows.push({ kind: guessKind(cells[0]), place: cells[0], lang: '', format: '' });
      continue;
    }

    const [kind = '', place = '', lang = '', format = ''] = cells;
    if (/^(тип|tur|type|turi)$/i.test(kind) || /площадка|joy|platform/i.test(place)) continue;
    if (!place) continue;
    rows.push({ kind: guessKind(kind), place, lang: guessLang(lang), format });
  }
  return rows.slice(0, UTM_BATCH_LIMIT);
}
