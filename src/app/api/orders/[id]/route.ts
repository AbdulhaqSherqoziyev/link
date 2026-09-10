import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { orders, pages } from '@/db/schema';
import { getUser } from '@/lib/auth';

export const runtime = 'nodejs';

export const ORDER_STATUSES = ['new', 'paid', 'shipped', 'done', 'cancelled'] as const;

const schema = z.object({ status: z.enum(ORDER_STATUSES) });

/** Buyurtma holatini o'zgartiradi. Faqat sahifa egasi. */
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

  // Buyurtma shu foydalanuvchining sahifasiga tegishlimi
  const [row] = await db
    .select({ orderId: orders.id })
    .from(orders)
    .innerJoin(pages, eq(pages.id, orders.pageId))
    .where(and(eq(orders.id, id), eq(pages.userId, user.id)))
    .limit(1);

  if (!row) return NextResponse.json({ error: 'Buyurtma topilmadi' }, { status: 404 });

  await db.update(orders).set({ status: body.status }).where(eq(orders.id, id));
  return NextResponse.json({ ok: true, status: body.status });
}
