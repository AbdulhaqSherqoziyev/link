import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { eq, and, desc } from 'drizzle-orm';
import { db } from '@/db';
import { pages, utmLinks } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { getUtmReport, type Period, type UtmLinkStat } from '@/lib/analytics';
import { buildUtmUrl, kindLabel, langLabel } from '@/lib/utm';
import { formatSom } from '@/lib/money';
import { pct, shortDate } from '@/components/analytics/tokens';
import { CopyLink } from '@/app/dashboard/CopyLink';
import { PlanBuilder } from './PlanBuilder';
import { DeleteLink } from './DeleteLink';
import { PlaceBars, ColumnChart } from './UtmCharts';

export const metadata = { title: 'UTM havolalar — Taplink UZ' };
export const dynamic = 'force-dynamic';

const PERIODS: { days: Period; label: string }[] = [
  { days: 7, label: '7 kun' },
  { days: 30, label: '30 kun' },
  { days: 90, label: '90 kun' },
];

/** 12345 -> "12 345" (toLocaleString server ICU'siga bog'liq) */
function nf(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
}

const EMPTY: Omit<UtmLinkStat, 'linkId'> = {
  visitors: 0,
  clicks: 0,
  leads: 0,
  purchases: 0,
  converted: 0,
  revenue: 0,
};

