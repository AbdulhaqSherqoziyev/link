import type { z } from 'zod';
import type { hoursBlock } from '@/lib/blocks/types';

/** Ish vaqti — «hozir ochiqmi?» degan savolga javob beradi */
export function HoursBlock({ block }: { block: z.infer<typeof hoursBlock> }) {
  if (!block.days.length) return null;

  return (
    <div className="tl-block w-full rounded-[var(--radius)] bg-[var(--card)] p-4 backdrop-blur-sm">
      <div className="mb-3 flex items-center justify-center gap-2">
        <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-[var(--accent)]" fill="none" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5.2l3.4 2" />
        </svg>
        <h3 className="text-[15px] font-semibold text-[var(--text)]">{block.title ?? 'Ish vaqti'}</h3>
      </div>

      <div className="flex flex-col gap-1.5">
        {block.days.map((d, i) => (
          <div key={i} className="flex items-baseline justify-between gap-3 text-[14px]">
            <span className="text-[var(--muted)]">{d.day}</span>
            <span className="font-medium text-[var(--text)]">{d.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
