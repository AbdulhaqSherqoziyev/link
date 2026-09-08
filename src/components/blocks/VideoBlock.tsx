'use client';

import { useState } from 'react';
import type { z } from 'zod';
import type { videoBlock } from '@/lib/blocks/types';
import type { Dict } from '@/lib/i18n';

/** YouTube ID ni har xil URL ko'rinishlaridan ajratib oladi */
function youtubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/,
  );
  return m ? m[1] : null;
}

/**
 * "Facade" usuli: avval faqat rasm ko'rsatiladi, bosilgandan keyin iframe yuklanadi.
 * YouTube iframe ~1MB JS tortadi — sahifa ochilishida uni yuklamaymiz.
 */
export function VideoBlock({
  block,
  dict,
}: {
  block: z.infer<typeof videoBlock>;
  dict: Dict;
}) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(block.url);

  if (!id) {
    return (
      <a
        href={block.url}
        target="_blank"
        rel="noopener noreferrer"
        data-block-id={block.id}
        data-track-click="video"
        className="tl-block block w-full rounded-[var(--radius)] bg-[var(--card)] px-4 py-3.5 text-center text-[15px] font-medium text-[var(--text)]"
      >
        {block.title ?? dict.watchVideo}
      </a>
    );
  }

  return (
    <div className="tl-block w-full overflow-hidden rounded-[var(--radius)] bg-black">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={block.title ?? 'Video'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="aspect-video w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          data-block-id={block.id}
          data-track-click="video"
          aria-label={block.title ?? dict.watchVideo}
          className="group relative block aspect-video w-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- YouTube CDN */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt={block.title ?? ''}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/10">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 shadow-xl transition-transform group-hover:scale-110">
              <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6 fill-black">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
          {block.title && (
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-left text-[14px] font-medium text-white">
              {block.title}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
