'use client';

import { useState } from 'react';
import type { z } from 'zod';
import type { formBlock } from '@/lib/blocks/types';
import { getSessionId } from '@/lib/session-id';

type Props = { block: z.infer<typeof formBlock>; pageId: string };

export function FormBlock({ block, pageId }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  const set = (k: string, v: string) => setValues((p) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageId, blockId: block.id, fields: values, sessionId: getSessionId() }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Yuborishda xatolik');
      }
      setState('done');
    } catch (err) {
      setState('error');
      setError(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    }
  }

  if (state === 'done')
    return (
      <div className="tl-block w-full rounded-[var(--radius)] bg-[var(--card)] px-5 py-8 text-center backdrop-blur-sm">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)]">
          <svg viewBox="0 0 24 24" className="h-6 w-6 stroke-[var(--accent-text)]" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 13 4 4L19 7" />
          </svg>
        </div>
        <p className="text-[15px] font-medium text-[var(--text)]">{block.successText}</p>
      </div>
    );

  const inputCls =
    'w-full rounded-[var(--radius)] border border-white/10 bg-[var(--card)] px-4 py-3 text-[15px] text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/25';

  return (
    <form
      onSubmit={submit}
      data-block-id={block.id}
      className="tl-block w-full rounded-[var(--radius)] bg-[var(--card)] p-4 backdrop-blur-sm"
    >
      {block.title && (
        <h3 className="mb-1 text-center text-lg font-semibold text-[var(--text)]">{block.title}</h3>
      )}
      {block.description && (
        <p className="mb-4 text-center text-[14px] text-[var(--muted)]">{block.description}</p>
      )}

      <div className="flex flex-col gap-3">
        {block.fields.map((f) => (
          <div key={f.key}>
            {f.type === 'textarea' ? (
              <textarea
                required={f.required}
                placeholder={f.label}
                rows={3}
                value={values[f.key] ?? ''}
                onChange={(e) => set(f.key, e.target.value)}
                className={`${inputCls} resize-none`}
              />
            ) : f.type === 'select' ? (
              <select
                required={f.required}
                value={values[f.key] ?? ''}
                onChange={(e) => set(f.key, e.target.value)}
                className={inputCls}
              >
                <option value="">{f.label}</option>
                {f.options?.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={f.type === 'phone' ? 'tel' : f.type === 'email' ? 'email' : 'text'}
                inputMode={f.type === 'phone' ? 'tel' : undefined}
                required={f.required}
                placeholder={f.type === 'phone' ? '+998 90 123 45 67' : f.label}
                value={values[f.key] ?? ''}
                onChange={(e) => set(f.key, e.target.value)}
                className={inputCls}
              />
            )}
          </div>
        ))}
      </div>

      {error && <p className="mt-3 text-center text-[13px] text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={state === 'sending'}
        className="mt-4 flex min-h-12 w-full items-center justify-center rounded-[var(--radius)] bg-[var(--accent)] px-4 font-semibold text-[var(--accent-text)] transition active:scale-[0.98] disabled:opacity-60"
      >
        {state === 'sending' ? 'Yuborilmoqda…' : block.submitText}
      </button>
    </form>
  );
}
