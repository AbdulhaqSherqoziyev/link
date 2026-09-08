import type { z } from 'zod';
import type { donateBlock } from '@/lib/blocks/types';
import { safeUrl } from '@/lib/utils';

/**
 * Qo'llab-quvvatlash bloki — BuyMeACoffee va shunga o'xshash havolalar uchun.
 * Xizmat bepul, shuning uchun sotuvchi mijozdan ixtiyoriy qo'llab-quvvatlash
 * so'rashi mumkin. Bu savdo emas — bosim o'tkazmaydigan, yumshoq ko'rinish.
 */
export function DonateBlock({ block }: { block: z.infer<typeof donateBlock> }) {
  return (
    <div className="tl-block w-full overflow-hidden rounded-[var(--radius)] bg-[var(--card)] p-5 text-center backdrop-blur-sm">
      <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)]">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="var(--accent-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
          <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8Z" />
          <path d="M6 2v3M10 2v3M14 2v3" />
        </svg>
      </span>

      <p className="text-[15px] font-semibold text-[var(--text)]">
        {block.title ?? 'Ishimni qo‘llab-quvvatlang'}
      </p>
      {block.description && (
        <p className="mx-auto mt-1.5 max-w-[90%] text-[13px] leading-relaxed text-[var(--muted)]">
          {block.description}
        </p>
      )}

      <a
        href={safeUrl(block.url)}
        target="_blank"
        rel="noopener noreferrer"
        data-block-id={block.id}
        data-track-click="donate"
        className="mt-4 flex min-h-12 w-full items-center justify-center rounded-[var(--radius)] bg-[var(--accent)] px-4 font-semibold text-[var(--accent-text)] transition active:scale-[0.98]"
      >
        {block.buttonText ?? 'Qahva ulashish'}
      </a>
    </div>
  );
}
