'use client';

import { useMemo, useState } from 'react';
import { formatSom } from '@/lib/money';
import { CLOSED, prettyPhone, statusesOf, type Kind } from '@/lib/crm';
import type { AdminDict } from '@/lib/i18n-admin';
import { fill } from '@/lib/i18n-admin';
import { StatusSelect } from './StatusSelect';
import { NoteField } from './NoteField';

/**
 * Buyurtma, ariza va mijozlar — bitta ekranda.
 *
 * Nega brauzerda ishlaydi: serverga ping 120ms, TLS bilan birinchi bayt
 * ~500ms. Har bo'lim almashtirish yoki filtr bosish to'liq sahifa
 * yuklanishi bo'lsa, foydalanuvchi har safar yarim soniya kutadi va bu
 * "sekin" bo'lib tuyuladi. Shuning uchun ma'lumot bir marta yuklanadi,
 * qidiruv va filtr esa shu yerda — bosish bilan darhol.
 *
 * Sanalar serverda formatlanadi (`when`, `day`): brauzerda formatlansa
 * server va klient vaqt mintaqasi farq qilib, hidratsiya xatosi chiqardi.
 */

export type OrderRow = {
  id: string;
  pageId: string;
  number: number;
  name: string;
  phone: string;
  address: string | null;
  comment: string | null;
  items: { title: string; qty: number }[];
  total: number;
  payment: string;
  status: string;
  note: string | null;
  ts: number;
  when: string;
  day: string;
};

export type LeadRow = {
  id: string;
  pageId: string;
  name: string | null;
  phone: string | null;
  message: string | null;
  fields: Record<string, string> | null;
  status: string;
  note: string | null;
  ts: number;
  when: string;
  day: string;
};

type PageRef = { id: string; name: string };

