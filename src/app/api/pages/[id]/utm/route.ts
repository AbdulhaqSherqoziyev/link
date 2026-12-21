import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq, and, count } from 'drizzle-orm';
import { db } from '@/db';
import { pages, utmLinks, type UtmLink } from '@/db/schema';
import { getUser } from '@/lib/auth';
import {
  rowTags,
  UTM_KIND_IDS,
  UTM_LANG_IDS,
  UTM_LINKS_LIMIT,
  UTM_BATCH_LIMIT,
} from '@/lib/utm';

export const runtime = 'nodejs';

const rowSchema = z.object({
  kind: z.enum(UTM_KIND_IDS, { message: 'Tur noto‘g‘ri' }),
  place: z.string().trim().min(1, 'Joy nomini yozing').max(80, 'Joy nomi juda uzun'),
  lang: z.enum(UTM_LANG_IDS, { message: 'Til noto‘g‘ri' }),
  format: z.string().trim().max(80, 'Format juda uzun'),
});

const createSchema = z.object({
  campaign: z.string().trim().max(60, 'Kampaniya nomi juda uzun'),
  rows: z
    .array(rowSchema)
    .min(1, 'Kamida bitta qator to‘ldiring')
    .max(UTM_BATCH_LIMIT, `Bir marta ${UTM_BATCH_LIMIT} tagacha qator`),
});

/**
 * Media-reja: jadvaldagi har qator uchun havola.
 * Xuddi shu belgilar bilan havola bor bo'lsa, yangisi yaratilmaydi —
 * o'sha qaytariladi (statistika ikkiga bo'linmasin).
 * Sahifaning o'zi o'zgarmaydi — keshni tozalash shart emas.
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });

  const { id } = await ctx.params;
  const [page] = await db
    .select({ id: pages.id })
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.userId, user.id)))
    .limit(1);
  if (!page) return NextResponse.json({ error: 'Sahifa topilmadi' }, { status: 404 });

  let body: z.infer<typeof createSchema>;
  try {
    body = createSchema.parse(await req.json());
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues[0]?.message : 'Ma‘lumot noto‘g‘ri';
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const [{ n }] = await db.select({ n: count() }).from(utmLinks).where(eq(utmLinks.pageId, page.id));
  if (n + body.rows.length > UTM_LINKS_LIMIT)
    return NextResponse.json(
      { error: `Bitta sahifaga ${UTM_LINKS_LIMIT} tagacha havola. Keraksizlarini o‘chiring.` },
      { status: 400 },
    );

  const result: (UtmLink & { existed: boolean })[] = [];
  for (const row of body.rows) {
    const tags = rowTags(row, body.campaign);
    const [created] = await db
      .insert(utmLinks)
      .values({
        pageId: page.id,
        kind: row.kind,
        place: row.place,
        lang: row.lang,
        format: row.format,
        campaignName: body.campaign,
        ...tags,
      })
      .onConflictDoNothing()
      .returning();

    if (created) {
      result.push({ ...created, existed: false });
      continue;
    }

    const [same] = await db
      .select()
      .from(utmLinks)
      .where(
        and(
          eq(utmLinks.pageId, page.id),
          eq(utmLinks.source, tags.source),
          eq(utmLinks.medium, tags.medium),
          eq(utmLinks.campaign, tags.campaign),
          eq(utmLinks.content, tags.content),
        ),
      )
      .limit(1);
    if (same) result.push({ ...same, existed: true });
  }

  return NextResponse.json({ ok: true, links: result });
}
