'use client';

import { useState } from 'react';
import { viz, pct } from '@/components/analytics/tokens';

/**
 * UTM bo'limi grafiklari. Har biri bitta seriya — bitta rang (viz.bar,
 * tekshiruvdan o'tgan), shuning uchun legend yo'q: nima chizilgani sarlavhada.
 * Rang identifikatsiya tashimaydi, kattalikni ustun uzunligi ko'rsatadi.
 */

function nf(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
}

/** Toza o'q chegarasi: 7 -> 10, 34 -> 40, 180 -> 200 */
function niceMax(v: number): number {
  if (v <= 4) return Math.max(v, 1);
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

const TRACK = 'rgba(17,23,38,0.06)';

function Card({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold text-[var(--ink)]">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[12px] text-[var(--ink-3)]">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

// ---------- Qaysi joydan nechta odam ----------

export type PlaceBar = {
  id: string;
  label: string;
  sub: string;
  visitors: number;
  clicks: number;
  leads: number;
  purchases: number;
  converted: number;
};

const BARS_SHOWN = 12;

export function PlaceBars({ rows }: { rows: PlaceBar[] }) {
  const [hover, setHover] = useState<string | null>(null);
  const sorted = [...rows].filter((r) => r.visitors > 0).sort((a, b) => b.visitors - a.visitors);
  const shown = sorted.slice(0, BARS_SHOWN);
  const total = sorted.reduce((s, r) => s + r.visitors, 0);
  const max = Math.max(...shown.map((r) => r.visitors), 1);

  return (
    <Card title="Qaysi joydan nechta odam keldi" subtitle="Ustun qancha uzun — shuncha ko‘p odam kirgan">
      {shown.length === 0 ? (
        <p className="mt-4 text-[13px] text-[var(--ink-3)]">
          Hali hech kim havolalar orqali kirmagan. Havolani joylashtirgach, shu yerda paydo bo‘ladi.
        </p>
      ) : (
        <div className="mt-4 flex flex-col gap-1">
          {shown.map((r) => (
            <div
              key={r.id}
              tabIndex={0}
              onMouseEnter={() => setHover(r.id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(r.id)}
              onBlur={() => setHover(null)}
              aria-label={`${r.label}: ${r.visitors} kishi kirdi, ${r.leads} ariza, ${r.purchases} buyurtma`}
              className="relative rounded-lg px-2 py-1.5 outline-none transition hover:bg-[var(--surface-2)] focus-visible:bg-[var(--surface-2)]"
            >
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-[13px] text-[var(--ink-2)]">
                  <span className="font-medium text-[var(--ink)]">{r.label}</span>
                  <span className="text-[var(--ink-3)]"> · {r.sub}</span>
                </span>
                <span className="shrink-0 text-[12px] tabular-nums text-[var(--ink-2)]">
                  <b className="font-semibold text-[var(--ink)]">{nf(r.visitors)}</b> · {pct(r.visitors, total)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-[2px]" style={{ background: TRACK }}>
                <div
                  className="h-full"
                  style={{
                    width: `${Math.max((r.visitors / max) * 100, 1.5)}%`,
                    background: viz.bar,
                    borderRadius: '2px 4px 4px 2px',
                  }}
                />
              </div>

              {hover === r.id && (
                <div className="pointer-events-none absolute right-2 top-full z-10 mt-1 w-52 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[12px] shadow-xl">
                  <p className="truncate font-medium text-[var(--ink)]">{r.label}</p>
                  <dl className="mt-1 grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 text-[var(--ink-2)]">
                    <dt>Kirdi</dt>
                    <dd className="text-right font-semibold tabular-nums text-[var(--ink)]">{nf(r.visitors)}</dd>
                    <dt>Tugma bosdi</dt>
                    <dd className="text-right tabular-nums">{nf(r.clicks)}</dd>
                    <dt>Ariza</dt>
                    <dd className="text-right tabular-nums">{nf(r.leads)}</dd>
                    <dt>Buyurtma</dt>
                    <dd className="text-right tabular-nums">{nf(r.purchases)}</dd>
                    <dt>Mijozga aylandi</dt>
                    <dd className="text-right tabular-nums">{pct(r.converted, r.visitors)}</dd>
                  </dl>
                </div>
              )}
            </div>
          ))}
          {sorted.length > BARS_SHOWN && (
            <p className="px-2 pt-1 text-[12px] text-[var(--ink-3)]">
              Yana {sorted.length - BARS_SHOWN} ta joy — pastdagi jadvalda
            </p>
          )}
        </div>
      )}
    </Card>
  );
}

// ---------- Kunlar / soatlar ----------

export type Column = { key: string; tick: string; full: string; value: number };

/**
 * Vertikal ustunlar: ≤24px, tepasi 4px yumaloq, pastda to'g'ri.
 * Faqat eng baland ustunga son yoziladi — qolgani o'q, hover va jadvalda.
 */
export function ColumnChart({
  title,
  subtitle,
  columns,
  ticksEvery,
  unit = 'kishi',
}: {
  title: string;
  subtitle?: string;
  columns: Column[];
  ticksEvery: number;
  unit?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);

  const peak = columns.reduce((best, c, i) => (c.value > columns[best].value ? i : best), 0);
  const top = niceMax(columns[peak]?.value ?? 0);
  const empty = columns.every((c) => c.value === 0);

  return (
    <Card
      title={title}
      subtitle={subtitle}
      action={
        !empty && (
          <button
            type="button"
            onClick={() => setTable(!table)}
            className="shrink-0 rounded-lg border border-[var(--line)] px-2.5 py-1 text-[12px] text-[var(--ink-2)] transition hover:bg-[var(--surface-2)]"
          >
            {table ? 'Grafik' : 'Jadval'}
          </button>
        )
      }
    >
      {empty ? (
        <p className="mt-4 text-[13px] text-[var(--ink-3)]">Hali ma‘lumot yo‘q</p>
      ) : table ? (
        <div className="mt-4 max-h-64 overflow-y-auto">
          <table className="w-full text-[13px]">
            <thead className="sticky top-0 bg-[var(--surface)] text-left text-[var(--ink-3)]">
              <tr>
                <th className="py-1.5 font-normal">Vaqt</th>
                <th className="py-1.5 text-right font-normal">Kirdi</th>
              </tr>
            </thead>
            <tbody>
              {columns.map((c) => (
                <tr key={c.key} className="border-t border-[var(--line)]">
                  <td className="py-1.5 text-[var(--ink-2)]">{c.full}</td>
                  <td className="py-1.5 text-right tabular-nums text-[var(--ink-2)]">{nf(c.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4 flex gap-2">
          {/* Y o'qi — toza sonlar */}
          <div className="flex h-[140px] flex-col justify-between pb-0 text-right text-[11px] tabular-nums text-[var(--ink-3)]">
            <span className="-translate-y-1/2">{nf(top)}</span>
            <span>{Number.isInteger(top / 2) ? nf(top / 2) : ''}</span>
            <span className="translate-y-1/2">0</span>
          </div>

          <div className="relative min-w-0 flex-1">
            {/* Recessiv to'r */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[140px]">
              {[0, 0.5, 1].map((f) => (
                <div
                  key={f}
                  className="absolute inset-x-0"
                  style={{ top: `${f * 100}%`, borderTop: `1px solid ${f === 1 ? viz.axis : viz.grid}` }}
                />
              ))}
            </div>

            <div className="relative flex h-[140px] items-end gap-[2px]" onMouseLeave={() => setHover(null)}>
              {columns.map((c, i) => {
                const h = (c.value / top) * 100;
                return (
                  <div
                    key={c.key}
                    tabIndex={0}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    aria-label={`${c.full}: ${c.value} ${unit}`}
                    className="relative flex h-full min-w-0 flex-1 items-end justify-center outline-none"
                    style={{ background: hover === i ? 'rgba(17,23,38,0.04)' : undefined }}
                  >
                    {c.value > 0 && (
                      <div
                        className="w-full max-w-[24px]"
                        style={{
                          height: `${Math.max(h, 1.5)}%`,
                          background: viz.bar,
                          borderRadius: '4px 4px 0 0',
                        }}
                      />
                    )}
                    {/* Faqat cho'qqi — son ustun tepasida */}
                    {i === peak && c.value > 0 && hover === null && (
                      <span
                        className="pointer-events-none absolute whitespace-nowrap text-[11px] font-semibold tabular-nums text-[var(--ink)]"
                        style={{ bottom: `calc(${h}% + 3px)` }}
                      >
                        {nf(c.value)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* X o'qi */}
            <div className="mt-1.5 flex gap-[2px]">
              {columns.map((c, i) => (
                <span key={c.key} className="relative min-w-0 flex-1 text-center text-[11px] text-[var(--ink-3)]">
                  {i % ticksEvery === 0 && (
                    <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{c.tick}</span>
                  )}
                  &nbsp;
                </span>
              ))}
            </div>

            {hover !== null && (
              <div
                className="pointer-events-none absolute top-0 z-10 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[12px] shadow-xl"
                style={{
                  left: `${((hover + 0.5) / columns.length) * 100}%`,
                  transform: `translateX(${hover > columns.length / 2 ? '-105%' : '5%'})`,
                }}
              >
                <p className="font-semibold tabular-nums text-[var(--ink)]">
                  {nf(columns[hover].value)} {unit}
                </p>
                <p className="whitespace-nowrap text-[var(--ink-3)]">{columns[hover].full}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
