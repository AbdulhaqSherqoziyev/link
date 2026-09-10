import { desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { pages, orders, leads } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { tiyinToSom } from '@/lib/money';
import { STATUS_LABELS, PAYMENT_LABELS, dateOnly, whenShort } from '@/lib/crm';

export const runtime = 'nodejs';

/**
 * Buyurtma va arizalarni Excel uchun yuklab beradi.
 *
 * Nega `;` ajratgich: O'zbekistondagi Windows'da Excel odatda ro'yxat
 * ajratgichi sifatida nuqtali vergulni kutadi. Vergul bilan bersak,
 * hamma qator bitta katakka tushib qoladi.
 *
 * Nega BOM: busiz Excel faylni UTF-8 emas deb o'qiydi va o'zbekcha
 * harflar («o‘», «g‘») krakozyabra bo'lib ketadi.
 */

function cell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  // Ajratgich, qo'shtirnoq yoki qator ko'chishi bo'lsa — qo'shtirnoqqa olamiz
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(head: string[], rows: unknown[][]): string {
  const body = [head, ...rows].map((r) => r.map(cell).join(';')).join('\r\n');
  return `﻿${body}`; // BOM
}

export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return new Response('Avval tizimga kiring', { status: 401 });

  const url = new URL(req.url);
  const type = url.searchParams.get('type') === 'leads' ? 'leads' : 'orders';
  const statusFilter = url.searchParams.get('s') ?? '';
  const pageFilter = url.searchParams.get('p') ?? '';

  const owned = await db
    .select({ id: pages.id, title: pages.title, slug: pages.slug })
    .from(pages)
    .where(eq(pages.userId, user.id));
  const ids = owned.map((p) => p.id);
  if (!ids.length) return new Response('Sahifa yo‘q', { status: 404 });

  const nameOf = (id: string) => {
    const p = owned.find((x) => x.id === id);
    return p ? p.title || p.slug : '';
  };

  let csv: string;
  const stamp = dateOnly(new Date()).replace(/\./g, '-');

  if (type === 'orders') {
    const rows = (
      await db.select().from(orders).where(inArray(orders.pageId, ids)).orderBy(desc(orders.createdAt))
    ).filter((o) => (!statusFilter || o.status === statusFilter) && (!pageFilter || o.pageId === pageFilter));

    csv = toCsv(
      ['Raqam', 'Sana', 'Sahifa', 'Mijoz', 'Telefon', 'Manzil', 'Mahsulotlar', 'Summa (so‘m)', 'To‘lov', 'Holat', 'Mijoz izohi', 'Ichki izoh'],
      rows.map((o) => [
        o.number,
        whenShort(o.createdAt),
        nameOf(o.pageId),
        o.customerName,
        o.customerPhone,
        o.address ?? '',
        o.items.map((i) => `${i.title} x${i.qty}`).join(', '),
        // Excel o'zi yig'indi hisoblasin uchun raqam sifatida beriladi
        tiyinToSom(o.total),
        PAYMENT_LABELS[o.paymentMethod] ?? o.paymentMethod,
        STATUS_LABELS.orders[o.status] ?? o.status,
        o.comment ?? '',
        o.note ?? '',
      ]),
    );
  } else {
    const rows = (
      await db.select().from(leads).where(inArray(leads.pageId, ids)).orderBy(desc(leads.createdAt))
    ).filter((l) => (!statusFilter || l.status === statusFilter) && (!pageFilter || l.pageId === pageFilter));

    csv = toCsv(
      ['Sana', 'Sahifa', 'Ism', 'Telefon', 'Xabar', 'Qo‘shimcha', 'Holat', 'Ichki izoh'],
      rows.map((l) => [
        whenShort(l.createdAt),
        nameOf(l.pageId),
        l.name ?? '',
        l.phone ?? '',
        l.message ?? '',
        l.fields ? Object.entries(l.fields).map(([k, v]) => `${k}: ${v}`).join('; ') : '',
        STATUS_LABELS.leads[l.status] ?? l.status,
        l.note ?? '',
      ]),
    );
  }

  const file = `${type === 'orders' ? 'buyurtmalar' : 'arizalar'}-${stamp}.csv`;
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${file}"`,
      'Cache-Control': 'no-store',
    },
  });
}
