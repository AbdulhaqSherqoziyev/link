import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq, and, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { orders, pages, products, events, type OrderItem } from '@/db/schema';
import { sendMessage, escapeHtml } from '@/lib/telegram';
import { buildPaymentUrl } from '@/lib/payments';
import { formatSom } from '@/lib/money';
import { paymentsEnabled } from '@/lib/features';

export const runtime = 'nodejs';

const schema = z.object({
  pageId: z.string().uuid(),
  // Voronkani bog'lash uchun tashrifchining sessiyasi
  sessionId: z.string().max(40).optional(),
  customerName: z.string().min(1).max(120),
  customerPhone: z.string().min(5).max(20),
  address: z.string().max(300).optional(),
  comment: z.string().max(500).optional(),
  paymentMethod: z.enum(['payme', 'click', 'cash']),
  items: z.array(z.object({ productId: z.string().uuid(), qty: z.number().int().min(1).max(99) })).min(1).max(50),
});

export async function POST(req: Request) {
  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Ma‘lumot noto‘g‘ri' }, { status: 400 });
  }

  // Interfeysga ishonmaymiz: onlayn to'lov o'chiq bo'lsa so'rov ham rad etiladi
  if (!paymentsEnabled() && body.paymentMethod !== 'cash')
    return NextResponse.json(
      { error: 'Onlayn to‘lov vaqtincha o‘chirilgan. Naqd to‘lovni tanlang.' },
      { status: 400 },
    );

  const [page] = await db.select().from(pages).where(eq(pages.id, body.pageId)).limit(1);
  if (!page) return NextResponse.json({ error: 'Sahifa topilmadi' }, { status: 404 });

  // Narxlar HAR DOIM bazadan olinadi — klientdan kelgan summaga ishonmaymiz
  const ids = body.items.map((i) => i.productId);
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.pageId, page.id), inArray(products.id, ids), eq(products.active, true)));

  if (rows.length !== ids.length)
    return NextResponse.json({ error: 'Ba‘zi mahsulotlar mavjud emas' }, { status: 400 });

  const items: OrderItem[] = [];
  for (const line of body.items) {
    const p = rows.find((r) => r.id === line.productId)!;
    if (p.stock !== null && p.stock < line.qty)
      return NextResponse.json({ error: `"${p.title}" yetarli emas` }, { status: 400 });
    items.push({ productId: p.id, title: p.title, price: p.price, qty: line.qty });
  }

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  // Tartib raqami sahifa bo'yicha ketma-ket: bir tranzaksiyada olinadi
  const order = await db.transaction(async (tx) => {
    const [{ next }] = await tx
      .select({ next: sql<number>`coalesce(max(${orders.number}), 0) + 1` })
      .from(orders)
      .where(eq(orders.pageId, page.id));

    const [created] = await tx
      .insert(orders)
      .values({
        pageId: page.id,
        number: next,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        address: body.address ?? null,
        comment: body.comment ?? null,
        items,
        total,
        paymentMethod: body.paymentMethod,
        status: 'new',
      })
      .returning();

    return created;
  });

  await db.insert(events).values({
    pageId: page.id,
    type: 'purchase',
    sessionId: body.sessionId ?? `order_${order.id.slice(0, 24)}`,
    value: total,
  });

  // Sotuvchiga xabar
  if (page.notifyChatId) {
    const lines = items
      .map((i) => `• ${escapeHtml(i.title)} × ${i.qty} — ${formatSom(i.price * i.qty)}`)
      .join('\n');
    const methodLabel = { payme: 'Payme', click: 'Click', cash: 'Naqd' }[body.paymentMethod];
    await sendMessage(
      page.notifyChatId,
      `🛒 <b>Yangi buyurtma №${order.number}</b>\n\n${lines}\n\n` +
        `<b>Jami:</b> ${formatSom(total)}\n` +
        `<b>To‘lov:</b> ${methodLabel}\n` +
        `<b>Mijoz:</b> ${escapeHtml(body.customerName)}\n` +
        `<b>Telefon:</b> ${escapeHtml(body.customerPhone)}` +
        (body.address ? `\n<b>Manzil:</b> ${escapeHtml(body.address)}` : ''),
    );
  }

  const paymentUrl = buildPaymentUrl(body.paymentMethod, {
    orderId: order.id,
    amountTiyin: total,
    slug: page.slug,
  });

  return NextResponse.json({ ok: true, id: order.id, number: order.number, total, paymentUrl });
}
