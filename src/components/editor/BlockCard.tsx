'use client';

import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Block } from '@/lib/blocks/types';
import { BlockFields } from './BlockFields';
import { isBlockReady } from '@/lib/blocks/ready';

export const BLOCK_LABELS: Record<Block['type'], string> = {
  link: 'Tugma',
  socials: 'Ijtimoiy tarmoqlar',
  text: 'Matn',
  image: 'Rasm',
  video: 'Video',
  form: 'Ariza formasi',
  products: 'Mahsulotlar',
  faq: 'Savol-javob',
  timer: 'Taymer',
  map: 'Manzil',
  donate: 'Qo‘llab-quvvatlash',
  pricelist: 'Narxlar ro‘yxati',
  hours: 'Ish vaqti',
  gallery: 'Galereya',
  reviews: 'Sharhlar',
  divider: 'Ajratuvchi',
  phone: 'Telefon raqami',
  spacer: 'Bo‘sh joy',
};

/** Blok kartasi — sudrab tartibini o'zgartirish va sozlamalarni ochish */
export function BlockCard({
  block,
  onChange,
  onRemove,
}: {
  block: Block;
  onChange: (b: Block) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ready = isBlockReady(block);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  const summary =
    block.type === 'link' ? block.text
    : block.type === 'text' ? block.content.slice(0, 40)
    : block.type === 'socials' ? `${block.items.length} ta tarmoq`
    : block.type === 'faq' ? `${block.items.length} ta savol`
    : block.type === 'form' ? (block.title ?? 'Forma')
    : block.type === 'map' ? block.address
    : block.type === 'products' ? (block.title ?? 'Katalog')
    : block.type === 'donate' ? (block.title ?? 'Qo‘llab-quvvatlash')
    : block.type === 'pricelist' ? `${block.items.length} ta xizmat`
    : block.type === 'hours' ? `${block.days.length} ta qator`
    : block.type === 'gallery' ? `${block.images.length} ta rasm`
    : block.type === 'reviews' ? `${block.items.length} ta sharh`
    : block.type === 'divider' ? (block.label ?? 'Chiziq')
    : block.type === 'phone' ? block.number
    : '';

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-xl border bg-[var(--surface)] shadow-sm transition ${
        isDragging ? 'z-10 border-[var(--brand)] shadow-xl' : 'border-[var(--line)]'
      } ${!ready ? 'border-amber-300' : ''} ${block.hidden ? 'opacity-50' : ''}`}
    >
      <div className="flex items-center gap-2 p-3">
        <button
          type="button"
          aria-label="Sudrab ko'chirish"
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none px-1 text-[var(--ink-3)] transition hover:text-[var(--ink-2)] active:cursor-grabbing"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
            <circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" />
            <circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" />
            <circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" />
          </svg>
        </button>

        <button type="button" onClick={() => setOpen(!open)} className="min-w-0 flex-1 text-left">
          <p className="flex items-center gap-2 text-[13px] font-medium text-[var(--ink)]">
            {BLOCK_LABELS[block.type]}
            {!ready && (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                to‘ldirilmagan
              </span>
            )}
          </p>
          {summary && <p className="truncate text-[12px] text-[var(--ink-3)]">{summary}</p>}
        </button>

        <button
          type="button"
          aria-label={block.hidden ? 'Ko‘rsatish' : 'Yashirish'}
          onClick={() => onChange({ ...block, hidden: !block.hidden })}
          className="px-1.5 text-[var(--ink-3)] transition hover:text-[var(--ink-2)]"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            {block.hidden ? (
              <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.4 5.2A9.5 9.5 0 0112 5c5 0 9 4.5 9 7a11 11 0 01-2.4 3.4M6.2 6.2A11.4 11.4 0 003 12c0 2.5 4 7 9 7 1.2 0 2.3-.2 3.3-.6" />
            ) : (
              <>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </>
            )}
          </svg>
        </button>

        <button
          type="button"
          aria-label="O'chirish"
          onClick={onRemove}
          className="px-1.5 text-[var(--ink-3)] transition hover:text-red-400"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M6 7l1 13a1 1 0 001 1h8a1 1 0 001-1l1-13" />
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-[var(--line)] p-3">
          <BlockFields block={block} onChange={onChange} />
        </div>
      )}
    </div>
  );
}
