'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

type Kind = 'orders' | 'leads';

const LABELS: Record<Kind, Record<string, string>> = {
  orders: { new: 'Yangi', paid: 'To‘langan', shipped: 'Yo‘lda', done: 'Yakunlandi', cancelled: 'Bekor' },
  leads: { new: 'Yangi', contacted: 'Bog‘lanildi', done: 'Yakunlandi', cancelled: 'Bekor' },
};

const TONE: Record<string, string> = {
  new: 'bg-[var(--brand)]/10 text-[var(--brand)] border-[var(--brand)]/25',
  paid: 'bg-[var(--ok-bg)] text-[var(--ok-ink)] border-[var(--ok-ink)]/25',
  contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  shipped: 'bg-amber-50 text-amber-700 border-amber-200',
  done: 'bg-[var(--surface-2)] text-[var(--ink-2)] border-[var(--line-2)]',
  cancelled: 'bg-red-50 text-red-600 border-red-200',
};

/** Holatni bir bosishda o'zgartirish — sotuvchi shu ekrandan ish yuritadi */
export function StatusSelect({ kind, id, value }: { kind: Kind; id: string; value: string }) {
  const router = useRouter();
  const [status, setStatus] = useState(value);
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);

  function change(next: string) {
    const prev = status;
    setStatus(next); // darhol ko'rsatamiz, so'rov orqada ketadi
    setError(false);
    start(async () => {
      try {
        const res = await fetch(`/api/${kind}/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: next }),
        });
        if (!res.ok) throw new Error();
        router.refresh();
      } catch {
        setStatus(prev); // saqlanmasa orqaga qaytaramiz
        setError(true);
      }
    });
  }

  return (
    <select
      value={status}
      disabled={pending}
      onChange={(e) => change(e.target.value)}
      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-medium outline-none transition disabled:opacity-60 ${
        error ? 'border-red-300 bg-red-50 text-red-600' : TONE[status] ?? TONE.done
      }`}
    >
      {Object.entries(LABELS[kind]).map(([v, label]) => (
        <option key={v} value={v}>{label}</option>
      ))}
    </select>
  );
}
