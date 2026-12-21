import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { pages } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { getFunnel, getDaily, getSources, getRecent, type Period } from '@/lib/analytics';
import { StatTiles } from '@/components/analytics/StatTiles';
import { FunnelChart } from '@/components/analytics/FunnelChart';
import { TrendChart } from '@/components/analytics/TrendChart';
import { SourceBars } from '@/components/analytics/SourceBars';
import { formatSom } from '@/lib/money';

export const dynamic = 'force-dynamic';

const PERIODS: { days: Period; label: string }[] = [
  { days: 7, label: '7 kun' },
  { days: 30, label: '30 kun' },
  { days: 90, label: '90 kun' },
];

export default async function AnalyticsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ d?: string }>;
}) {
  const user = await getUser();
  if (!user) redirect('/login');

  const { id } = await params;
  const { d } = await searchParams;
  const days: Period = d === '7' ? 7 : d === '90' ? 90 : 30;

  const [page] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.userId, user.id)))
    .limit(1);
  if (!page) notFound();

  const [funnel, daily, sources, recent] = await Promise.all([
    getFunnel(page.id, days),
    getDaily(page.id, days),
    getSources(page.id, days),
    getRecent(page.id),
  ]);

  return (
    <div className="min-h-dvh bg-[var(--app-bg)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--app-bg)]/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <Link href={`/dashboard/p/${page.id}`} className="text-[var(--ink-2)] transition hover:text-[var(--ink)]" aria-label="Orqaga">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <span className="min-w-0 flex-1 truncate text-[14px] font-medium">
            {page.title || page.slug} — statistika
          </span>

          {/* Davr filtri — grafiklar ustida, bitta qatorda */}
          <div className="flex gap-1 rounded-lg border border-[var(--line)] p-0.5">
            {PERIODS.map((p) => (
              <Link
                key={p.days}
                href={`/dashboard/p/${page.id}/analytics?d=${p.days}`}
                className={`rounded-md px-2.5 py-1 text-[12px] transition ${
                  days === p.days ? 'bg-[var(--surface-2)] text-[var(--ink)]' : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
                }`}
              >
                {p.label}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6">
        <StatTiles funnel={funnel} />

        <div className="grid items-start gap-4 lg:grid-cols-2">
          <FunnelChart funnel={funnel} />
          <div className="flex flex-col gap-4">
            <TrendChart daily={daily} />
            <SourceBars sources={sources} />
            <Link
              href={`/dashboard/p/${page.id}/utm`}
              className="group flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 transition hover:border-[var(--brand)]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)]/10 text-[var(--brand)]">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
                  <circle cx="7.5" cy="7.5" r="1.5" />
                </svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold">UTM havolalar</span>
                <span className="block text-[12px] text-[var(--ink-3)]">
                  Har bir stories, post va bloger uchun alohida havola — qaysi biri mijoz olib kelganini ko‘ring
                </span>
              </span>
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[var(--ink-3)] transition group-hover:text-[var(--brand)]" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <h3 className="text-[14px] font-semibold">Oxirgi arizalar</h3>
            {recent.leads.length === 0 ? (
              <p className="mt-4 text-[13px] text-[var(--ink-3)]">Hali ariza yo‘q</p>
            ) : (
              <div className="mt-3 flex flex-col divide-y divide-[var(--line)]">
                {recent.leads.map((l) => (
                  <div key={l.id} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] text-[var(--ink-2)]">{l.name ?? 'Ismsiz'}</p>
                      {l.message && (
                        <p className="truncate text-[12px] text-[var(--ink-3)]">{l.message}</p>
                      )}
                    </div>
                    {l.phone && (
                      <a href={`tel:${l.phone}`} className="shrink-0 text-[12px] text-[var(--brand)]">
                        {l.phone}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <h3 className="text-[14px] font-semibold">Oxirgi buyurtmalar</h3>
            {recent.orders.length === 0 ? (
              <p className="mt-4 text-[13px] text-[var(--ink-3)]">Hali buyurtma yo‘q</p>
            ) : (
              <div className="mt-3 flex flex-col divide-y divide-[var(--line)]">
                {recent.orders.map((o) => (
                  <div key={o.id} className="flex items-center gap-3 py-2.5">
                    <span className="shrink-0 text-[12px] text-[var(--ink-3)]">№{o.number}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] text-[var(--ink-2)]">{o.customerName}</p>
                      <p className="truncate text-[12px] text-[var(--ink-3)]">
                        {o.items.length} ta mahsulot ·{' '}
                        {{ payme: 'Payme', click: 'Click', cash: 'Naqd' }[o.paymentMethod] ??
                          o.paymentMethod}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[13px] font-semibold tabular-nums">{formatSom(o.total)}</p>
                      <p className="text-[11px] text-[var(--ink-3)]">
                        {{ new: 'yangi', paid: 'to‘langan', shipped: 'yo‘lda', done: 'yakunlandi', cancelled: 'bekor' }[
                          o.status
                        ] ?? o.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
