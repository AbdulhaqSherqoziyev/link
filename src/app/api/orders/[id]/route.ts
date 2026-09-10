import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { orders, pages } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { ORDER_STATUSES } from '@/lib/crm';

export const runtime = 'nodejs';

export { ORDER_STATUSES };

/**
 * Holat va/yoki izoh. Ikkalasi ham ixtiyoriy, lekin kamida bittasi kerak —
 * aks holda bo'sh so'rov bazaga tegib, hech narsani o'zgartirmasdi.
 */
const schema = z
  .object({
    status: z.enum(ORDER_STATUSES).optional(),
    note: z.string().max(2000).nullable().optional(),
  })
  .refine((v) => v.status !== undefined || v.note !== undefined, {
    message: 'O‘zgartirish uchun holat yoki izoh kerak',
  });

/** Buyurtmani yangilaydi. Faqat sahifa egasi. */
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

  // Buyurtma shu foydalanuvchining sahifasiga tegishlimi.
  // Bu tekshiruvsiz boshqa odamning buyurtmasini o'zgartirish mumkin bo'lardi.
  const [row] = await db
    .select({ orderId: orders.id })
    .from(orders)
    .innerJoin(pages, eq(pages.id, orders.pageId))
    .where(and(eq(orders.id, id), eq(pages.userId, user.id)))
    .limit(1);

  if (!row) return NextResponse.json({ error: 'Buyurtma topilmadi' }, { status: 404 });

  const patch: { status?: string; note?: string | null } = {};
  if (body.status !== undefined) patch.status = body.status;
  if (body.note !== undefined) patch.note = body.note?.trim() || null;

  await db.update(orders).set(patch).where(eq(orders.id, id));
  return NextResponse.json({ ok: true, ...patch });
}
