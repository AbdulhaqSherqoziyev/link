import type { z } from 'zod';
import type { dividerBlock } from '@/lib/blocks/types';

/** Bo'limlarni ajratadi — uzun sahifada mo'ljal beradi */
export function DividerBlock({ block }: { block: z.infer<typeof dividerBlock> }) {
  if (block.style === 'label' && block.label)
    return (
      <div className="tl-block flex w-full items-center gap-3 py-1">
        <span className="h-px flex-1 bg-current opacity-15" />
        <span className="text-[12px] uppercase tracking-wide text-[var(--muted)]">{block.label}</span>
        <span className="h-px flex-1 bg-current opacity-15" />
      </div>
    );

  if (block.style === 'dots')
    return (
      <div className="tl-block flex w-full items-center justify-center gap-1.5 py-2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1 w-1 rounded-full bg-current opacity-25" />
        ))}
      </div>
    );

  return <div className="tl-block h-px w-full bg-current opacity-15" aria-hidden />;
}
