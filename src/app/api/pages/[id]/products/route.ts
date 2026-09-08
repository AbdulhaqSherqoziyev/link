import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { pages, products } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { invalidatePage } from '@/lib/data';

export const runtime = 'nodejs';

const schema = z.object({
  products: z
    .array(
      z.object({
        id: z.string().uuid().optional(),
        title: z.string().min(1).max(200),
        description: z.string().max(1000).nullable().optional(),
        price: z.number().int().nonnegative(),
        oldPrice: z.number().int().nonnegative().nullable().optional(),
        imageUrl: z.string().max(2000).nullable().optional(),
        stock: z.number().int().nullable().optional(),
        active: z.boolean().optional(),
      }),
    )
    .max(200),
});

/** Butun ro'yxatni almashtiradi — redaktor UX'iga mos, tartib ham shu yerda saqlanadi */
export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });

  const { id } = await ctx.params;
  const [page] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.userId, user.id)))
    .limit(1);
  if (!page) return NextResponse.json({ error: 'Sahifa topilmadi' }, { status: 404 });

  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Mahsulot ma‘lumoti noto‘g‘ri' }, { status: 400 });
  }

  const saved = await db.transaction(async (tx) => {
    await tx.delete(products).where(eq(products.pageId, page.id));
    if (!body.products.length) return [];
    return tx
      .insert(products)
      .values(
        body.products.map((p, i) => ({
          pageId: page.id,
          title: p.title,
          description: p.description ?? null,
          price: p.price,
          oldPrice: p.oldPrice ?? null,
          imageUrl: p.imageUrl ?? null,
          stock: p.stock ?? null,
          active: p.active ?? true,
          position: i,
        })),
      )
      .returning();
  });

  invalidatePage(page.slug);
  return NextResponse.json({ ok: true, products: saved });
}
