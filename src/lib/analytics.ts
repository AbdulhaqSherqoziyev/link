import { sql, eq, and, gte, count, countDistinct, sum, desc } from 'drizzle-orm';
import { db } from '@/db';
import { events, orders, leads } from '@/db/schema';

export type Funnel = {
  views: number;
  visitors: number;
  clicks: number;
  leads: number;
  purchases: number;
  revenue: number;
};

export type Period = 7 | 30 | 90;

function since(days: Period): Date {
  return new Date(Date.now() - days * 86_400_000);
}

/**
 * Asosiy voronka: ko'rish -> bosish -> ariza -> to'lov.
 * Taplink faqat birinchi ikkitasini ko'rsatadi — biz oxirigacha kuzatamiz.
 */
export async function getFunnel(pageId: string, days: Period = 30): Promise<Funnel> {
  const from = since(days);

  const [rows] = await db
    .select({
      views: sql<number>`count(*) filter (where ${events.type} = 'view')`.mapWith(Number),
      // Voronkaning har bosqichi UNIKAL SESSIYADA sanaladi.
      // Hodisalarni sanasak bir odamning 3 ta bosishi konversiyani
      // 100% dan oshirib yuborardi.
      visitors: sql<number>`count(distinct ${events.sessionId}) filter (where ${events.type} = 'view')`.mapWith(Number),
      clicks: sql<number>`count(distinct ${events.sessionId}) filter (where ${events.type} = 'click')`.mapWith(Number),
      leads: sql<number>`count(distinct ${events.sessionId}) filter (where ${events.type} = 'lead')`.mapWith(Number),
      purchases: sql<number>`count(distinct ${events.sessionId}) filter (where ${events.type} = 'purchase')`.mapWith(Number),
      revenue: sql<number>`coalesce(sum(${events.value}) filter (where ${events.type} = 'purchase'), 0)`.mapWith(Number),
    })
    .from(events)
    .where(and(eq(events.pageId, pageId), gte(events.createdAt, from)));

  return rows ?? { views: 0, visitors: 0, clicks: 0, leads: 0, purchases: 0, revenue: 0 };
}

/** Kunlik dinamika — grafik uchun */
export async function getDaily(pageId: string, days: Period = 30) {
  const from = since(days);

  return db
    .select({
      day: sql<string>`to_char(date_trunc('day', ${events.createdAt}), 'YYYY-MM-DD')`,
      views: sql<number>`count(*) filter (where ${events.type} = 'view')`.mapWith(Number),
      clicks: sql<number>`count(*) filter (where ${events.type} = 'click')`.mapWith(Number),
      conversions: sql<number>`count(*) filter (where ${events.type} in ('lead','purchase'))`.mapWith(Number),
    })
    .from(events)
    .where(and(eq(events.pageId, pageId), gte(events.createdAt, from)))
    .groupBy(sql`date_trunc('day', ${events.createdAt})`)
    .orderBy(sql`date_trunc('day', ${events.createdAt})`);
}

/** Trafik qayerdan keladi — reklamani qayerga qo'yishni shu ko'rsatadi */
export async function getSources(pageId: string, days: Period = 30) {
  const from = since(days);

  return db
    .select({
      source: sql<string>`coalesce(${events.source}, 'direct')`,
      visitors: countDistinct(events.sessionId),
    })
    .from(events)
    .where(and(eq(events.pageId, pageId), eq(events.type, 'view'), gte(events.createdAt, from)))
    .groupBy(sql`coalesce(${events.source}, 'direct')`)
    .orderBy(desc(countDistinct(events.sessionId)))
    .limit(8);
}

/** Qaysi blok ishlayapti — qaysi tugma bosilyapti */
export async function getBlockClicks(pageId: string, days: Period = 30) {
  const from = since(days);

  return db
    .select({ blockId: events.blockId, clicks: count() })
    .from(events)
    .where(and(eq(events.pageId, pageId), eq(events.type, 'click'), gte(events.createdAt, from)))
    .groupBy(events.blockId)
    .orderBy(desc(count()))
    .limit(20);
}

/** Oxirgi arizalar va buyurtmalar */
export async function getRecent(pageId: string) {
  const [recentLeads, recentOrders] = await Promise.all([
    db.select().from(leads).where(eq(leads.pageId, pageId)).orderBy(desc(leads.createdAt)).limit(10),
    db.select().from(orders).where(eq(orders.pageId, pageId)).orderBy(desc(orders.createdAt)).limit(10),
  ]);
  return { leads: recentLeads, orders: recentOrders };
}

/** Umumiy tushum (barcha vaqt uchun) */
export async function getRevenue(pageId: string): Promise<number> {
  const [row] = await db
    .select({ total: sum(orders.total) })
    .from(orders)
    .where(and(eq(orders.pageId, pageId), eq(orders.status, 'paid')));
  return Number(row?.total ?? 0);
}
