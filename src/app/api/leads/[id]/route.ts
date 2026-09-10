import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { leads, pages } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { LEAD_STATUSES } from '@/lib/crm';

export const runtime = 'nodejs';

export { LEAD_STATUSES };

const schema = z
  .object({
    status: z.enum(LEAD_STATUSES).optional(),
    note: z.string().max(2000).nullable().optional(),
  })
  .refine((v) => v.status !== undefined || v.note !== undefined, {
    message: 'O‘zgartirish uchun holat yoki izoh kerak',
  });

/** Arizani yangilaydi. Faqat sahifa egasi. */
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Avval tizimga kiring' }, { status: 401 });

  const { id } = await ctx.params;

  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Ma’lumot noto‘g‘ri' }, { status: 400 });
  }

  const [row] = await db
    .select({ leadId: leads.id })
    .from(leads)
    .innerJoin(pages, eq(pages.id, leads.pageId))
    .where(and(eq(leads.id, id), eq(pages.userId, user.id)))
    .limit(1);

  if (!row) return NextResponse.json({ error: 'Ariza topilmadi' }, { status: 404 });

  const patch: { status?: string; note?: string | null } = {};
  if (body.status !== undefined) patch.status = body.status;
  if (body.note !== undefined) patch.note = body.note?.trim() || null;

  await db.update(leads).set(patch).where(eq(leads.id, id));
  return NextResponse.json({ ok: true, ...patch });
}
