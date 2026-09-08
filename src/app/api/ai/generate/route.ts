import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/db';
import { pages, products } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { generatePage, toPageData } from '@/lib/ai';
import { uniqueSlug } from '@/lib/slug';
import { aiGeneratorEnabled } from '@/lib/features';

export const runtime = 'nodejs';
// AI javobi 30 soniyagacha cho'zilishi mumkin
export const maxDuration = 60;

const schema = z.object({ description: z.string().min(10).max(1000) });

export async function POST(req: Request) {
  if (!aiGeneratorEnabled())
    return NextResponse.json(
      { error: 'AI yasovchi vaqtincha profilaktikada. Bo‘sh sahifadan boshlang.' },
      { status: 503 },
    );

  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });

  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json(
      { error: 'Biznesingizni kamida 10 ta belgi bilan ta’riflang' },
      { status: 400 },
    );
  }

  let data;
  try {
    data = toPageData(await generatePage(body.description));
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'AI xatosi';
    console.error('[ai/generate]', e);
    return NextResponse.json({ error: msg }, { status: 502 });
  }

  const slug = await uniqueSlug(data.title);

  const page = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(pages)
      .values({
        userId: user.id,
        slug,
        title: data.title,
        bio: data.bio,
        theme: data.theme,
        blocks: data.blocks,
        published: true,
      })
      .returning();

    if (data.products.length)
      await tx
        .insert(products)
        .values(data.products.map((p) => ({ ...p, pageId: created.id })));

    return created;
  });

  return NextResponse.json({ ok: true, id: page.id, slug: page.slug });
}
