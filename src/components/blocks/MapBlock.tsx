import type { z } from 'zod';
import type { mapBlock } from '@/lib/blocks/types';

/**
 * Manzil bloki.
 *
 * Xarita ko'rsatilsa — Yandex vidjeti iframe orqali (API kaliti kerak emas).
 * Ko'rsatilmasa — oddiy havola: iframe sahifani sekinlashtiradi, shuning uchun
 * bu tanlov foydalanuvchida qoladi.
 */
export function MapBlock({ block }: { block: z.infer<typeof mapBlock> }) {
  const hasCoords = typeof block.lat === 'number' && typeof block.lng === 'number';
  const zoom = block.zoom ?? 16;

  // Yandex "ll" va "pt" da tartib: uzunlik, kenglik
  const href = hasCoords
    ? `https://yandex.uz/maps/?ll=${block.lng},${block.lat}&z=${zoom}&pt=${block.lng},${block.lat},pm2rdm`
    : `https://yandex.uz/maps/?text=${encodeURIComponent(block.address)}`;

  const embed = hasCoords
    ? `https://yandex.uz/map-widget/v1/?ll=${block.lng}%2C${block.lat}&z=${zoom}&pt=${block.lng}%2C${block.lat}`
    : `https://yandex.uz/map-widget/v1/?text=${encodeURIComponent(block.address)}&z=${zoom}`;

  if (block.showMap)
    return (
      <div className="tl-block w-full overflow-hidden rounded-[var(--radius)] bg-[var(--card)]">
        {block.title && (
          <p className="px-4 pt-3 text-center text-[15px] font-medium text-[var(--text)]">
            {block.title}
          </p>
        )}

        {/* Yandex vidjeti 3-6 soniyada yuklanadi. Iframe yuklanmaguncha
            shaffof, shuning uchun ortidagi joy-egallovchi ko'rinib turadi. */}
        <div className="relative mt-2 h-52 w-full">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[var(--card)]">
            <svg viewBox="0 0 24 24" className="h-6 w-6 animate-pulse fill-[var(--muted)] opacity-50">
              <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
            </svg>
            <span className="text-[12px] text-[var(--muted)]">Xarita yuklanmoqda…</span>
          </div>
          <iframe
            src={embed}
            title={block.title ?? 'Xarita'}
            loading="lazy"
            className="absolute inset-0 h-full w-full border-0"
            allowFullScreen
          />
        </div>

        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          data-block-id={block.id}
          data-track-click="map"
          className="flex items-center justify-between gap-3 px-4 py-3 transition active:scale-[0.99]"
        >
          <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--muted)]">
            {block.address}
          </span>
          <span className="shrink-0 text-[13px] font-medium text-[var(--accent)]">
            Yo‘l ko‘rsatish
          </span>
        </a>
      </div>
    );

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
