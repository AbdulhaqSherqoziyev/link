import type { z } from 'zod';
import type { mapBlock } from '@/lib/blocks/types';

/** Xarita iframe emas — havola. Iframe sahifani sekinlashtiradi. */
export function MapBlock({ block }: { block: z.infer<typeof mapBlock> }) {
  const query = block.lat && block.lng ? `${block.lat},${block.lng}` : block.address;
  const href = `https://yandex.uz/maps/?text=${encodeURIComponent(query)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-block-id={block.id}
      data-track-click="map"
      className="tl-block flex w-full items-center gap-3 rounded-[var(--radius)] bg-[var(--card)] px-4 py-3.5 backdrop-blur-sm transition active:scale-[0.98]"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 fill-[var(--accent)]">
        <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
      </svg>
      <span className="min-w-0 flex-1">
        {block.title && (
          <span className="block text-[15px] font-medium text-[var(--text)]">{block.title}</span>
        )}
        <span className="block truncate text-[13px] text-[var(--muted)]">{block.address}</span>
      </span>
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 stroke-[var(--muted)]" fill="none" strokeWidth="2">
        <path d="m9 18 6-6-6-6" />
      </svg>
    </a>
  );
}
