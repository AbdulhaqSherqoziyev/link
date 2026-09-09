import type { z } from 'zod';
import type { reviewsBlock } from '@/lib/blocks/types';

function Stars({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${n} yulduz`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`h-3.5 w-3.5 ${i <= n ? 'fill-[var(--accent)]' : 'fill-current opacity-20'}`}
        >
          <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />
        </svg>
      ))}
    </span>
  );
}

/** Mijozlar sharhlari — ishonch uchun eng kuchli blok */
export function ReviewsBlock({ block }: { block: z.infer<typeof reviewsBlock> }) {
  const items = block.items.filter((r) => r.text.trim());
  if (!items.length) return null;

  return (
    <div className="tl-block w-full">
      {block.title && (
        <h3 className="mb-3 text-center text-lg font-semibold text-[var(--text)]">{block.title}</h3>
      )}

      <div className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((r, i) => (
          <div
            key={i}
            className="w-[82%] shrink-0 snap-start rounded-[var(--radius)] bg-[var(--card)] p-4 backdrop-blur-sm"
          >
            {r.rating && <Stars n={r.rating} />}
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--text)]">{r.text}</p>
            <p className="mt-2 text-[12px] text-[var(--muted)]">— {r.author}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
