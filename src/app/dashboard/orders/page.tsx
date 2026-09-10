import Link from 'next/link';
import { redirect } from 'next/navigation';
import { desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { pages, orders, leads } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { formatSom } from '@/lib/money';
import { SupportLink } from '@/components/SupportLink';
import { StatusSelect } from './StatusSelect';

export const metadata = { title: 'Buyurtmalar', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

function when(d: Date): string {
  const M = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
  const t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${d.getDate()}-${M[d.getMonth()]}, ${t}`;
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getUser();
  if (!user) redirect('/login');

  const { tab } = await searchParams;
  const showLeads = tab === 'leads';

  const owned = await db.select({ id: pages.id, title: pages.title, slug: pages.slug })
    .from(pages).where(eq(pages.userId, user.id));
  const ids = owned.map((p) => p.id);
  const nameOf = (id: string) => {
    const p = owned.find((x) => x.id === id);
    return p ? p.title || p.slug : '';
  };

  const orderRows = ids.length
    ? await db.select().from(orders).where(inArray(orders.pageId, ids)).orderBy(desc(orders.createdAt)).limit(200)
    : [];
  const leadRows = ids.length
    ? await db.select().from(leads).where(inArray(leads.pageId, ids)).orderBy(desc(leads.createdAt)).limit(200)
    : [];

  const newOrders = orderRows.filter((o) => o.status === 'new').length;
  const newLeads = leadRows.filter((l) => l.status === 'new').length;

  const tabs = [
    { id: '', label: 'Buyurtmalar', n: orderRows.length, fresh: newOrders },
    { id: 'leads', label: 'Arizalar', n: leadRows.length, fresh: newLeads },
  ];

  return (
    <div className="relative min-h-dvh bg-[var(--app-bg)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-5 py-4">
          <Link href="/dashboard" className="text-[var(--ink-3)] transition hover:text-[var(--ink)]" aria-label="Orqaga">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <span className="flex-1 text-[15px] font-semibold">Buyurtmalar va arizalar</span>
          <SupportLink />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-6">
        <div className="mb-5 flex gap-2">
          {tabs.map((t) => (
            <Link
              key={t.id}
              href={t.id ? '/dashboard/orders?tab=leads' : '/dashboard/orders'}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-[14px] font-medium transition ${
                (t.id === 'leads') === showLeads
                  ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--ink)]'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--line-2)]'
              }`}
            >
              {t.label}
              <span className="text-[var(--ink-3)]">{t.n}</span>
              {t.fresh > 0 && (
                <span className="rounded-full bg-[var(--brand)] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {t.fresh}
                </span>
              )}
            </Link>
          ))}
        </div>

        {!showLeads && (
          orderRows.length === 0 ? (
            <Empty text="Hali buyurtma yo‘q" hint="Sahifangizga mahsulot qo‘shsangiz, buyurtmalar shu yerda ko‘rinadi." />
          ) : (
            <div className="flex flex-col gap-2.5">
              {orderRows.map((o) => (
                <div key={o.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-semibold">
                        №{o.number}
                        <span className="text-[13px] font-normal text-[var(--ink-3)]">{nameOf(o.pageId)}</span>
                      </p>
                      <p className="mt-0.5 text-[13px] text-[var(--ink-2)]">
                        {o.customerName} ·{' '}
                        <a href={`tel:${o.customerPhone}`} className="text-[var(--brand)]">{o.customerPhone}</a>
                      </p>
                      {o.address && <p className="text-[13px] text-[var(--ink-3)]">{o.address}</p>}
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[15px] font-bold tabular-nums">{formatSom(o.total)}</span>
                      <StatusSelect kind="orders" id={o.id} value={o.status} />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--line)] pt-3 text-[13px] text-[var(--ink-2)]">
                    {o.items.map((it, i) => (
                      <span key={i}>{it.title} × {it.qty}</span>
                    ))}
                  </div>

                  <p className="mt-2 text-[11px] text-[var(--ink-3)]">
                    {when(o.createdAt)} ·{' '}
                    {{ payme: 'Payme', click: 'Click', cash: 'Naqd' }[o.paymentMethod] ?? o.paymentMethod}
                  </p>
                </div>
              ))}
            </div>
          )
        )}

        {showLeads && (
          leadRows.length === 0 ? (
            <Empty text="Hali ariza yo‘q" hint="Sahifangizga «Ariza formasi» blokini qo‘shing." />
          ) : (
            <div className="flex flex-col gap-2.5">
              {leadRows.map((l) => (
                <div key={l.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-semibold">
                        {l.name ?? 'Ismsiz'}
                        <span className="text-[13px] font-normal text-[var(--ink-3)]">{nameOf(l.pageId)}</span>
                      </p>
                      {l.phone && (
                        <a href={`tel:${l.phone}`} className="text-[13px] text-[var(--brand)]">{l.phone}</a>
                      )}
                    </div>
                    <StatusSelect kind="leads" id={l.id} value={l.status} />
                  </div>

                  {l.message && (
                    <p className="mt-2 border-t border-[var(--line)] pt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
                      {l.message}
                    </p>
                  )}
                  <p className="mt-2 text-[11px] text-[var(--ink-3)]">{when(l.createdAt)}</p>
                </div>
              ))}
            </div>
          )
        )}
      </main>
    </div>
  );
}

function Empty({ text, hint }: { text: string; hint: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-[var(--line-2)] px-6 py-16 text-center">
      <p className="font-semibold">{text}</p>
      <p className="mx-auto mt-1.5 max-w-xs text-[14px] leading-relaxed text-[var(--ink-3)]">{hint}</p>
    </div>
  );
}
