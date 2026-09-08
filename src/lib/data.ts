import { eq, and, asc } from 'drizzle-orm';
import { unstable_cache, revalidateTag } from 'next/cache';
import { db } from '@/db';
import { pages, products } from '@/db/schema';

export const pageTag = (slug: string) => `page:${slug}`;

/**
 * Sahifa ma'lumoti keshlanadi — har ochilishda bazaga bormaydi.
 * Redaktorda saqlangan zahoti kesh tozalanadi (invalidatePage).
 */
export const getPageBySlug = (slug: string) =>
  unstable_cache(
    async () => {
      const [page] = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
      if (!page || !page.published) return null;

      const items = await db
        .select()
        .from(products)
        .where(and(eq(products.pageId, page.id), eq(products.active, true)))
        .orderBy(asc(products.position));

      return { page, products: items };
    },
    ['page-by-slug', slug],
    { tags: [pageTag(slug)], revalidate: 300 },
  )();

export function invalidatePage(slug: string) {
  // { expire: 0 } — darhol eskiradi.
  // Nomli profil ("max") o'rniga shu kerak: aks holda saqlangandan keyingi
  // birinchi so'rov hali eski sahifani ko'rsatadi.
  revalidateTag(pageTag(slug), { expire: 0 });
}
