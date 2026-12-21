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

export type UtmLinkStat = {
  linkId: string;
  visitors: number;
  clicks: number;
  leads: number;
  purchases: number;
  /** Ariza YOKI buyurtma qoldirgan sessiyalar — ikkalasini qilgan bir marta */
  converted: number;
  revenue: number;
};

export type UtmReport = {
  links: UtmLinkStat[];
  /** Toshkent vaqti bo'yicha kunlar, bo'sh kunlar 0 bilan to'ldirilgan */
  daily: { day: string; visitors: number }[];
  /** 0..23 soat, Toshkent vaqti */
  hourly: { hour: number; visitors: number }[];
};

/** Mijozlar O'zbekistonda — soat va kun shu vaqt bo'yicha */
const TZ = 'Asia/Tashkent';

/**
 * UTM havolalar hisoboti.
 *
 * Har bir sessiya o'zi kelgan BIRINCHI UTM belgisiga biriktiriladi va
 * saqlangan havola bilan solishtiriladi. Bosish va arizada UTM yo'q —
 * ular sessiya orqali bog'lanadi. Bosqichlar unikal sessiyada sanaladi.
 * campaign berilsa, faqat o'sha kampaniya havolalari.
 */
export async function getUtmReport(
  pageId: string,
  days: Period = 30,
  campaign: string | null = null,
): Promise<UtmReport> {
  // Davr Toshkent vaqtidagi to'liq kunlar: «7 kun» = bugun + oldingi 6 kun.
  // Shunda raqamlar, jadval va kunlar grafigi bir xil sanaydi.
  // Raw SQL'da Date emas, ISO matn: drizzle postgres-js'da sana
  // serializatorini o'chirib qo'ygan, Date to'g'ridan-to'g'ri o'tmaydi
  const startDay = tashkentDay(new Date(Date.now() - (days - 1) * 86_400_000));
  const from = new Date(`${startDay}T00:00:00+05:00`).toISOString();

  const hits = sql`
    with first_touch as (
      select distinct on (session_id)
        session_id,
        created_at,
        coalesce(utm->>'source', '')   as source,
        coalesce(utm->>'medium', '')   as medium,
        coalesce(utm->>'campaign', '') as campaign,
        coalesce(utm->>'content', '')  as content
      from events
      where page_id = ${pageId}
        and type = 'view'
        and utm is not null
        and created_at >= ${from}::timestamptz
      order by session_id, created_at
    ),
    hits as (
      select f.session_id, f.created_at, l.id as link_id
      from first_touch f
      join utm_links l
        on l.page_id = ${pageId}
        and l.source = f.source and l.medium = f.medium
        and l.campaign = f.campaign and l.content = f.content
      ${campaign !== null ? sql`where l.campaign = ${campaign}` : sql``}
    )
  `;

  const [linkRows, dayRows, hourRows] = await Promise.all([
    db.execute<Record<string, string | number>>(sql`
      ${hits}
      select
        h.link_id,
        count(distinct h.session_id)::int                                     as visitors,
        (count(distinct e.session_id) filter (where e.type = 'click'))::int    as clicks,
        (count(distinct e.session_id) filter (where e.type = 'lead'))::int     as leads,
        (count(distinct e.session_id) filter (where e.type = 'purchase'))::int as purchases,
        (count(distinct e.session_id) filter (where e.type in ('lead', 'purchase')))::int as converted,
        coalesce(sum(e.value) filter (where e.type = 'purchase'), 0)          as revenue
      from hits h
      left join events e
        on e.session_id = h.session_id
        and e.page_id = ${pageId}
        and e.type in ('click', 'lead', 'purchase')
        and e.created_at >= ${from}::timestamptz
      group by h.link_id
    `),
    db.execute<Record<string, string | number>>(sql`
      ${hits}
      select to_char((created_at at time zone ${TZ})::date, 'YYYY-MM-DD') as day, count(*)::int as visitors
      from hits group by 1
    `),
    db.execute<Record<string, string | number>>(sql`
      ${hits}
      select extract(hour from created_at at time zone ${TZ})::int as hour, count(*)::int as visitors
      from hits group by 1
    `),
  ]);

  const links = Array.from(linkRows, (r) => ({
    linkId: String(r.link_id),
    visitors: Number(r.visitors),
    clicks: Number(r.clicks),
    leads: Number(r.leads),
    purchases: Number(r.purchases),
    converted: Number(r.converted),
    revenue: Number(r.revenue),
  }));

  // Bo'sh kunlar ham grafikda ko'rinsin — aks holda «tanaffus» yo'qolib qoladi
  const byDay = new Map(Array.from(dayRows, (r) => [String(r.day), Number(r.visitors)]));
  const daily: UtmReport['daily'] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = tashkentDay(new Date(Date.now() - i * 86_400_000));
    daily.push({ day, visitors: byDay.get(day) ?? 0 });
  }

  const byHour = new Map(Array.from(hourRows, (r) => [Number(r.hour), Number(r.visitors)]));
  const hourly = Array.from({ length: 24 }, (_, hour) => ({ hour, visitors: byHour.get(hour) ?? 0 }));

  return { links, daily, hourly };
}

/** Sana Toshkent vaqtida, "YYYY-MM-DD" (UTC+5, yozgi vaqt yo'q) */
function tashkentDay(d: Date): string {
  return new Date(d.getTime() + 5 * 3_600_000).toISOString().slice(0, 10);
}
