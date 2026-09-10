import Link from 'next/link';
import { redirect } from 'next/navigation';
import { desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { pages, orders, leads } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { formatSom } from '@/lib/money';
import {
  STATUS_LABELS, CLOSED, PAYMENT_LABELS, prettyPhone, whenShort, dateOnly,
  statusesOf, type Kind,
} from '@/lib/crm';
import { SupportLink } from '@/components/SupportLink';
import { StatusSelect } from './StatusSelect';
import { NoteField } from './NoteField';

export const metadata = { title: 'Buyurtmalar', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

/** Bir sotuvchi uchun real chegara. Oshsa interfeysda aytiladi. */
const CAP = 2000;

type Search = { tab?: string; q?: string; s?: string; p?: string };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Search> }) {
  const user = await getUser();
  if (!user) redirect('/login');

  const sp = await searchParams;
  const tab = sp.tab === 'leads' ? 'leads' : sp.tab === 'clients' ? 'clients' : 'orders';
  const q = (sp.q ?? '').trim();
  const needle = q.toLowerCase();
  const statusFilter = sp.s ?? '';
  const pageFilter = sp.p ?? '';

  const owned = await db
    .select({ id: pages.id, title: pages.title, slug: pages.slug })
    .from(pages)
    .where(eq(pages.userId, user.id));
  const ids = owned.map((p) => p.id);
  const nameOf = (id: string) => {
    const p = owned.find((x) => x.id === id);
    return p ? p.title || p.slug : '';
  };

  const orderRows = ids.length
    ? await db.select().from(orders).where(inArray(orders.pageId, ids)).orderBy(desc(orders.createdAt)).limit(CAP)
    : [];
  const leadRows = ids.length
    ? await db.select().from(leads).where(inArray(leads.pageId, ids)).orderBy(desc(leads.createdAt)).limit(CAP)
    : [];

  // ——— Filtrlash. Qidiruv ism, telefon va buyurtma raqami bo'yicha.
  const digits = needle.replace(/\D/g, '');
  const matchOrder = (o: (typeof orderRows)[number]) =>
    (!needle ||
      o.customerName.toLowerCase().includes(needle) ||
      (digits.length >= 3 && o.customerPhone.replace(/\D/g, '').includes(digits)) ||
      String(o.number) === needle.replace('#', '').replace('№', '')) &&
    (!statusFilter || o.status === statusFilter) &&
    (!pageFilter || o.pageId === pageFilter);

  const matchLead = (l: (typeof leadRows)[number]) =>
    (!needle ||
      (l.name ?? '').toLowerCase().includes(needle) ||
      (digits.length >= 3 && (l.phone ?? '').replace(/\D/g, '').includes(digits)) ||
      (l.message ?? '').toLowerCase().includes(needle)) &&
    (!statusFilter || l.status === statusFilter) &&
    (!pageFilter || l.pageId === pageFilter);

  const shownOrders = orderRows.filter(matchOrder);
  const shownLeads = leadRows.filter(matchLead);

  // ——— Mijozlar: telefon bo'yicha birlashtiramiz.
  // Telefon — yagona ishonchli belgi; ism har safar boshqacha yozilishi mumkin.
  type Client = {
    phone: string;
    name: string;
    orders: number;
    spent: number;
    leads: number;
    last: Date;
  };
  const byPhone = new Map<string, Client>();
  const touch = (phone: string | null, name: string, at: Date): Client | null => {
    const key = (phone ?? '').replace(/\D/g, '');
    if (key.length < 7) return null; // telefonsiz yozuv mijoz sifatida hisoblanmaydi
    let c = byPhone.get(key);
    if (!c) {
      c = { phone: phone ?? '', name, orders: 0, spent: 0, leads: 0, last: at };
      byPhone.set(key, c);
    }
    if (at > c.last) {
      c.last = at;
      if (name) c.name = name; // eng oxirgi ism ishonchliroq
    }
    return c;
  };
  for (const o of orderRows) {
    const c = touch(o.customerPhone, o.customerName, o.createdAt);
    if (!c) continue;
    c.orders++;
    // Bekor qilingan buyurtma tushumga kirmaydi
    if (o.status !== 'cancelled') c.spent += o.total;
  }
  for (const l of leadRows) {
    const c = touch(l.phone, l.name ?? '', l.createdAt);
    if (c) c.leads++;
  }
  const clients = [...byPhone.values()]
    .filter((c) => !needle || c.name.toLowerCase().includes(needle) || (digits.length >= 3 && c.phone.replace(/\D/g, '').includes(digits)))
    .sort((a, b) => b.last.getTime() - a.last.getTime());

  // ——— Sanoqlar
  const activeOrders = orderRows.filter((o) => !CLOSED.has(o.status)).length;
  const activeLeads = leadRows.filter((l) => !CLOSED.has(l.status)).length;
  const revenue = orderRows.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);

  const TABS = [
    { id: 'orders', label: 'Buyurtmalar', n: orderRows.length, fresh: orderRows.filter((o) => o.status === 'new').length },
    { id: 'leads', label: 'Arizalar', n: leadRows.length, fresh: leadRows.filter((l) => l.status === 'new').length },
    { id: 'clients', label: 'Mijozlar', n: byPhone.size, fresh: 0 },
  ];

  /** Filtrlarni saqlab qolgan holda havola yasaydi */
  const href = (patch: Partial<Search>) => {
    const u = new URLSearchParams();
    const next = { tab, q, s: statusFilter, p: pageFilter, ...patch };
    if (next.tab && next.tab !== 'orders') u.set('tab', next.tab);
    if (next.q) u.set('q', next.q);
    if (next.s) u.set('s', next.s);
    if (next.p) u.set('p', next.p);
    const s = u.toString();
    return `/dashboard/orders${s ? `?${s}` : ''}`;
  };

  const kind: Kind = tab === 'leads' ? 'leads' : 'orders';
  const truncated = orderRows.length >= CAP || leadRows.length >= CAP;

  return (
    <div className="relative min-h-dvh bg-[var(--app-bg)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-4">
          <Link href="/dashboard" className="text-[var(--ink-3)] transition hover:text-[var(--ink)]" aria-label="Orqaga">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <span className="flex-1 text-[15px] font-semibold">Buyurtmalar va arizalar</span>
          {tab !== 'clients' && (shownOrders.length > 0 || shownLeads.length > 0) && (
            <a
              href={`/api/crm/export?type=${kind}${statusFilter ? `&s=${statusFilter}` : ''}${pageFilter ? `&p=${pageFilter}` : ''}`}
              className="flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--line-2)] bg-[var(--surface)] px-2.5 text-[13px] font-medium text-[var(--ink-2)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
              title="Excel uchun yuklab olish"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3.5v11M7.5 10.5l4.5 4.5 4.5-4.5M4 17.5v1.5a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5v-1.5" />
              </svg>
              <span className="hidden sm:inline">Excel</span>
            </a>
          )}
          <SupportLink />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-6">
        {/* Umumiy raqamlar */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Tile label="Buyurtmalar" value={String(orderRows.length)} hint={activeOrders ? `${activeOrders} ta faol` : undefined} />
          <Tile label="Arizalar" value={String(leadRows.length)} hint={activeLeads ? `${activeLeads} ta faol` : undefined} />
          <Tile label="Mijozlar" value={String(byPhone.size)} />
          <Tile label="Tushum" value={formatSom(revenue)} hint="bekor qilinganlarsiz" />
        </div>

        {/* Bo'limlar */}
        <div className="mb-4 flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={href({ tab: t.id, s: '' })}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-[14px] font-medium transition ${
                tab === t.id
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

        {/* Qidiruv — oddiy GET forma, JS talab qilmaydi */}
        <form method="get" className="mb-3 flex gap-2">
          {tab !== 'orders' && <input type="hidden" name="tab" value={tab} />}
          {statusFilter && <input type="hidden" name="s" value={statusFilter} />}
          {pageFilter && <input type="hidden" name="p" value={pageFilter} />}
          <div className="relative flex-1">
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-3)]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="10.8" cy="10.8" r="6.3" />
              <path d="m15.5 15.5 4 4" />
            </svg>
            <input
              name="q"
              defaultValue={q}
              placeholder="Ism, telefon yoki buyurtma raqami"
              className="min-h-10 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] pl-9 pr-3 text-[14px] text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[var(--brand)]"
            />
          </div>
          <button className="min-h-10 rounded-xl bg-[var(--ink)] px-4 text-[14px] font-medium text-white transition hover:opacity-90">
            Qidirish
          </button>
          {(q || statusFilter || pageFilter) && (
            <Link
              href={`/dashboard/orders${tab !== 'orders' ? `?tab=${tab}` : ''}`}
              className="flex min-h-10 items-center rounded-xl border border-[var(--line)] px-3 text-[14px] text-[var(--ink-2)] transition hover:text-[var(--ink)]"
            >
              Tozalash
            </Link>
          )}
        </form>

        {/* Holat va sahifa filtrlari */}
        {tab !== 'clients' && (
          <div className="mb-4 flex flex-wrap items-center gap-1.5">
            <Chip href={href({ s: '' })} active={!statusFilter} label="Hammasi" />
            {statusesOf(kind).map((s) => {
              const n = kind === 'orders'
                ? orderRows.filter((o) => o.status === s).length
                : leadRows.filter((l) => l.status === s).length;
              return <Chip key={s} href={href({ s })} active={statusFilter === s} label={STATUS_LABELS[kind][s]} n={n} />;
            })}
            {owned.length > 1 && (
              <>
                <span className="mx-1 h-4 w-px bg-[var(--line-2)]" />
                <Chip href={href({ p: '' })} active={!pageFilter} label="Barcha sahifa" />
                {owned.map((p) => (
                  <Chip key={p.id} href={href({ p: p.id })} active={pageFilter === p.id} label={p.title || p.slug} />
                ))}
              </>
            )}
          </div>
        )}

        {truncated && (
          <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-800">
            Oxirgi {CAP} ta yozuv ko‘rsatilyapti. Eskiroqlari uchun Excel’ga yuklab oling.
          </p>
        )}

        {/* ——— Buyurtmalar ——— */}
        {tab === 'orders' && (
          shownOrders.length === 0 ? (
            <Empty
              text={orderRows.length ? 'Mos buyurtma topilmadi' : 'Hali buyurtma yo‘q'}
              hint={orderRows.length ? 'Qidiruv yoki filtrni o‘zgartirib ko‘ring.' : 'Sahifangizga mahsulot qo‘shsangiz, buyurtmalar shu yerda ko‘rinadi.'}
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {shownOrders.map((o) => (
                <div key={o.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 font-semibold">
                        №{o.number}
                        <span className="text-[13px] font-normal text-[var(--ink-3)]">{nameOf(o.pageId)}</span>
                      </p>
                      <p className="mt-0.5 text-[13px] text-[var(--ink-2)]">
                        {o.customerName} ·{' '}
                        <a href={`tel:${o.customerPhone}`} className="whitespace-nowrap text-[var(--brand)]">
                          {prettyPhone(o.customerPhone)}
                        </a>
                      </p>
                      {o.address && <p className="text-[13px] text-[var(--ink-3)]">{o.address}</p>}
                      {o.comment && <p className="mt-1 text-[13px] italic text-[var(--ink-3)]">«{o.comment}»</p>}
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

                  <NoteField kind="orders" id={o.id} value={o.note} />

                  <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[11px] text-[var(--ink-3)]">
                    <span>{whenShort(o.createdAt)}</span>
                    <span>·</span>
                    <span>{PAYMENT_LABELS[o.paymentMethod] ?? o.paymentMethod}</span>
                    <span>·</span>
                    <Link href={href({ tab: 'orders', q: o.customerPhone, s: '' })} className="transition hover:text-[var(--ink-2)]">
                      Shu mijozning tarixi
                    </Link>
                  </p>
                </div>
              ))}
            </div>
          )
        )}

        {/* ——— Arizalar ——— */}
        {tab === 'leads' && (
          shownLeads.length === 0 ? (
            <Empty
              text={leadRows.length ? 'Mos ariza topilmadi' : 'Hali ariza yo‘q'}
              hint={leadRows.length ? 'Qidiruv yoki filtrni o‘zgartirib ko‘ring.' : 'Sahifangizga «Ariza formasi» blokini qo‘shing.'}
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {shownLeads.map((l) => (
                <div key={l.id} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 font-semibold">
                        {l.name || 'Ismsiz'}
                        <span className="text-[13px] font-normal text-[var(--ink-3)]">{nameOf(l.pageId)}</span>
                      </p>
                      {l.phone && (
                        <a href={`tel:${l.phone}`} className="whitespace-nowrap text-[13px] text-[var(--brand)]">
                          {prettyPhone(l.phone)}
                        </a>
                      )}
                    </div>
                    <StatusSelect kind="leads" id={l.id} value={l.status} />
                  </div>

                  {l.message && (
                    <p className="mt-2 border-t border-[var(--line)] pt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
                      {l.message}
                    </p>
                  )}

                  {l.fields && Object.keys(l.fields).length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[var(--ink-2)]">
                      {Object.entries(l.fields).map(([k, v]) => (
                        <span key={k}>
                          <span className="text-[var(--ink-3)]">{k}:</span> {v}
                        </span>
                      ))}
                    </div>
                  )}

                  <NoteField kind="leads" id={l.id} value={l.note} />

                  <p className="mt-2 text-[11px] text-[var(--ink-3)]">{whenShort(l.createdAt)}</p>
                </div>
              ))}
            </div>
          )
        )}

        {/* ——— Mijozlar ——— */}
        {tab === 'clients' && (
          clients.length === 0 ? (
            <Empty
              text={byPhone.size ? 'Mos mijoz topilmadi' : 'Hali mijoz yo‘q'}
              hint={byPhone.size ? 'Boshqa ism yoki telefon bilan qidiring.' : 'Buyurtma yoki ariza kelganda mijozlar shu yerda to‘planadi.'}
            />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
              {clients.map((c, i) => (
                <div
                  key={c.phone + i}
                  className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 ${
                    i > 0 ? 'border-t border-[var(--line)]' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{c.name || 'Ismsiz'}</p>
                    <a href={`tel:${c.phone}`} className="whitespace-nowrap text-[13px] text-[var(--brand)]">
                      {prettyPhone(c.phone)}
                    </a>
                  </div>

                  <div className="flex items-center gap-4 text-[13px] text-[var(--ink-2)]">
                    <span title="Buyurtmalar">{c.orders} buyurtma</span>
                    {c.leads > 0 && <span title="Arizalar">{c.leads} ariza</span>}
                    <span className="font-semibold tabular-nums text-[var(--ink)]">{formatSom(c.spent)}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-[var(--ink-3)]">{dateOnly(c.last)}</span>
                    <Link
                      href={href({ tab: 'orders', q: c.phone, s: '' })}
                      className="rounded-lg border border-[var(--line-2)] px-2.5 py-1 text-[12px] text-[var(--ink-2)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
                    >
                      Tarix
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </main>
    </div>
  );
}

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
      <p className="text-[12px] text-[var(--ink-3)]">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums text-[var(--ink)]">{value}</p>
      {hint && <p className="mt-0.5 text-[11px] text-[var(--ink-3)]">{hint}</p>}
    </div>
  );
}

function Chip({ href, active, label, n }: { href: string; active: boolean; label: string; n?: number }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12.5px] transition ${
        active
          ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--ink)]'
          : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--line-2)]'
      }`}
    >
      {label}
      {n !== undefined && n > 0 && <span className="text-[var(--ink-3)]">{n}</span>}
    </Link>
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
