'use client';

import { useState } from 'react';
import { allIcons, socialColors, ICON_LABELS, type IconName } from '@/components/blocks/icons';

const SOCIAL: IconName[] = [
  'instagram', 'telegram', 'whatsapp', 'youtube', 'tiktok',
  'facebook', 'x', 'linkedin', 'phone', 'email', 'website',
];
const OTHER: IconName[] = [
  'cart', 'truck', 'percent', 'fire', 'gift', 'star', 'heart',
  'chat', 'calendar', 'clock', 'pin', 'play', 'camera', 'music', 'user',
];

/** Ro'yxat emas, vizual to'r — foydalanuvchi ikonkani ko'rib tanlaydi */
export function IconPicker({
  value,
  onChange,
}: {
  value?: string;
  onChange: (icon: string | undefined) => void;
}) {
  const [open, setOpen] = useState(false);
  const Current = value && value in allIcons ? allIcons[value as IconName] : null;

  function pick(name: IconName) {
    onChange(name);
    setOpen(false);
  }

  const cell = (name: IconName) => {
    const Icon = allIcons[name];
    const brand = socialColors[name as keyof typeof socialColors];
    const active = value === name;
    return (
      <button
        key={name}
        type="button"
        title={ICON_LABELS[name]}
        onClick={() => pick(name)}
        className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
          active
            ? 'border-[var(--brand)] bg-[var(--brand)]/20'
            : 'border-transparent bg-[var(--surface-2)] hover:bg-[var(--surface-2)]'
        }`}
      >
        <Icon className="h-4.5 w-4.5" style={brand ? { color: brand } : undefined} />
      </button>
    );
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-[13px] text-[var(--ink)] transition hover:border-[var(--line-2)]"
      >
        {Current ? (
          <>
            <Current
              className="h-4 w-4"
              style={
                socialColors[value as keyof typeof socialColors]
                  ? { color: socialColors[value as keyof typeof socialColors] }
                  : undefined
              }
            />
            <span className="flex-1 text-left">{ICON_LABELS[value as IconName]}</span>
          </>
        ) : (
          <span className="flex-1 text-left text-[var(--ink-3)]">Ikonka tanlang</span>
        )}
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 opacity-40" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <>
          {/* Tashqariga bosilganda yopilsin */}
          <button type="button" aria-label="Yopish" className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} />
          {/* Tirgak tor bo'lishi mumkin — oyna o'z kengligini oladi */}
          <div className="absolute left-0 z-20 mt-1 w-[268px] rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 shadow-2xl">
            <p className="mb-1.5 text-[11px] uppercase tracking-wide text-[var(--ink-3)]">Ijtimoiy tarmoqlar</p>
            <div className="grid grid-cols-6 gap-1.5">{SOCIAL.map(cell)}</div>

            <p className="mb-1.5 mt-3 text-[11px] uppercase tracking-wide text-[var(--ink-3)]">Boshqalar</p>
            <div className="grid grid-cols-6 gap-1.5">{OTHER.map(cell)}</div>

            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange(undefined);
                  setOpen(false);
                }}
                className="mt-3 w-full rounded-lg border border-[var(--line)] py-1.5 text-[12px] text-[var(--ink-2)] transition hover:text-[var(--ink)]"
              >
                Ikonkani olib tashlash
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
