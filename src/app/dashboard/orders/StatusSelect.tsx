'use client';

import { useState, useTransition } from 'react';
import { STATUS_TONE, type Kind } from '@/lib/crm';

/**
 * Holatni bir bosishda o'zgartirish.
 *
 * Ilgari saqlangach `router.refresh()` chaqirilardi — bu butun sahifani
 * serverdan qayta tortardi va 120ms ping'da sezilarli pauza berardi.
 * Endi natija `onDone` orqali ota komponentga aytiladi, sahifa esa
 * joyida qoladi.
 */
export function StatusSelect({
  kind,
  id,
  value,
  options,
  label,
  onDone,
}: {
  kind: Kind;
  id: string;
  value: string;
  options: { value: string; label: string }[];
  label: string;
  onDone: (status: string) => void;
}) {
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
        onDone(next);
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
      title={error ? label : undefined}
      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-medium outline-none transition disabled:opacity-60 ${
        error ? 'border-red-300 bg-red-50 text-red-600' : STATUS_TONE[status] ?? STATUS_TONE.done
      }`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}
