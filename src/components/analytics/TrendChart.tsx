'use client';

import { useState } from 'react';
import { viz, shortDate } from './tokens';

export type DailyRow = { day: string; views: number; clicks: number; conversions: number };

const W = 600;
const H = 90;
const PAD = 4;

function path(values: number[], max: number, close: boolean): string {
  if (values.length < 2) return '';
  const step = (W - PAD * 2) / (values.length - 1);
  const y = (v: number) => H - PAD - (v / max) * (H - PAD * 2);
  const pts = values.map((v, i) => `${PAD + i * step},${y(v)}`);
  return close
    ? `M${PAD},${H} L${pts.join(' L')} L${W - PAD},${H} Z`
    : `M${pts.join(' L')}`;
}

/**
 * Kichik-multiplikatlar: ko'rishlar va konversiyalar kattaligi
 * o'nlab marta farq qiladi — ularni bitta o'qqa siqish
 * konversiya chizig'ini nolga yopishtirib qo'yardi.
 * Har biri o'z masshtabida, x o'qi umumiy.
 */
export function TrendChart({ daily }: { daily: DailyRow[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);

  if (daily.length < 2)
    return (
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <h3 className="text-[14px] font-semibold text-[var(--ink)]">Kunlik dinamika</h3>
        <p className="mt-4 text-[13px] text-[var(--ink-3)]">
          Grafik uchun kamida 2 kunlik ma‘lumot kerak
        </p>
      </section>
    );

  const panels = [
    { key: 'views' as const, title: 'Ko‘rishlar', color: viz.series.views },
    { key: 'conversions' as const, title: 'Arizalar va buyurtmalar', color: viz.series.conversions },
  ];

  const step = (W - PAD * 2) / (daily.length - 1);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const i = Math.round(ratio * (daily.length - 1));
    setHover(Math.min(Math.max(i, 0), daily.length - 1));
  }

  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--ink)]">Kunlik dinamika</h3>
          <p className="mt-0.5 text-[12px] text-[var(--ink-3)]">
            {shortDate(daily[0].day)} — {shortDate(daily[daily.length - 1].day)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTable(!table)}
          className="rounded-lg border border-[var(--line)] px-2.5 py-1 text-[12px] text-[var(--ink-2)] transition hover:bg-[var(--surface-2)]"
        >
          {table ? 'Grafik' : 'Jadval'}
        </button>
      </div>

      {table ? (
        <div className="mt-4 max-h-72 overflow-y-auto">
          <table className="w-full text-[13px]">
            <thead className="sticky top-0 bg-[var(--surface)] text-left text-[var(--ink-3)]">
              <tr>
                <th className="py-1.5 font-normal">Sana</th>
                <th className="py-1.5 text-right font-normal">Ko‘rish</th>
                <th className="py-1.5 text-right font-normal">Bosish</th>
                <th className="py-1.5 text-right font-normal">Konversiya</th>
              </tr>
            </thead>
            <tbody>
              {daily.map((d) => (
                <tr key={d.day} className="border-t border-[var(--line)]">
                  <td className="py-1.5 text-[var(--ink-2)]">{shortDate(d.day)}</td>
                  <td className="py-1.5 text-right tabular-nums text-[var(--ink-2)]">{d.views}</td>
                  <td className="py-1.5 text-right tabular-nums text-[var(--ink-2)]">{d.clicks}</td>
                  <td className="py-1.5 text-right tabular-nums text-[var(--ink-2)]">{d.conversions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className="relative mt-4"
          onMouseMove={onMove}
          onMouseLeave={() => setHover(null)}
        >
          {panels.map((p) => {
            const values = daily.map((d) => d[p.key]);
            const max = Math.max(...values, 1);
            return (
              <div key={p.key} className="mb-3 last:mb-0">
                <div className="mb-1 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
                  <span className="text-[12px] text-[var(--ink-2)]">{p.title}</span>
                  <span className="ml-auto text-[12px] tabular-nums text-[var(--ink-3)]">
                    eng ko‘pi {max}
                  </span>
                </div>

                <svg viewBox={`0 0 ${W} ${H}`} className="h-[90px] w-full" preserveAspectRatio="none">
                  {/* Recessiv to'r */}
                  {[0.25, 0.5, 0.75].map((f) => (
                    <line
                      key={f}
                      x1={0} x2={W}
                      y1={H - PAD - f * (H - PAD * 2)} y2={H - PAD - f * (H - PAD * 2)}
                      stroke={viz.grid} strokeWidth="1" vectorEffect="non-scaling-stroke"
                    />
                  ))}

                  <path d={path(values, max, true)} fill={p.color} opacity="0.14" />
                  <path
                    d={path(values, max, false)}
                    fill="none" stroke={p.color} strokeWidth="2"
                    strokeLinejoin="round" strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />

                  {hover !== null && (
                    <>
                      <line
                        x1={PAD + hover * step} x2={PAD + hover * step}
                        y1={0} y2={H}
                        stroke={viz.axis} strokeWidth="1" vectorEffect="non-scaling-stroke"
                      />
                      <circle
                        cx={PAD + hover * step}
                        cy={H - PAD - (values[hover] / max) * (H - PAD * 2)}
                        r="4.5" fill={p.color}
                        stroke={viz.surface} strokeWidth="2" vectorEffect="non-scaling-stroke"
                      />
                    </>
                  )}
                </svg>
              </div>
            );
          })}

          <div className="mt-1 flex justify-between text-[11px] text-[var(--ink-3)]">
            <span>{shortDate(daily[0].day)}</span>
            <span>{shortDate(daily[daily.length - 1].day)}</span>
          </div>

          {hover !== null && (
            <div
              className="pointer-events-none absolute top-0 z-10 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[12px] shadow-xl"
              style={{
                left: `${(hover / (daily.length - 1)) * 100}%`,
                transform: `translateX(${hover > daily.length / 2 ? '-105%' : '5%'})`,
              }}
            >
              <p className="font-medium text-[var(--ink)]">{shortDate(daily[hover].day)}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[var(--ink-2)]">
                <span className="h-2 w-2 rounded-full" style={{ background: viz.series.views }} />
                {daily[hover].views} ko‘rish
              </p>
              <p className="flex items-center gap-1.5 text-[var(--ink-2)]">
                <span className="h-2 w-2 rounded-full" style={{ background: viz.series.conversions }} />
                {daily[hover].conversions} konversiya
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