export default async function UtmPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ d?: string; c?: string }>;
}) {
  const user = await getUser();
  if (!user) redirect('/login');

  const { id } = await params;
  const { d, c } = await searchParams;
  const days: Period = d === '7' ? 7 : d === '90' ? 90 : 30;

  const [page] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.userId, user.id)))
    .limit(1);
  if (!page) notFound();

  const links = await db
    .select()
    .from(utmLinks)
    .where(eq(utmLinks.pageId, page.id))
    .orderBy(desc(utmLinks.createdAt));

  // Kampaniyalar — yangisi oldin, har biri bir marta
  const campaigns: { slug: string; name: string }[] = [];
  for (const l of links) {
    if (!campaigns.some((x) => x.slug === l.campaign))
      campaigns.push({ slug: l.campaign, name: l.campaignName || 'Nomsiz' });
  }
  const active = c !== undefined && campaigns.some((x) => x.slug === c) ? c : null;

  const report = await getUtmReport(page.id, days, active);
  const statById = new Map(report.links.map((s) => [s.linkId, s]));

  const rows = links
    .filter((l) => active === null || l.campaign === active)
    .map((l) => ({ link: l, stat: statById.get(l.id) ?? EMPTY }))
    // Eng ko'p odam olib kelgani tepada; teng bo'lsa — yangisi (sort barqaror)
    .sort((a, b) => b.stat.visitors - a.stat.visitors);

  const total = rows.reduce(
    (t, r) => ({
      visitors: t.visitors + r.stat.visitors,
      clicks: t.clicks + r.stat.clicks,
      leads: t.leads + r.stat.leads,
      purchases: t.purchases + r.stat.purchases,
      converted: t.converted + r.stat.converted,
      revenue: t.revenue + r.stat.revenue,
    }),
    { visitors: 0, clicks: 0, leads: 0, purchases: 0, converted: 0, revenue: 0 },
  );

  // «Eng ko'p mijoz» belgisi faqat taqqoslash bor bo'lganda ma'noli
  const bestId =
    rows.length > 1 && rows.some((r) => r.stat.converted > 0)
      ? rows.reduce((top, r) => (r.stat.converted > top.stat.converted ? r : top)).link.id
      : null;

  const base = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');
  const pageUrl = `${base}/${page.slug}`;
  const host = pageUrl.replace(/^https?:\/\//, '');

  /** Filtr havolasi: biri o'zgaradi, ikkinchisi saqlanadi */
  const href = (q: { d?: Period; c?: string | null }) => {
    const sp = new URLSearchParams();
    const dd = q.d ?? days;
    if (dd !== 30) sp.set('d', String(dd));
    const cc = q.c === undefined ? active : q.c;
    if (cc !== null) sp.set('c', cc);
    const s = sp.toString();
    return `/dashboard/p/${page.id}/utm${s ? `?${s}` : ''}`;
  };

  const tiles = [
    { label: 'Kirdi', value: nf(total.visitors), hint: 'havolalar orqali' },
    { label: 'Ariza', value: nf(total.leads), hint: 'forma to‘ldirgan' },
    { label: 'Buyurtma', value: nf(total.purchases), hint: 'savatcha orqali' },
    { label: 'Tushum', value: formatSom(total.revenue), hint: `${pct(total.converted, total.visitors)} mijozga aylandi` },
  ];

  const tick = days === 7 ? 1 : days === 30 ? 5 : 15;
  const hh = (h: number) => String(h).padStart(2, '0');

  return (
    <div className="min-h-dvh bg-[var(--app-bg)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--app-bg)]/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <Link href="/dashboard" className="text-[var(--ink-2)] transition hover:text-[var(--ink)]" aria-label="Orqaga">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <span className="min-w-0 flex-1 truncate text-[14px] font-medium">
            {page.title || page.slug} — UTM havolalar
          </span>
          <Link
            href={`/dashboard/p/${page.id}/analytics`}
            className="hidden rounded-lg border border-[var(--line-2)] bg-[var(--surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--ink-2)] shadow-sm transition hover:border-[var(--brand)] hover:text-[var(--brand)] sm:block"
          >
            Statistika
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6">
        {/* Tushuntirish — havola yo'q bo'lsa ochiq, keyin yig'ilib turadi */}
        <details
          open={links.length === 0}
          className="group rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)]/10 text-[var(--brand)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.01" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold">UTM havola nima?</span>
              <span className="block text-[12px] text-[var(--ink-3)]">30 soniyada oddiy tilda</span>
            </span>
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[var(--ink-3)] transition group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>

          <div className="mt-4 grid gap-4 text-[14px] leading-relaxed text-[var(--ink-2)] lg:grid-cols-2">
            <div className="flex flex-col gap-3">
              <p>
                Reklamani ko‘p joyga berasiz: Kun.uz, Telegram kanallar, blogerlar. Hammasiga bitta havola bersangiz,{' '}
                <b className="text-[var(--ink)]">qaysi biri mijoz olib kelganini bilib bo‘lmaydi</b>.
              </p>
              <p>
                <b className="text-[var(--ink)]">UTM havola</b> — sahifangizning o‘sha havolasi, faqat oxiriga
                «qayerdan keldi» degan yorliq qo‘shilgan. Mijoz uchun hech narsa o‘zgarmaydi.
              </p>
              <div className="rounded-xl bg-[var(--surface-2)] p-3">
                <p className="break-all font-mono text-[12px] leading-relaxed">
                  <span className="text-[var(--ink)]">{host}</span>
                  <span className="text-[var(--brand)]">?utm_source=kun-uz&amp;utm_medium=telegram</span>
                </p>
                <p className="mt-1 text-[12px] text-[var(--ink-3)]">↑ «Kun.uz Telegram kanalidan keldi» degani</p>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <ol className="flex flex-col gap-2">
                {[
                  ['Jadvalni to‘ldiring', 'Qayerga reklama berayotganingizni yozing.'],
                  ['Havolalarni tarqating', 'Har bir kanal yoki saytga o‘z havolasini bering.'],
                  ['Natijani ko‘ring', 'Kim nechta odam, ariza va buyurtma olib kelgani shu yerda chiqadi.'],
                ].map(([t, s], i) => (
                  <li key={t} className="flex gap-3 rounded-xl border border-[var(--line)] p-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[12px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-[13px] font-semibold text-[var(--ink)]">{t}</span>
                      <span className="block text-[12.5px] text-[var(--ink-3)]">{s}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="rounded-xl bg-[var(--ok-bg)] px-3.5 py-3 text-[13px] text-[var(--ok-ink)]">
                <b>Misol:</b> Kun.uz’dan 120 kishi kirib, 9 tasi buyurtma berdi; Repost.uz’dan 300 kishi, lekin 2 ta
                buyurtma. Keyingi safar pulni Kun.uz’ga sarflash foydaliroq.
              </p>
            </div>
          </div>
        </details>

        {!page.published && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-800">
            Sahifa hali yopiq — havolalar mijozlarga ochilmaydi. Redaktorda{' '}
            <Link href={`/dashboard/p/${page.id}`} className="font-medium underline underline-offset-2">
              Sozlamalar → «Sahifa ochiq»
            </Link>{' '}
            ni yoqing.
          </p>
        )}

        <PlanBuilder
          pageId={page.id}
          pageUrl={pageUrl}
          campaigns={campaigns.filter((x) => x.slug).map((x) => x.name)}
        />

        {links.length > 0 && (
          <section className="mt-4 flex flex-col gap-4">
            <h2 className="text-[18px] font-semibold">Natijalar</h2>

            {/* Filtrlar — grafiklar ustida, bitta qatorda; hammasiga ta'sir qiladi */}
            <div className="flex flex-wrap items-center gap-2">
              {campaigns.length > 1 && (
                <div className="flex flex-wrap gap-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-0.5">
                  {[{ slug: null as string | null, name: 'Barcha kampaniyalar' }, ...campaigns].map((x) => (
                    <Link
                      key={x.slug ?? '*'}
                      href={href({ c: x.slug })}
                      scroll={false}
                      className={`rounded-md px-2.5 py-1 text-[12px] transition ${
                        active === x.slug
                          ? 'bg-[var(--brand)] font-medium text-white'
                          : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {x.name}
                    </Link>
                  ))}
                </div>
              )}
              <div className="flex gap-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-0.5">
                {PERIODS.map((p) => (
                  <Link
                    key={p.days}
                    href={href({ d: p.days })}
                    scroll={false}
                    className={`rounded-md px-2.5 py-1 text-[12px] transition ${
                      days === p.days
                        ? 'bg-[var(--surface-2)] font-medium text-[var(--ink)]'
                        : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {p.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Asosiy raqamlar */}
            {/* Telefonda summa uzun — u alohida to'liq qatorga tushadi */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-4">
              {tiles.map((t, i) => (
                <div
                  key={t.label}
                  className={`min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3 sm:p-4 ${
                    i === tiles.length - 1 ? 'col-span-3 lg:col-span-1' : ''
                  }`}
                >
                  <p className="text-[12px] text-[var(--ink-3)]">{t.label}</p>
                  <p className="mt-1 text-[20px] font-bold leading-tight sm:text-[24px]">{t.value}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--ink-3)]">{t.hint}</p>
                </div>
              ))}
            </div>

            <PlaceBars
              rows={rows.map(({ link: l, stat: s }) => ({
                id: l.id,
                label: l.place,
                sub: [kindLabel(l.kind), l.lang ? langLabel(l.lang) : '', l.format].filter(Boolean).join(' · '),
                visitors: s.visitors,
                clicks: s.clicks,
                leads: s.leads,
                purchases: s.purchases,
                converted: s.converted,
              }))}
            />

            <div className="grid gap-4 lg:grid-cols-2">
              <ColumnChart
                title="Kunlar bo‘yicha"
                subtitle="Qaysi kuni nechta odam kirdi"
                ticksEvery={tick}
                columns={report.daily.map((x) => ({
                  key: x.day,
                  tick: shortDate(x.day),
                  full: shortDate(x.day),
                  value: x.visitors,
                }))}
              />
              <ColumnChart
                title="Soatlar bo‘yicha"
                subtitle="Kunning qaysi soatida ko‘p kirishadi (Toshkent vaqti)"
                ticksEvery={3}
                columns={report.hourly.map((x) => ({
                  key: String(x.hour),
                  tick: hh(x.hour),
                  full: `${hh(x.hour)}:00 – ${hh((x.hour + 1) % 24)}:00`,
                  value: x.visitors,
                }))}
              />
            </div>

            {/* To'liq jadval — grafiklarning jadval ko'rinishi ham shu */}
            <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
              <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-5">
                <h3 className="text-[14px] font-semibold">Batafsil jadval</h3>
                <p className="text-[12px] text-[var(--ink-3)]">
                  Oxirgi {days} kun · eng ko‘p odam olib kelgani tepada
                </p>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[820px] text-[13px]">
                  <thead>
                    <tr className="border-y border-[var(--line)] bg-[var(--surface-2)] text-left text-[12px] text-[var(--ink-3)]">
                      <th className="px-3 py-2 font-medium">Tur</th>
                      <th className="px-3 py-2 font-medium">Joy</th>
                      <th className="px-3 py-2 font-medium">Til</th>
                      <th className="px-3 py-2 font-medium">Format</th>
                      <th className="px-3 py-2 text-right font-medium">Kirdi</th>
                      <th className="px-3 py-2 text-right font-medium">Bosdi</th>
                      <th className="px-3 py-2 text-right font-medium">Ariza</th>
                      <th className="px-3 py-2 text-right font-medium">Buyurtma</th>
                      <th className="whitespace-nowrap px-3 py-2 text-right font-medium">Summa, so‘m</th>
                      <th className="px-2 py-2 font-medium">Havola</th>
                      <th className="w-10 px-1 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(({ link: l, stat: s }) => {
                      const url = buildUtmUrl(pageUrl, l);
                      return (
                        <tr key={l.id} className="border-b border-[var(--line)] last:border-b-0">
                          <td className="whitespace-nowrap bg-[var(--surface-2)] px-3 py-2.5 font-medium text-[var(--ink)]">
                            {kindLabel(l.kind)}
                          </td>
                          <td className="px-3 py-2.5">
                            <span className="block font-medium text-[var(--ink)]">{l.place}</span>
                            {((active === null && campaigns.length > 1) || l.id === bestId) && (
                              <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[var(--ink-3)]">
                                {active === null && campaigns.length > 1 && (
                                  <span className="whitespace-nowrap">{l.campaignName || 'Nomsiz'}</span>
                                )}
                                {l.id === bestId && (
                                  <span className="whitespace-nowrap rounded-full bg-[var(--ok-bg)] px-1.5 py-px font-medium text-[var(--ok-ink)]">
                                    eng ko‘p mijoz
                                  </span>
                                )}
                              </span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-[var(--ink-2)]">{langLabel(l.lang)}</td>
                          <td className="px-3 py-2.5 text-[var(--ink-2)]">
                            <span className="block max-w-[170px] truncate" title={l.format}>
                              {l.format || '—'}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{nf(s.visitors)}</td>
                          <td className="px-3 py-2.5 text-right tabular-nums text-[var(--ink-2)]">{nf(s.clicks)}</td>
                          <td className="px-3 py-2.5 text-right tabular-nums text-[var(--ink-2)]">{nf(s.leads)}</td>
                          <td className="px-3 py-2.5 text-right tabular-nums text-[var(--ink-2)]">{nf(s.purchases)}</td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-[var(--ink-2)]">
                            {formatSom(s.revenue, { withCurrency: false })}
                          </td>
                          <td className="px-2 py-2.5" title={url}>
                            <CopyLink url={url} />
                          </td>
                          <td className="px-1 py-2.5">
                            <DeleteLink pageId={page.id} linkId={l.id} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[var(--line-2)] bg-[var(--surface-2)] font-semibold">
                      <td className="px-3 py-2.5" colSpan={4}>
                        Jami · {rows.length} ta havola
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{nf(total.visitors)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{nf(total.clicks)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{nf(total.leads)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{nf(total.purchases)}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums">
                        {formatSom(total.revenue, { withCurrency: false })}
                      </td>
                      <td colSpan={2} />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          </section>
        )}
      </main>
    </div>
  );
}
