'use client';

import { useState } from 'react';

/**
 * Havolani nusxalash — panelning asosiy vazifasi shu havolani bioga qo'yish,
 * shuning uchun u bir bosishda olinishi kerak.
 */
export function CopyLink({ url }: { url: string }) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      return; // ruxsat berilmasa jim o'tamiz
    }
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={copy}
      title="Havolani nusxalash"
      className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12px] text-[var(--ink-3)] transition hover:bg-[var(--surface-2)] hover:text-[var(--ink-2)]"
    >
      {done ? (
        <>
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-[var(--ok-ink)]" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 13 4 4L19 7" />
          </svg>
          <span className="text-[var(--ok-ink)]">Nusxalandi</span>
        </>
      ) : (
        <>
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="9" y="9" width="12" height="12" rx="2" />
            <path d="M5 15V5a2 2 0 0 1 2-2h10" />
          </svg>
          Nusxalash
        </>
      )}
    </button>
  );
}
