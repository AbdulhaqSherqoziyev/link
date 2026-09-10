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

      {/* O'ng chetdagi soyalanish — yana sharh borligini ko'rsatadi */}
      <div className="relative">
        {items.length > 1 && (
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10"
            style={{ background: 'linear-gradient(to left, var(--bg), transparent)' }}
            aria-hidden
          />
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

      {items.length > 1 && (
        <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-[var(--muted)]">
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
          </svg>
          {items.length} ta sharh — suring
        </p>
      )}
    </div>
  );
}
