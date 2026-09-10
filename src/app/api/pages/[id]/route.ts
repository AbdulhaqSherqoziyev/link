import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { pages } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { blocksSchema, themeSchema, seoSchema } from '@/lib/blocks/types';
import { invalidatePage } from '@/lib/data';
import { slugify } from '@/lib/slug';
import { LOCALES } from '@/lib/i18n';

export const runtime = 'nodejs';

const patchSchema = z.object({
  title: z.string().max(120).optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().max(2000).nullable().optional(),
  slug: z.string().min(2).max(40).optional(),
  theme: themeSchema.optional(),
  blocks: blocksSchema.optional(),
  seo: seoSchema.nullable().optional(),
  customDomain: z
    .string()
    .max(120)
    .nullable()
    .optional()
    .transform((v) => (v ? v.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '') : v)),
  published: z.boolean().optional(),
  locale: z.enum(LOCALES).optional(),
  notifyChatId: z.number().int().nullable().optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });

  const { id } = await ctx.params;
  const [page] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.userId, user.id)))
    .limit(1);
  if (!page) return NextResponse.json({ error: 'Sahifa topilmadi' }, { status: 404 });

  let body: z.infer<typeof patchSchema>;
  try {
    body = patchSchema.parse(await req.json());
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues[0]?.message : 'Ma‘lumot noto‘g‘ri';
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  if (body.slug) {
    const clean = slugify(body.slug);
    const [taken] = await db.select({ id: pages.id }).from(pages).where(eq(pages.slug, clean)).limit(1);
    if (taken && taken.id !== page.id)
      return NextResponse.json({ error: 'Bu manzil band' }, { status: 409 });
    body.slug = clean;
  }

  const [updated] = await db
    .update(pages)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(pages.id, page.id))
    .returning();

  // Eski manzil ham, yangisi ham keshdan tozalanadi
  invalidatePage(page.slug);
  if (updated.slug !== page.slug) invalidatePage(updated.slug);

  return NextResponse.json({ ok: true, slug: updated.slug });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });

  const { id } = await ctx.params;
  const [deleted] = await db
    .delete(pages)
    .where(and(eq(pages.id, id), eq(pages.userId, user.id)))
    .returning();

  if (!deleted) return NextResponse.json({ error: 'Sahifa topilmadi' }, { status: 404 });
  invalidatePage(deleted.slug);
  return NextResponse.json({ ok: true });
}
