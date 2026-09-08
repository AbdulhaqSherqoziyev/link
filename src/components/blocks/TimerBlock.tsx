'use client';

import { useSyncExternalStore } from 'react';
import type { z } from 'zod';
import type { timerBlock } from '@/lib/blocks/types';
import type { Dict } from '@/lib/i18n';

/** Har soniya xabar beruvchi tashqi manba */
function subscribeToTick(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}
const nowMs = () => Math.floor(Date.now() / 1000) * 1000;
// Serverda vaqt yo'q — joy egallovchi render qilinadi
const noServerTime = () => null;

function diff(endsAt: string, now: number) {
  const ms = new Date(endsAt).getTime() - now;
  if (ms <= 0) return null;
  return {
    d: Math.floor(ms / 86_400_000),
    h: Math.floor(ms / 3_600_000) % 24,
    m: Math.floor(ms / 60_000) % 60,
    s: Math.floor(ms / 1000) % 60,
  };
}

export function TimerBlock({
  block,
  dict,
}: {
  block: z.infer<typeof timerBlock>;
  dict: Dict;
}) {
  const labels = { d: dict.days, h: dict.hours, m: dict.minutes, s: dict.seconds };
  const now = useSyncExternalStore(subscribeToTick, nowMs, noServerTime);

  // Server renderida vaqt noma'lum — joy band qilib turamiz
  if (now === null) return <div className="tl-block h-24 w-full" aria-hidden />;

  const left = diff(block.endsAt, now);

  if (!left)
    return (
      <div className="tl-block w-full rounded-[var(--radius)] bg-[var(--card)] px-4 py-4 text-center text-[15px] text-[var(--muted)]">
        {block.expiredText ?? dict.promoEnded}
      </div>
    );

  return (
    <div className="tl-block w-full rounded-[var(--radius)] bg-[var(--card)] px-4 py-4 backdrop-blur-sm">
      {block.title && (
        <p className="mb-3 text-center text-[14px] font-medium text-[var(--text)]">{block.title}</p>
      )}
      <div className="flex items-center justify-center gap-2">
        {(['d', 'h', 'm', 's'] as const).map((k) => (
          <div key={k} className="flex min-w-[58px] flex-col items-center rounded-xl bg-[var(--accent)] px-2 py-2 text-[var(--accent-text)]">
            <span className="font-mono text-xl font-bold tabular-nums leading-none">
              {String(left[k]).padStart(2, '0')}
            </span>
            <span className="mt-1 text-[10px] uppercase tracking-wide opacity-80">{labels[k]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
