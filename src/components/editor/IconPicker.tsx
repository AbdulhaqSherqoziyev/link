'use client';

import { useMemo, useState } from 'react';
import { allIcons, socialColors, ICON_LABELS } from '@/components/blocks/icons';
import { ICON_GROUPS, type IconName } from '@/lib/blocks/icon-names';

/**
 * Ikonka tanlash — ro'yxat emas, vizual to'r.
 *
 * Ikonkalar 70 dan oshgani uchun guruhlarga bo'lingan va qidiruv qo'shilgan:
 * "app" deb yozilsa App Store chiqadi. Guruhlar `icon-names.ts` dan olinadi,
 * shuning uchun yangi ikonka qo'shilsa bu yerni yangilash shart emas.
 */
export function IconPicker({
  value,
  onChange,
}: {
  value?: string;
  onChange: (icon: string | undefined) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  const Current = value && value in allIcons ? allIcons[value as IconName] : null;
  const currentColor = socialColors[value as IconName];

  function pick(name: IconName) {
    onChange(name);
    setOpen(false);
    setQ('');
  }

  /** Qidiruv: ham o'zbekcha nom, ham inglizcha kalit bo'yicha */
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return ICON_GROUPS;
    const match = (n: IconName) =>
      n.includes(needle) || ICON_LABELS[n].toLowerCase().includes(needle);
    return ICON_GROUPS.map((g) => ({ ...g, icons: g.icons.filter(match) })).filter(
      (g) => g.icons.length > 0,
    );
  }, [q]);

  const cell = (name: IconName) => {
    const Icon = allIcons[name];
    const brand = socialColors[name];
    const active = value === name;
    return (
      <button
        key={name}
        type="button"
        title={ICON_LABELS[name]}
        onClick={() => pick(name)}
        className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
          active
            ? 'border-[var(--brand)] bg-[var(--brand)]/15'
            : 'border-transparent bg-[var(--surface-2)] hover:border-[var(--line-2)]'
        }`}
      >
        <Icon className="h-[18px] w-[18px]" style={brand ? { color: brand } : undefined} />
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
            <Current className="h-4 w-4" style={currentColor ? { color: currentColor } : undefined} />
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
          <button
            type="button"
            aria-label="Yopish"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
          />
          {/* Tirgak tor bo'lishi mumkin — oyna o'z kengligini oladi */}
          <div className="absolute left-0 z-20 mt-1 w-[300px] rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 shadow-2xl">
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Qidirish: telegram, do‘kon…"
              className="mb-2.5 w-full rounded-lg border border-[var(--line)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[13px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-3)] focus:border-[var(--brand)]"
            />

            {/* Ro'yxat uzun — o'z ichida aylansin, sahifa emas */}
            <div className="max-h-[280px] overflow-y-auto pr-0.5">
              {groups.length === 0 && (
                <p className="py-6 text-center text-[12px] text-[var(--ink-3)]">Topilmadi</p>
              )}
              {groups.map((g) => (
                <div key={g.label} className="mb-3 last:mb-0">
                  <p className="mb-1.5 text-[11px] uppercase tracking-wide text-[var(--ink-3)]">
                    {g.label}
                  </p>
                  <div className="grid grid-cols-6 gap-1.5">{g.icons.map(cell)}</div>
                </div>
              ))}
            </div>

            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange(undefined);
                  setOpen(false);
                }}
                className="mt-2.5 w-full rounded-lg border border-[var(--line)] py-1.5 text-[12px] text-[var(--ink-2)] transition hover:text-[var(--ink)]"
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
