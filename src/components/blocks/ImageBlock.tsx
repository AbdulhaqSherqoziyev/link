import type { z } from 'zod';
import type { imageBlock } from '@/lib/blocks/types';
import { safeUrl } from '@/lib/utils';

const ratios = { '1:1': 'aspect-square', '4:3': 'aspect-[4/3]', '16:9': 'aspect-video', auto: '' };

export function ImageBlock({ block }: { block: z.infer<typeof imageBlock> }) {
  const ratio = block.ratio ?? 'auto';
  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- foydalanuvchi yuklagan tashqi URL
    <img
      src={block.url}
      alt={block.alt ?? ''}
      loading="lazy"
      decoding="async"
      className={`w-full rounded-[var(--radius)] object-cover ${ratios[ratio]}`}
    />
  );
  return (
    <figure className="tl-block w-full">
      {block.link ? (
        <a
          href={safeUrl(block.link)}
          target="_blank"
          rel="noopener noreferrer"
          data-block-id={block.id}
          data-track-click="image"
        >
          {img}
        </a>
      ) : (
        img
      )}
      {block.caption && (
        <figcaption className="mt-2 text-center text-[13px] text-[var(--muted)]">
          {block.caption}
        </figcaption>
      )}
    </figure>
  );
}
