import type { z } from 'zod';
import type { galleryBlock } from '@/lib/blocks/types';

/** Rasm galereyasi — ishlarni ko'rsatish uchun (salon, usta, tort) */
export function GalleryBlock({ block }: { block: z.infer<typeof galleryBlock> }) {
  const images = block.images.filter((i) => i.url);
  if (!images.length) return null;

  const carousel = block.layout === 'carousel';

  return (
    <div className="tl-block w-full">
      {block.title && (
        <h3 className="mb-3 text-center text-lg font-semibold text-[var(--text)]">{block.title}</h3>
      )}

      <div
        className={
          carousel
            ? 'flex snap-x snap-mandatory gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
            : 'grid grid-cols-3 gap-2'
        }
      >
        {images.map((img, i) => (
          <figure
            key={i}
            className={carousel ? 'w-[70%] shrink-0 snap-start' : ''}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- foydalanuvchi yuklagan rasm */}
            <img
              src={img.url}
              alt={img.caption ?? ''}
              loading="lazy"
              decoding="async"
              className="aspect-square w-full rounded-[var(--radius)] object-cover"
            />
            {img.caption && (
              <figcaption className="mt-1 truncate text-center text-[11px] text-[var(--muted)]">
                {img.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </div>
  );
}
