'use client';

import { useId, useRef, useState } from 'react';

const MAX_SIDE = 1400;
const QUALITY = 0.85;

/**
 * Rasmni yuklashdan OLDIN brauzerda kichraytiradi.
 * Telefondagi surat 4-6 MB bo'ladi; sekin mobil internetda uni to'g'ridan-to'g'ri
 * yuborish bir necha daqiqa oladi va sahifani ham og'irlashtiradi.
 * Kichraytirilgandan keyin odatda 100-250 KB qoladi.
 *
 * GIF tegilmaydi — qayta chizilsa animatsiya yo'qoladi.
 */
async function shrink(file: File): Promise<Blob> {
  if (file.type === 'image/gif') return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));

    // Allaqachon kichik va yengil bo'lsa — qayta siqishdan foyda yo'q
    if (scale === 1 && file.size < 400_000) {
      bitmap.close();
      return file;
    }

    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();

    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, 'image/webp', QUALITY),
    );
    // Siqish foyda bermasa asl faylni qoldiramiz
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file; // brauzer qo'llab-quvvatlamasa asl fayl ketadi
  }
}

export function ImageUpload({
  value,
  onChange,
  label = 'Rasm',
  aspect = 'square',
}: {
  value?: string | null;
  onChange: (url: string | null) => void;
  label?: string;
  aspect?: 'square' | 'wide' | 'avatar';
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handle(file: File) {
    setBusy(true);
    setError('');
    try {
      const blob = await shrink(file);
      const form = new FormData();
      const name = blob.type === 'image/webp' ? 'rasm.webp' : file.name;
      form.append('file', new File([blob], name, { type: blob.type }));

      const res = await fetch('/api/upload', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Yuklab bo‘lmadi');
      onChange(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Yuklab bo‘lmadi');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  const shape =
    aspect === 'avatar' ? 'h-16 w-16 rounded-full'
    : aspect === 'wide' ? 'h-20 w-32 rounded-lg'
    : 'h-16 w-16 rounded-lg';

  return (
    <div>
      <div className="flex items-center gap-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- yuklangan rasm
          <img src={value} alt="" className={`${shape} shrink-0 border border-[var(--line)] object-cover`} />
        ) : (
          <div className={`${shape} flex shrink-0 items-center justify-center border border-dashed border-[var(--line-2)] bg-[var(--surface-2)]`}>
            <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-[var(--ink-3)]" fill="none" strokeWidth="1.6">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="9" cy="10" r="1.6" />
              <path d="m4 18 5-5 4 4 2.5-2.5L20 18" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex gap-2">
            <label
              htmlFor={id}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--line-2)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-medium shadow-sm transition ${
                busy
                  ? 'pointer-events-none text-[var(--ink-3)]'
                  : 'text-[var(--ink-2)] hover:border-[var(--brand)] hover:text-[var(--brand)]'
              }`}
            >
              {busy ? (
                <>
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-[var(--line-2)] border-t-[var(--brand)]" />
                  Yuklanmoqda…
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
                  </svg>
                  {value ? 'Almashtirish' : `${label} yuklash`}
                </>
              )}
            </label>

            {value && !busy && (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="rounded-lg px-2 py-1.5 text-[12px] text-[var(--ink-3)] transition hover:text-red-500"
              >
                O‘chirish
              </button>
            )}
          </div>

          {error ? (
            <p className="text-[11px] text-red-500">{error}</p>
          ) : (
            <p className="text-[11px] text-[var(--ink-3)]">
              Telefondagi suratni tanlang — o‘zi kichraytiriladi
            </p>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handle(f);
        }}
      />
    </div>
  );
}