export function CrmBoard({
  t,
  orders: initialOrders,
  leads: initialLeads,
  pages,
  truncated,
  cap,
}: {
  t: AdminDict;
  orders: OrderRow[];
  leads: LeadRow[];
  pages: PageRef[];
  truncated: boolean;
  cap: number;
}) {
  const [tab, setTab] = useState<'orders' | 'leads' | 'clients'>('orders');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [pageId, setPageId] = useState('');

  // Holat va izoh o'zgarganda sahifani qayta yuklamaymiz — shu yerda yangilaymiz
  const [orders, setOrders] = useState(initialOrders);
  const [leads, setLeads] = useState(initialLeads);

  const nameOf = (id: string) => pages.find((p) => p.id === id)?.name ?? '';
  const st = (v: string) => (t as unknown as Record<string, string>)[`st_${v}`] ?? v;
  /** Valyuta so'zi ham tarjima qilinadi: so'm / сум / UZS */
  const som = (n: number) => formatSom(n, { currency: t.somShort });
  const pay = (v: string) => (t as unknown as Record<string, string>)[`pay_${v}`] ?? v;

  const needle = q.trim().toLowerCase();
  const digits = needle.replace(/\D/g, '');

  const shownOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          (!needle ||
            o.name.toLowerCase().includes(needle) ||
            (digits.length >= 3 && o.phone.replace(/\D/g, '').includes(digits)) ||
            String(o.number) === needle.replace(/[#№]/g, '')) &&
          (!status || o.status === status) &&
          (!pageId || o.pageId === pageId),
      ),
    [orders, needle, digits, status, pageId],
  );

  const shownLeads = useMemo(
    () =>
      leads.filter(
        (l) =>
          (!needle ||
            (l.name ?? '').toLowerCase().includes(needle) ||
            (digits.length >= 3 && (l.phone ?? '').replace(/\D/g, '').includes(digits)) ||
            (l.message ?? '').toLowerCase().includes(needle)) &&
          (!status || l.status === status) &&
          (!pageId || l.pageId === pageId),
      ),
    [leads, needle, digits, status, pageId],
  );

  /**
   * Mijozlar — telefon bo'yicha birlashtiriladi. Telefon yagona ishonchli
   * belgi: ism har safar boshqacha yozilishi mumkin.
   */
  const clients = useMemo(() => {
    type C = { phone: string; name: string; orders: number; spent: number; leads: number; ts: number; day: string };
    const map = new Map<string, C>();
    const touch = (phone: string | null, name: string, ts: number, day: string) => {
      const key = (phone ?? '').replace(/\D/g, '');
      if (key.length < 7) return null; // telefonsiz yozuv mijoz emas
      let c = map.get(key);
      if (!c) {
        c = { phone: phone ?? '', name, orders: 0, spent: 0, leads: 0, ts, day };
        map.set(key, c);
      }
      if (ts > c.ts) {
        c.ts = ts;
        c.day = day;
        if (name) c.name = name; // oxirgi ism ishonchliroq
      }
      return c;
    };
    for (const o of orders) {
      const c = touch(o.phone, o.name, o.ts, o.day);
      if (!c) continue;
      c.orders++;
      if (o.status !== 'cancelled') c.spent += o.total; // bekor qilingani tushumga kirmaydi
    }
    for (const l of leads) {
      const c = touch(l.phone, l.name ?? '', l.ts, l.day);
      if (c) c.leads++;
    }
    return [...map.values()]
      .filter((c) => !needle || c.name.toLowerCase().includes(needle) || (digits.length >= 3 && c.phone.replace(/\D/g, '').includes(digits)))
      .sort((a, b) => b.ts - a.ts);
  }, [orders, leads, needle, digits]);

  const allClients = useMemo(() => {
    const s = new Set<string>();
    for (const o of orders) if (o.phone.replace(/\D/g, '').length >= 7) s.add(o.phone.replace(/\D/g, ''));
    for (const l of leads) if ((l.phone ?? '').replace(/\D/g, '').length >= 7) s.add((l.phone ?? '').replace(/\D/g, ''));
    return s.size;
  }, [orders, leads]);

  const revenue = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
    [orders],
  );
  const activeOrders = orders.filter((o) => !CLOSED.has(o.status)).length;
  const activeLeads = leads.filter((l) => !CLOSED.has(l.status)).length;

  const kind: Kind = tab === 'leads' ? 'leads' : 'orders';
  const counts = (k: Kind, s: string) =>
    k === 'orders' ? orders.filter((o) => o.status === s).length : leads.filter((l) => l.status === s).length;

  function patchOrder(id: string, patch: Partial<OrderRow>) {
    setOrders((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function patchLead(id: string, patch: Partial<LeadRow>) {
    setLeads((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  /** Mijoz tarixiga o'tish — qidiruvga telefonni qo'yadi */
  function openHistory(phone: string) {
    setQ(phone);
    setStatus('');
    setTab('orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const TABS = [
    { id: 'orders' as const, label: t.tabOrders, n: orders.length, fresh: counts('orders', 'new') },
    { id: 'leads' as const, label: t.tabLeads, n: leads.length, fresh: counts('leads', 'new') },
    { id: 'clients' as const, label: t.tabClients, n: allClients, fresh: 0 },
  ];

  const exportUrl = `/api/crm/export?type=${kind}${status ? `&s=${status}` : ''}${pageId ? `&p=${pageId}` : ''}`;

  return (
    <>
      {/* Umumiy raqamlar */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label={t.tabOrders} value={String(orders.length)} hint={activeOrders ? `${activeOrders} ${t.active}` : undefined} />
        <Tile label={t.tabLeads} value={String(leads.length)} hint={activeLeads ? `${activeLeads} ${t.active}` : undefined} />
        <Tile label={t.clients} value={String(allClients)} />
        <Tile label={t.revenue} value={som(revenue)} hint={t.revenueHint} />
      </div>

      {/* Bo'limlar — bosish bilan darhol almashadi, sahifa qayta yuklanmaydi */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-0.5">
        {TABS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => { setTab(x.id); setStatus(''); }}
            className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-[14px] font-medium transition ${
              tab === x.id
                ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--ink)]'
                : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--line-2)]'
            }`}
          >
            {x.label}
            <span className="text-[var(--ink-3)]">{x.n}</span>
            {x.fresh > 0 && (
              <span className="rounded-full bg-[var(--brand)] px-1.5 py-0.5 text-[10px] font-bold text-white">{x.fresh}</span>
            )}
          </button>
        ))}

        <div className="ml-auto hidden shrink-0 sm:block">
          {tab !== 'clients' && (
            <a
              href={exportUrl}
              title={t.excelHint}
              className="flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--line-2)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--ink-2)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3.5v11M7.5 10.5l4.5 4.5 4.5-4.5M4 17.5v1.5a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5v-1.5" />
              </svg>
              {t.excel}
            </a>
          )}
        </div>
      </div>

      {/* Qidiruv — yozilgan zahoti filtrlaydi */}
      <div className="mb-3 flex gap-2">
        <div className="relative flex-1">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-3)]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="10.8" cy="10.8" r="6.3" />
            <path d="m15.5 15.5 4 4" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="min-h-10 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] pl-9 pr-3 text-[14px] text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[var(--brand)]"
          />
        </div>
        {(q || status || pageId) && (
          <button
            type="button"
            onClick={() => { setQ(''); setStatus(''); setPageId(''); }}
            className="min-h-10 shrink-0 rounded-xl border border-[var(--line)] px-3 text-[14px] text-[var(--ink-2)] transition hover:text-[var(--ink)]"
          >
            {t.clear}
          </button>
        )}
      </div>

      {/* Holat va sahifa filtrlari */}
      {tab !== 'clients' && (
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <Chip onClick={() => setStatus('')} active={!status} label={t.all} />
          {statusesOf(kind).map((s) => (
            <Chip key={s} onClick={() => setStatus(s)} active={status === s} label={st(s)} n={counts(kind, s)} />
          ))}
          {pages.length > 1 && (
            <>
              <span className="mx-1 h-4 w-px bg-[var(--line-2)]" />
              <Chip onClick={() => setPageId('')} active={!pageId} label={t.allPages} />
              {pages.map((p) => (
                <Chip key={p.id} onClick={() => setPageId(p.id)} active={pageId === p.id} label={p.name} />
              ))}
            </>
          )}
        </div>
      )}

      {truncated && (
        <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-800">
          {fill(t.truncated, { n: cap })}
        </p>
      )}

      {/* ——— Buyurtmalar ——— */}
      {tab === 'orders' &&
        (shownOrders.length === 0 ? (
          <Empty
            text={orders.length ? t.noMatch : t.noOrders}
            hint={orders.length ? t.noMatchHint : t.noOrdersHint}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {shownOrders.map((o) => (
              <Card key={o.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      №{o.number}
                      <span className="text-[13px] font-normal text-[var(--ink-3)]">{nameOf(o.pageId)}</span>
                    </p>
                    <p className="mt-0.5 text-[13px] text-[var(--ink-2)]">
                      {o.name} ·{' '}
                      <a href={`tel:${o.phone}`} className="whitespace-nowrap text-[var(--brand)]">{prettyPhone(o.phone)}</a>
                    </p>
                    {o.address && <p className="text-[13px] text-[var(--ink-3)]">{o.address}</p>}
                    {o.comment && <p className="mt-1 text-[13px] italic text-[var(--ink-3)]">«{o.comment}»</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[15px] font-bold tabular-nums">{som(o.total)}</span>
                    <StatusSelect kind="orders" id={o.id} value={o.status} label={t.saveFailed}
                      options={statusesOf('orders').map((s) => ({ value: s, label: st(s) }))}
                      onDone={(s) => patchOrder(o.id, { status: s })} />
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--line)] pt-3 text-[13px] text-[var(--ink-2)]">
                  {o.items.map((it, i) => <span key={i}>{it.title} × {it.qty}</span>)}
                </div>

                <NoteField kind="orders" id={o.id} value={o.note} t={t} onSaved={(n) => patchOrder(o.id, { note: n })} />

                <Foot>
                  <span>{o.when}</span>
                  <span>·</span>
                  <span>{pay(o.payment)}</span>
                  <span>·</span>
                  <button type="button" onClick={() => openHistory(o.phone)} className="underline-offset-2 transition hover:text-[var(--ink-2)] hover:underline">
                    {t.customerHistory}
                  </button>
                </Foot>
              </Card>
            ))}
          </div>
        ))}

      {/* ——— Arizalar: buyurtmalar bilan bir xil imkoniyatlar ——— */}
      {tab === 'leads' &&
        (shownLeads.length === 0 ? (
          <Empty text={leads.length ? t.noMatch : t.noLeads} hint={leads.length ? t.noMatchHint : t.noLeadsHint} />
        ) : (
          <div className="flex flex-col gap-2.5">
            {shownLeads.map((l) => (
              <Card key={l.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      {l.name || t.nameless}
                      <span className="text-[13px] font-normal text-[var(--ink-3)]">{nameOf(l.pageId)}</span>
                    </p>
                    {l.phone && (
                      <a href={`tel:${l.phone}`} className="whitespace-nowrap text-[13px] text-[var(--brand)]">{prettyPhone(l.phone)}</a>
                    )}
                  </div>
                  <StatusSelect kind="leads" id={l.id} value={l.status} label={t.saveFailed}
                    options={statusesOf('leads').map((s) => ({ value: s, label: st(s) }))}
                    onDone={(s) => patchLead(l.id, { status: s })} />
                </div>

                {l.message && (
                  <p className="mt-2 border-t border-[var(--line)] pt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">{l.message}</p>
                )}

                {l.fields && Object.keys(l.fields).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[var(--ink-2)]">
                    {Object.entries(l.fields).map(([k, v]) => (
                      <span key={k}><span className="text-[var(--ink-3)]">{k}:</span> {v}</span>
                    ))}
                  </div>
                )}

                <NoteField kind="leads" id={l.id} value={l.note} t={t} onSaved={(n) => patchLead(l.id, { note: n })} />

                <Foot>
                  <span>{l.when}</span>
                  {l.phone && (
                    <>
                      <span>·</span>
                      <button type="button" onClick={() => openHistory(l.phone!)} className="underline-offset-2 transition hover:text-[var(--ink-2)] hover:underline">
                        {t.customerHistory}
                      </button>
                    </>
                  )}
                </Foot>
              </Card>
            ))}
          </div>
        ))}

      {/* ——— Mijozlar ——— */}
      {tab === 'clients' &&
        (clients.length === 0 ? (
          <Empty text={allClients ? t.noMatch : t.noClients} hint={allClients ? t.noMatchHint : t.noClientsHint} />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
            {clients.map((c, i) => (
              <div key={c.phone + i} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 ${i > 0 ? 'border-t border-[var(--line)]' : ''}`}>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{c.name || t.nameless}</p>
                  <a href={`tel:${c.phone}`} className="whitespace-nowrap text-[13px] text-[var(--brand)]">{prettyPhone(c.phone)}</a>
                </div>
                <div className="flex items-center gap-4 text-[13px] text-[var(--ink-2)]">
                  <span>{c.orders} {t.ordersWord}</span>
                  {c.leads > 0 && <span>{c.leads} {t.leadsWord}</span>}
                  <span className="font-semibold tabular-nums text-[var(--ink)]">{som(c.spent)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-[var(--ink-3)]">{c.day}</span>
                  <button
                    type="button"
                    onClick={() => openHistory(c.phone)}
                    className="rounded-lg border border-[var(--line-2)] px-2.5 py-1 text-[12px] text-[var(--ink-2)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
                  >
                    {t.history}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}
    </>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm">{children}</div>;
}

function Foot({ children }: { children: React.ReactNode }) {
  return <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[11px] text-[var(--ink-3)]">{children}</p>;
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

function Chip({ onClick, active, label, n }: { onClick: () => void; active: boolean; label: string; n?: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12.5px] transition ${
        active
          ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--ink)]'
          : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--line-2)]'
      }`}
    >
      {label}
      {n !== undefined && n > 0 && <span className="text-[var(--ink-3)]">{n}</span>}
    </button>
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
