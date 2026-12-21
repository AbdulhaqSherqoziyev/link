'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Havolani ro'yxatdan o'chirish. Tasodifiy bosishdan saqlash uchun
 * ikki bosqichli: birinchi bosishda «Rostdanmi?» so'raladi.
 */
export function DeleteLink({ pageId, linkId }: { pageId: string; linkId: string }) {
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);

  function remove() {
    setError(false);
    start(async () => {
      try {
        const res = await fetch(`/api/pages/${pageId}/utm/${linkId}`, { method: 'DELETE' });
        if (!res.ok) throw new Error();
        router.refresh();
      } catch {
        setError(true);
        setAsk(false);
      }
    });
  }

  if (ask)
    return (
      <span className="flex items-center gap-1">
        <button
          type="button"
          onClick={remove}
          disabled={pending}
          className="rounded-lg bg-red-600 px-2.5 py-1 text-[12px] font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
        >
          {pending ? 'O‘chirilmoqda…' : 'Ha, o‘chirish'}
        </button>
        <button
          type="button"
          onClick={() => setAsk(false)}
          disabled={pending}
          className="rounded-lg px-2 py-1 text-[12px] text-[var(--ink-3)] transition hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
        >
          Yo‘q
        </button>
      </span>
    );

  return (
    <button
      type="button"
      onClick={() => setAsk(true)}
      title="Ro‘yxatdan o‘chirish"
      aria-label="Ro‘yxatdan o‘chirish"
      className={`rounded-lg p-1.5 transition hover:bg-[var(--surface-2)] ${
        error ? 'text-red-600' : 'text-[var(--ink-3)] hover:text-red-600'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
      </svg>
    </button>
  );
}
