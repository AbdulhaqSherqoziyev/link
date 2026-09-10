import type { MetadataRoute } from 'next';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { pages } from '@/db/schema';
import { SITE } from '@/lib/site';

/**
 * Sitemap — bosh sahifa va e'lon qilingan barcha bio-sahifalar.
 *
 * Nega foydalanuvchi sahifalari ham: har biri o'z kalit so'zlari bilan
 * indekslanadi ("toshkentda tort buyurtma" kabi), va ularning har biri
 * asosiy domenga havola beradi. Bu domenning umumiy vaznini oshiradi.
 *
 * E'lon qilinmagan sahifalar kirmaydi — ular 404 qaytaradi va sitemap'da
 * turgan 404 Google nazdida xato hisoblanadi.
 */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base: MetadataRoute.Sitemap = [
    {
      url: SITE.url,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];

  try {
    const published = await db
      .select({ slug: pages.slug, updatedAt: pages.updatedAt })
      .from(pages)
      .where(eq(pages.published, true))
      .limit(5000);

    return [
      ...base,
      ...published.map((p) => ({
        url: `${SITE.url}/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
    ];
  } catch {
    // Baza javob bermasa ham sitemap butunlay yo'q bo'lib qolmasin —
    // bosh sahifa baribir indekslansin.
    return base;
  }
}
