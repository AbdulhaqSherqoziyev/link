import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { pages } from '@/db/schema';

const RESERVED = new Set([
  'api', 'dashboard', 'login', 'admin', 'app', 'www', 'help', 'about',
  'pricing', 'terms', 'privacy', 'blog', 'tariflar', 'yordam',
]);

const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q',
  ғ: 'g', ҳ: 'h',
};

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .split('')
    .map((ch) => TRANSLIT[ch] ?? ch)
    .join('')
    .replace(/['‘’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30);

  return base || 'sahifa';
}

/** Band bo'lmagan slug qaytaradi: dilnoza, dilnoza-2, dilnoza-3 ... */
export async function uniqueSlug(input: string): Promise<string> {
  const base = slugify(input);
  const candidates = RESERVED.has(base) ? [`${base}-1`] : [base];
  for (let i = 2; i <= 60; i++) candidates.push(`${base}-${i}`);

  for (const slug of candidates) {
    const [taken] = await db.select({ id: pages.id }).from(pages).where(eq(pages.slug, slug)).limit(1);
    if (!taken) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}
