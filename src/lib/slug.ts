import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { pages } from '@/db/schema';
import { toUrlPart } from './translit';

const RESERVED = new Set([
  'api', 'dashboard', 'login', 'admin', 'app', 'www', 'help', 'about',
  'pricing', 'terms', 'privacy', 'blog', 'tariflar', 'yordam',
]);

export function slugify(input: string): string {
  return toUrlPart(input, 30) || 'sahifa';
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
