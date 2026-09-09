import { viz, pct } from './tokens';
import type { Funnel } from '@/lib/analytics';

/**
 * Voronka — gorizontal ustunlar, trapetsiya emas.
 * Trapetsiya yuzasi sonlarga mos kelmaydi va o'qishni buzadi;
 * ustun uzunligi to'g'ridan-to'g'ri songa proporsional.
 */
export function FunnelChart({ funnel }: { funnel: Funnel }) {
  const stages = [
    { label: 'Sahifani ko‘rdi', value: funnel.visitors },
    { label: 'Tugmani bosdi', value: funnel.clicks },
    { label: 'Ariza qoldirdi', value: funnel.leads },
    { label: 'Buyurtma berdi', value: funnel.purchases },
  ];

  const max = Math.max(...stages.map((s) => s.value), 1);

  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
      <h3 className="text-[14px] font-semibold text-[var(--ink)]">Savdo voronkasi</h3>
      <p className="mt-0.5 text-[12px] text-[var(--ink-3)]">
        Har bosqichda qancha odam qolayotgani
      </p>

      <div className="mt-5 flex flex-col gap-1">
        {stages.map((s, i) => {
          const prev = i > 0 ? stages[i - 1].value : null;
          const width = (s.value / max) * 100;
          return (
            <div key={s.label}>
              {prev !== null && (
                <div className="flex items-center gap-2 py-1.5 pl-1">
                  <span className="h-3 w-px" style={{ background: viz.axis }} />
                  <span className="text-[11px] text-[var(--ink-3)]">
                    {pct(s.value, prev)} o‘tdi
                    {prev > s.value && ` · ${(prev - s.value).toLocaleString('en-US').replace(/,/g, ' ')} ta chiqib ketdi`}
                  </span>
                </div>
              )}

              <div className="group relative">
                <div className="mb-1 flex items-baseline justify-between gap-3">
                  <span className="text-[13px] text-[var(--ink-2)]">{s.label}</span>
                  <span className="text-[13px] font-semibold tabular-nums text-[var(--ink)]">
                    {s.value.toLocaleString('en-US').replace(/,/g, ' ')}
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-[2px]" style={{ background: 'rgba(17,23,38,0.06)' }}>
                  <div
                    className="h-full transition-[width] duration-500"
                    style={{
                      width: `${Math.max(width, s.value > 0 ? 1.5 : 0)}%`,
                      background: viz.funnel[i],
                      borderRadius: '2px 4px 4px 2px',
                    }}
                  />
                </div>

                {/* Hover ma'lumoti */}
                <div className="pointer-events-none absolute -top-1 right-0 z-10 hidden -translate-y-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[12px] shadow-xl group-hover:block">
                  <p className="font-medium text-[var(--ink)]">{s.label}</p>
                  <p className="text-[var(--ink-2)]">
                    {s.value.toLocaleString('en-US').replace(/,/g, ' ')} ta ·{' '}
                    {pct(s.value, funnel.visitors)} boshlang‘ichdan
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
