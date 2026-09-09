import { viz, pct } from './tokens';

const LABELS: Record<string, string> = {
  instagram: 'Instagram',
  telegram: 'Telegram',
  tiktok: 'TikTok',
  facebook: 'Facebook',
  youtube: 'YouTube',
  google: 'Google',
  yandex: 'Yandex',
  direct: 'To‘g‘ridan-to‘g‘ri',
  other: 'Boshqa',
};

/**
 * Manbalar — tartiblangan ustunlar, bitta rangda.
 * Bu yerda rang identifikatsiya tashimaydi: nomlar yorliqda,
 * ustun uzunligi esa kattalikni ko'rsatadi.
 */
export function SourceBars({
  sources,
}: {
  sources: { source: string; visitors: number }[];
}) {
  const total = sources.reduce((s, x) => s + x.visitors, 0);
  const max = Math.max(...sources.map((s) => s.visitors), 1);

  if (!sources.length)
    return (
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <h3 className="text-[14px] font-semibold text-[var(--ink)]">Trafik qayerdan keladi</h3>
        <p className="mt-4 text-[13px] text-[var(--ink-3)]">Hali ma‘lumot yo‘q</p>
      </section>
    );

  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
      <h3 className="text-[14px] font-semibold text-[var(--ink)]">Trafik qayerdan keladi</h3>
      <p className="mt-0.5 text-[12px] text-[var(--ink-3)]">Reklamani qayerga qo‘yishni shu ko‘rsatadi</p>

      <div className="mt-4 flex flex-col gap-2.5">
        {sources.map((s) => (
          <div key={s.source} className="group relative">
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <span className="text-[13px] text-[var(--ink-2)]">{LABELS[s.source] ?? s.source}</span>
              <span className="text-[12px] tabular-nums text-[var(--ink-2)]">
                {s.visitors.toLocaleString('en-US').replace(/,/g, ' ')} · {pct(s.visitors, total)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-[2px]" style={{ background: 'rgba(17,23,38,0.06)' }}>
              <div
                className="h-full"
                style={{
                  width: `${Math.max((s.visitors / max) * 100, 1.5)}%`,
                  background: viz.bar,
                  borderRadius: '2px 4px 4px 2px',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
