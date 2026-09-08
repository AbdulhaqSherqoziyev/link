import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { leads, pages, events } from '@/db/schema';
import { sendMessage, escapeHtml } from '@/lib/telegram';

export const runtime = 'nodejs';

const schema = z.object({
  pageId: z.string().uuid(),
  blockId: z.string().max(40).optional(),
  // Voronkani bog'lash uchun tashrifchining sessiyasi
  sessionId: z.string().max(40).optional(),
  fields: z.record(z.string().max(32), z.string().max(2000)),
});

export async function POST(req: Request) {
  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Ma‘lumot noto‘g‘ri' }, { status: 400 });
  }

  const [page] = await db.select().from(pages).where(eq(pages.id, body.pageId)).limit(1);
  if (!page) return NextResponse.json({ error: 'Sahifa topilmadi' }, { status: 404 });

  // Keng tarqalgan kalitlarni alohida ustunlarga ajratamiz — filtrlash oson bo'lsin
  const f = body.fields;
  const name = f.name ?? f.ism ?? f.fio ?? null;
  const phone = f.phone ?? f.tel ?? f.telefon ?? null;
  const message = f.msg ?? f.message ?? f.izoh ?? f.comment ?? null;

  const [lead] = await db
    .insert(leads)
    .values({
      pageId: page.id,
      blockId: body.blockId ?? null,
      name,
      phone,
      message,
      fields: f,
    })
    .returning();

  await db.insert(events).values({
    pageId: page.id,
    type: 'lead',
    blockId: body.blockId ?? null,
    sessionId: body.sessionId ?? `lead_${lead.id.slice(0, 30)}`,
  });

  // Sotuvchiga darhol Telegram'ga xabar
  if (page.notifyChatId) {
    const rows = Object.entries(f)
      .map(([k, v]) => `<b>${escapeHtml(k)}:</b> ${escapeHtml(v)}`)
      .join('\n');
    await sendMessage(
      page.notifyChatId,
      `🔔 <b>Yangi ariza</b> — ${escapeHtml(page.title || page.slug)}\n\n${rows}`,
    );
  }

  return NextResponse.json({ ok: true, id: lead.id });
}
