import Link from 'next/link';
import { redirect } from 'next/navigation';
import { desc, eq, count, sum, and, sql } from 'drizzle-orm';
import { db } from '@/db';
import { pages, leads, orders, events } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { aiGeneratorEnabled } from '@/lib/features';
import { formatSom } from '@/lib/money';
import { LogoWordmark } from '@/components/Logo';
import { SupportLink } from '@/components/SupportLink';
import { LangSwitch } from '@/components/LangSwitch';
import { getAdminDict } from '@/lib/admin-locale';
import { NewPage } from './NewPage';
import { inArray } from 'drizzle-orm';
import { CopyLink } from './CopyLink';

// Panel qidiruvda kerak emas
export const metadata = { title: 'Boshqaruv', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

function nf(n: number): string {
  return n.toLocaleString('en-US').replace(/,/g, ' ');
}

export default async function Dashboard() {
  const user = await getUser();
  if (!user) redirect('/login');

  const { locale, t } = await getAdminDict();

  const list = await db
    .select()
    .from(pages)
    .where(eq(pages.userId, user.id))
    .orderBy(desc(pages.updatedAt));

  const stats = await Promise.all(
    list.map(async (p) => {
      const [[v], [l], [o]] = await Promise.all([
        db.select({ n: count() }).from(events).where(and(eq(events.pageId, p.id), eq(events.type, 'view'))),
        db.select({ n: count() }).from(leads).where(eq(leads.pageId, p.id)),
        db.select({ n: count(), total: sum(orders.total) }).from(orders).where(eq(orders.pageId, p.id)),
      ]);
      return { views: v.n, leads: l.n, orders: o.n, revenue: Number(o.total ?? 0) };
    }),
  );

  const total = stats.reduce(
    (a, s) => ({
      views: a.views + s.views,
      leads: a.leads + s.leads,
      orders: a.orders + s.orders,
      revenue: a.revenue + s.revenue,
    }),
    { views: 0, leads: 0, orders: 0, revenue: 0 },
  );

  // Ishlov berilmagan buyurtma va arizalar — panelda darhol ko'rinsin
  const ids = list.map((p) => p.id);
  const [fresh] = ids.length
    ? await db
        .select({
          orders: sql<number>`count(*) filter (where ${orders.status} = 'new')`.mapWith(Number),
        })
        .from(orders)
        .where(inArray(orders.pageId, ids))
    : [{ orders: 0 }];
  const [freshLeads] = ids.length
    ? await db
        .select({
          leads: sql<number>`count(*) filter (where ${leads.status} = 'new')`.mapWith(Number),
        })
        .from(leads)
        .where(inArray(leads.pageId, ids))
    : [{ leads: 0 }];
  const todo = (fresh?.orders ?? 0) + (freshLeads?.leads ?? 0);

  const who = user.name ?? user.telegramUsername ?? user.phone ?? '';
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const host = base.replace(/^https?:\/\//, '').replace(/\/$/, '');

  const summary = [
    { label: t.views, value: nf(total.views) },
    { label: t.tabLeads, value: nf(total.leads) },
    { label: t.tabOrders, value: nf(total.orders) },
    { label: t.revenue, value: formatSom(total.revenue, { currency: t.somShort }) },
  ];

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[var(--app-bg)] text-[var(--ink)]">
      {/* Bosh sahifadagi kabi yumshoq fon */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[560px] overflow-hidden">
        <div className="absolute left-1/2 top-[-30%] h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(79,110,247,0.10),transparent_68%)] blur-3xl" />
      </div>

      <header className="relative z-10 border-b border-[var(--line)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/">
            <LogoWordmark size={28} className="text-[16px]" />
          </Link>

          <div className="flex items-center gap-3">
            <LangSwitch value={locale} />
            <SupportLink label={t.supportShort} />
            {list.length > 0 && (
              <Link
                href="/dashboard/orders"
                className="flex items-center gap-2 rounded-lg border border-[var(--line-2)] bg-[var(--surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--ink-2)] shadow-sm transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
              >
                {t.tabOrders}
                {todo > 0 && (
                  <span className="rounded-full bg-[var(--brand)] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {todo}
                  </span>
                )}
              </Link>
            )}
            {who && (
              <span className="hidden items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] py-1 pl-1 pr-3 sm:flex">
                {user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- tashqi avatar
                  <img src={user.avatarUrl} alt="" className="h-6 w-6 rounded-full object-cover" />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface-2)] text-[11px] font-bold">
                    {who[0]?.toUpperCase()}
                  </span>
                )}
                <span className="text-[13px] text-[var(--ink-2)]">{who}</span>
              </span>
            )}
            <form action="/api/auth/logout" method="post">
              <button className="rounded-lg px-2.5 py-1.5 text-[13px] text-[var(--ink-3)] transition hover:bg-[var(--surface-2)] hover:text-[var(--ink)]">
                {t.logout}
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-5 py-8">
        {list.length > 0 && (
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {summary.map((s) => (
              <div key={s.label} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm">
                <p className="text-[12px] text-[var(--ink-3)]">{s.label}</p>
                <p className="mt-1 text-[22px] font-bold tabular-nums">{s.value}</p>
              </div>
            ))}
          </section>
        )}

        <div className="mb-4 mt-8 flex items-center justify-between gap-4">
          <h1 className="text-[17px] font-semibold">
            {t.yourPages}
            {list.length > 0 && <span className="ml-1.5 text-[var(--ink-3)]">{list.length}</span>}
          </h1>
          <NewPage aiEnabled={aiGeneratorEnabled()} />
        </div>

        {list.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--line)] px-6 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface)]">
              <svg viewBox="0 0 24 24" className="h-7 w-7 stroke-white/40" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
                <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
              </svg>
            </span>
            <p className="mt-4 font-semibold">{t.noPages}</p>
            <p className="mx-auto mt-1.5 max-w-xs text-[14px] leading-relaxed text-[var(--ink-3)]">
              {t.noPagesHint}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {list.map((p, i) => {
              const st = stats[i];
              const url = `${base.replace(/\/$/, '')}/${p.slug}`;
              const cells = [
                { v: nf(st.views), l: t.viewShort },
                { v: nf(st.leads), l: t.leadShort },
                { v: nf(st.orders), l: t.orderShort },
                { v: formatSom(st.revenue, { withCurrency: false }), l: t.somShort },
              ];

              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm transition duration-300 hover:border-[var(--line)] hover:bg-[var(--surface-2)] sm:p-5"
                >
                  {/* Keng ekranda bitta qator, torda ustma-ust */}
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
                    {/* Kim */}
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      {p.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- foydalanuvchi avatari
                        <img src={p.avatarUrl} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                      ) : (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--brand)]/30 to-[#c2456b]/30 text-lg font-bold">
                          {(p.title || p.slug)[0]?.toUpperCase()}
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-semibold">{p.title || p.slug}</p>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                              p.published ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)]' : 'bg-[var(--surface-2)] text-[var(--ink-3)]'
                            }`}
                          >
                            {p.published ? t.published : t.draft}
                          </span>
                        </div>
                        <div className="-ml-2 mt-0.5 flex items-center gap-1">
                          <span className="truncate pl-2 text-[13px] text-[var(--ink-3)]">{host}/{p.slug}</span>
                          <CopyLink url={url} />
                          <Link
                            href={`/dashboard/p/${p.id}/utm`}
                            title="Har bir reklama va post uchun alohida havola"
                            className="flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-[12px] text-[var(--ink-3)] transition hover:bg-[var(--surface-2)] hover:text-[var(--brand)]"
                          >
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
                              <circle cx="7.5" cy="7.5" r="1.5" />
                            </svg>
                            <span className="sm:hidden">UTM</span>
                            <span className="hidden sm:inline">UTM havola</span>
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Raqamlar */}
                    <div className="grid grid-cols-4 gap-x-4 gap-y-2 rounded-xl bg-[var(--surface-2)] px-3 py-2.5 lg:shrink-0 lg:bg-transparent lg:px-0 lg:py-0">
                      {cells.map((c) => (
                        <div key={c.l} className="min-w-[74px] text-center">
                          <p className="text-[15px] font-bold tabular-nums">{c.v}</p>
                          <p className="text-[11px] text-[var(--ink-3)]">{c.l}</p>
                        </div>
                      ))}
                    </div>

                    {/* Amallar */}
                    <div className="grid grid-cols-3 gap-2 lg:shrink-0 lg:flex">
                      <Link
                        href={`/${p.slug}`}
                        target="_blank"
                        className="flex min-h-9 items-center justify-center rounded-lg border border-[var(--line-2)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--ink-2)] shadow-sm transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
                      >
                        {t.open}
                      </Link>
                      <Link
                        href={`/dashboard/p/${p.id}/analytics`}
                        className="flex min-h-9 items-center justify-center rounded-lg border border-[var(--line-2)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--ink-2)] shadow-sm transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
                      >
                        {t.stats}
                      </Link>
                      <Link
                        href={`/dashboard/p/${p.id}`}
                        className="flex min-h-9 items-center justify-center rounded-lg bg-[var(--ink)] px-3 text-[13px] font-medium text-white transition hover:opacity-90"
                      >
                        {t.edit}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Profilaktika eslatmasi — kichik, chunki bu asosiy narsa emas */}
        {!aiGeneratorEnabled() && (
          <p className="mt-8 flex items-center justify-center gap-2 text-[12px] text-[var(--ink-3)]">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5M12 16.5v.5" strokeLinecap="round" />
            </svg>
            {t.aiMaintenance}
          </p>
        )}

        <SupportLink variant="banner" title={t.supportTitle} text={t.supportText} button={t.supportBtn} />
      </main>
    </div>
  );
}
