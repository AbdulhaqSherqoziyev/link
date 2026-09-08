import { NextResponse } from 'next/server';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { db } from '@/db';
import { pages } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { uniqueSlug } from '@/lib/slug';
import { themePresets } from '@/lib/theme';
import type { Blocks } from '@/lib/blocks/types';

export const runtime = 'nodejs';

const schema = z.object({ title: z.string().min(1).max(120).optional() });

/** Bo'sh, lekin darrov ishlaydigan sahifa yaratadi */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });

  let body: z.infer<typeof schema> = {};
  try {
    body = schema.parse(await req.json().catch(() => ({})));
  } catch {
    return NextResponse.json({ error: 'Nom noto‘g‘ri' }, { status: 400 });
  }

  const title = body.title?.trim() || 'Mening sahifam';

  // Bo'sh sahifa emas — boshlash uchun eng kerakli ikkita blok
  const blocks: Blocks = [
    {
      id: nanoid(10),
      type: 'socials',
      items: [{ network: 'telegram', url: 'https://t.me/' }],
      size: 'md',
    },
    {
      id: nanoid(10),
      type: 'link',
      text: 'Bog‘lanish',
      url: 'https://t.me/',
      icon: 'telegram',
    },
  ];

  const [page] = await db
    .insert(pages)
    .values({
      userId: user.id,
      slug: await uniqueSlug(title),
      title,
      bio: '',
      theme: themePresets.midnight,
      blocks,
      published: true,
    })
    .returning();

  return NextResponse.json({ ok: true, id: page.id, slug: page.slug });
}
