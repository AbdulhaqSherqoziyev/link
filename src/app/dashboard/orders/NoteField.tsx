'use client';

import { useState, useTransition } from 'react';
import type { Kind } from '@/lib/crm';
import type { AdminDict } from '@/lib/i18n-admin';

/**
 * Sotuvchining ichki izohi. Mijoz buni ko'rmaydi.
 *
 * Nega kerak: «ertaga 15:00 da qo'ng'iroq qilish» kabi narsalar hozir
 * sotuvchining boshida yoki daftarida qolib ketardi.
 *
 * Yozayotganda saqlamaydi — fokusdan chiqqanda yoki Ctrl/Cmd+Enter
 * bosilganda saqlaydi, shunda har harfga so'rov ketmaydi.
 */
export function NoteField({
  kind,
  id,
  value,
  t,
  onSaved,
}: {
  kind: Kind;
  id: string;
  value: string | null;
  t: AdminDict;
  onSaved: (note: string | null) => void;
}) {
  const [text, setText] = useState(value ?? '');
  const [saved, setSaved] = useState(value ?? '');
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);

  const dirty = text !== saved;

  function save() {
    if (!dirty) return;
    const next = text;
    setError(false);
    start(async () => {
      try {
        const res = await fetch(`/api/${kind}/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ note: next }),
        });
        if (!res.ok) throw new Error();
        setSaved(next);
        onSaved(next.trim() || null);
      } catch {
        setError(true);
      }
    });
  }

  return (
    <div className="mt-2.5 border-t border-[var(--line)] pt-2.5">
      <div className="flex items-center gap-2">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-[var(--ink-3)]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 5.5h16M4 12h16M4 18.5h9" />
        </svg>
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              e.currentTarget.blur();
            }
          }}
          placeholder={t.notePlaceholder}
          className="min-h-8 flex-1 resize-y rounded-lg border border-transparent bg-[var(--surface-2)] px-2.5 py-1.5 text-[13px] text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[var(--brand)] focus:bg-[var(--surface)]"
        />
        <span className="w-16 shrink-0 text-right text-[11px] text-[var(--ink-3)]">
          {error ? <span className="text-red-500">{t.noteError}</span> : pending ? t.noteSaving : dirty ? t.noteUnsaved : ''}
        </span>
      </div>
    </div>
  );
}
