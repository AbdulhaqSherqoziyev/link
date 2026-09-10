import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { leads, pages } from '@/db/schema';
import { getUser } from '@/lib/auth';

export const runtime = 'nodejs';

export const LEAD_STATUSES = ['new', 'contacted', 'done', 'cancelled'] as const;

const schema = z.object({ status: z.enum(LEAD_STATUSES) });

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });

  const { id } = await ctx.params;

  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Holat noto‘g‘ri' }, { status: 400 });
  }

  const [row] = await db
    .select({ leadId: leads.id })
    .from(leads)
    .innerJoin(pages, eq(pages.id, leads.pageId))
    .where(and(eq(leads.id, id), eq(pages.userId, user.id)))
    .limit(1);

  if (!row) return NextResponse.json({ error: 'Ariza topilmadi' }, { status: 404 });

  await db.update(leads).set({ status: body.status }).where(eq(leads.id, id));
  return NextResponse.json({ ok: true, status: body.status });
}
