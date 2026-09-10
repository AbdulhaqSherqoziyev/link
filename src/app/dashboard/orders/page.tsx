import Link from 'next/link';
import { redirect } from 'next/navigation';
import { desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { pages, orders, leads } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { whenShort, dateOnly } from '@/lib/crm';
import { getAdminDict } from '@/lib/admin-locale';
import { SupportLink } from '@/components/SupportLink';
import { LangSwitch } from '@/components/LangSwitch';
import { CrmBoard, type OrderRow, type LeadRow } from './CrmBoard';

export const metadata = { title: 'CRM', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

/** Bir sotuvchi uchun real chegara. Oshsa interfeysda aytiladi. */
const CAP = 2000;

/**
 * Ma'lumot bir marta yuklanadi va brauzerga beriladi — qidiruv, filtr va
 * bo'lim almashtirish shu yerda, serverga bormasdan bajariladi.
 * Sabab: serverga ping ~120ms, TLS bilan birinchi bayt ~500ms; har bosishda
 * sahifa qayta yuklansa foydalanuvchi buni "sekin" deb his qiladi.
 */
export default async function CrmPage() {
  const user = await getUser();
  if (!user) redirect('/login');

  const { locale, t } = await getAdminDict();

  const owned = await db
    .select({ id: pages.id, title: pages.title, slug: pages.slug })
    .from(pages)
    .where(eq(pages.userId, user.id));
  const ids = owned.map((p) => p.id);

  // Ikkala so'rov birga ketadi — ketma-ket kutish shart emas
  const [orderRows, leadRows] = ids.length
    ? await Promise.all([
        db.select().from(orders).where(inArray(orders.pageId, ids)).orderBy(desc(orders.createdAt)).limit(CAP),
        db.select().from(leads).where(inArray(leads.pageId, ids)).orderBy(desc(leads.createdAt)).limit(CAP),
      ])
    : [[], []];

  // Sanalar shu yerda formatlanadi: brauzerda qilinsa server va klient vaqt
  // mintaqasi farq qilib, hidratsiya xatosi chiqardi.
  const o: OrderRow[] = orderRows.map((r) => ({
    id: r.id,
    pageId: r.pageId,
    number: r.number,
    name: r.customerName,
    phone: r.customerPhone,
    address: r.address,
    comment: r.comment,
    items: r.items.map((i) => ({ title: i.title, qty: i.qty })),
    total: r.total,
    payment: r.paymentMethod,
    status: r.status,
    note: r.note,
    ts: r.createdAt.getTime(),
    when: whenShort(r.createdAt, locale),
    day: dateOnly(r.createdAt),
  }));

  const l: LeadRow[] = leadRows.map((r) => ({
    id: r.id,
    pageId: r.pageId,
    name: r.name,
    phone: r.phone,
    message: r.message,
    fields: r.fields,
    status: r.status,
    note: r.note,
    ts: r.createdAt.getTime(),
    when: whenShort(r.createdAt, locale),
    day: dateOnly(r.createdAt),
  }));

  return (
    <div className="relative min-h-dvh bg-[var(--app-bg)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-4">
          <Link href="/dashboard" className="text-[var(--ink-3)] transition hover:text-[var(--ink)]" aria-label={t.back}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <span className="flex-1 truncate text-[15px] font-semibold">{t.crmTitle}</span>
          <LangSwitch value={locale} />
          <SupportLink label={t.supportShort} />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-6">
        <CrmBoard
          t={t}
          orders={o}
          leads={l}
          pages={owned.map((p) => ({ id: p.id, name: p.title || p.slug }))}
          truncated={orderRows.length >= CAP || leadRows.length >= CAP}
          cap={CAP}
        />
      </main>
    </div>
  );
}
