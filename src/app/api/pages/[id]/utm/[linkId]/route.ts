import { NextResponse } from 'next/server';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { pages, utmLinks } from '@/db/schema';
import { getUser } from '@/lib/auth';

export const runtime = 'nodejs';

/**
 * Havolani ro'yxatdan o'chiradi. Hodisalar o'chmaydi: kimdir eski havola
 * bilan kirsa, u «Ro'yxatda yo'q belgilar» qismida ko'rinadi.
 */
export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string; linkId: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });

  const { id, linkId } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(linkId))
    return NextResponse.json({ error: 'Havola topilmadi' }, { status: 404 });

  const [page] = await db
    .select({ id: pages.id })
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.userId, user.id)))
    .limit(1);
  if (!page) return NextResponse.json({ error: 'Sahifa topilmadi' }, { status: 404 });

  const [deleted] = await db
    .delete(utmLinks)
    .where(and(eq(utmLinks.id, linkId), eq(utmLinks.pageId, page.id)))
    .returning({ id: utmLinks.id });
  if (!deleted) return NextResponse.json({ error: 'Havola topilmadi' }, { status: 404 });

  return NextResponse.json({ ok: true });
}
