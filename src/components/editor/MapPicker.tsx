'use client';

import { useState } from 'react';

export type Coords = { lat: number; lng: number };

/**
 * Yandex havolasi yoki koordinatalardan nuqtani ajratib oladi.
 *
 * Qo'llab-quvvatlanadigan ko'rinishlar:
 *   …/maps/?ll=69.240562,41.311081&z=17        (uzunlik, kenglik)
 *   …/maps/?whatshere[point]=69.240562,41.311081
 *   41.311081, 69.240562                        (kenglik, uzunlik — odam yozadigan tartib)
 */
export function parseLocation(input: string): Coords | null {
  const text = decodeURIComponent(input.trim());

  // Yandex havolasidagi ll= yoki whatshere[point]= — tartib: lng,lat
  const fromUrl = text.match(/(?:[?&]ll=|whatshere\[point\]=)(-?\d+\.?\d*)[,%2C]+(-?\d+\.?\d*)/i);
  if (fromUrl) {
    const lng = Number(fromUrl[1]);
    const lat = Number(fromUrl[2]);
    if (valid(lat, lng)) return { lat, lng };
  }

  // Oddiy juftlik — odam odatda kenglik, uzunlik tartibida yozadi
  const pair = text.match(/^\s*(-?\d+\.?\d*)\s*[,;\s]\s*(-?\d+\.?\d*)\s*$/);
  if (pair) {
    let lat = Number(pair[1]);
    let lng = Number(pair[2]);

    // Kenglik 90 dan katta bo'lolmaydi — tartib aniq teskari
    if (Math.abs(lat) > 90 && Math.abs(lng) <= 90) [lat, lng] = [lng, lat];
    // Ikkalasi ham 90 dan kichik bo'lsa tartibni faqat joylashuv aytadi:
    // nuqta O'zbekistondan tashqarida, teskarisi esa ichida bo'lsa — almashtiramiz
    else if (!inUzbekistan(lat, lng) && inUzbekistan(lng, lat)) [lat, lng] = [lng, lat];

    if (valid(lat, lng)) return { lat, lng };
  }

  return null;
}

/** O'zbekiston chegaralari — koordinata tartibini aniqlash uchun */
function inUzbekistan(lat: number, lng: number): boolean {
  return lat >= 37 && lat <= 45.7 && lng >= 55.9 && lng <= 73.2;
}

function valid(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) && Number.isFinite(lng) &&
    Math.abs(lat) <= 90 && Math.abs(lng) <= 180 &&
    !(lat === 0 && lng === 0)
  );
}

const input =
  'w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[13px] text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[var(--brand)]';

/**
 * Manzilni Yandex xaritadan tanlash.
 *
 * Yandex'ning interaktiv JS xaritasi API kalitini talab qiladi, shuning uchun
 * bu yerda kalitsiz ishlaydigan yo'l ishlatiladi: foydalanuvchi xaritani
 * ochadi, joyni topadi, havolani nusxalaydi va shu yerga tashlaydi.
 * Nuqta darhol quyidagi xaritada ko'rinadi — to'g'ri joy ekaniga ishonch hosil
 * qilish uchun.
 */
export function MapPicker({
  address,
  lat,
  lng,
  zoom,
  showMap,
  onChange,
}: {
  address: string;
  lat?: number;
  lng?: number;
  zoom?: number;
  showMap?: boolean;
  onChange: (v: { address?: string; lat?: number; lng?: number; zoom?: number; showMap?: boolean }) => void;
}) {
  const [paste, setPaste] = useState('');
  const [error, setError] = useState('');

  const has = typeof lat === 'number' && typeof lng === 'number';
  const z = zoom ?? 16;

  // Xaritani qidiruv bo'yicha ochamiz — foydalanuvchi joyini tez topadi
  const searchUrl = `https://yandex.uz/maps/?text=${encodeURIComponent(address || 'Toshkent')}`;
  const preview = has
    ? `https://yandex.uz/map-widget/v1/?ll=${lng}%2C${lat}&z=${z}&pt=${lng}%2C${lat}`
    : null;

  function apply(raw: string) {
    setPaste(raw);
    if (!raw.trim()) {
      setError('');
      return;
    }
    const c = parseLocation(raw);
    if (!c) {
      setError('Havola yoki koordinatani tanib bo‘lmadi');
      return;
    }
    setError('');
    onChange({ lat: c.lat, lng: c.lng });
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        className={input}
        placeholder="Manzil matni (masalan: Toshkent, Chilonzor 9-mavze, 42-uy)"
        value={address}
        onChange={(e) => onChange({ address: e.target.value })}
      />

      <div className="rounded-lg border border-[var(--line)] p-3">
        <p className="text-[12px] font-medium text-[var(--ink-2)]">Xaritadan aniq joyni tanlash</p>
        <ol className="mt-1.5 list-inside list-decimal text-[11px] leading-relaxed text-[var(--ink-3)]">
          <li>Yandex xaritani oching va joyingizni toping</li>
          <li>Kerakli nuqtaga o‘ng tugma bosib «Bu yer nima?» ni tanlang</li>
          <li>Brauzerdagi havolani nusxalab, pastga tashlang</li>
        </ol>

        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-2)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-2)] shadow-sm transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
        >
          Yandex xaritani ochish
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </a>

        <input
          className={`${input} mt-2`}
          placeholder="Havolani yoki 41.311081, 69.240562 ni shu yerga tashlang"
          value={paste}
          onChange={(e) => apply(e.target.value)}
        />
        {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
        {has && !error && (
          <p className="mt-1 text-[11px] text-[var(--ok-ink)]">
            Nuqta saqlandi: {lat!.toFixed(6)}, {lng!.toFixed(6)}
          </p>
        )}
      </div>

      {preview && (
        <div className="overflow-hidden rounded-lg border border-[var(--line)]">
          <iframe src={preview} title="Tanlangan joy" loading="lazy" className="h-44 w-full border-0" />
        </div>
      )}

      <div className="flex items-center gap-2">
        <label className="flex flex-1 items-center justify-between rounded-lg border border-[var(--line)] px-3 py-2 text-[13px] text-[var(--ink-2)]">
          Xarita sahifada ko‘rinsin
          <input
            type="checkbox"
            checked={showMap ?? false}
            onChange={(e) => onChange({ showMap: e.target.checked })}
            className="h-4 w-4 accent-[var(--brand)]"
          />
        </label>

        <label className="flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-[13px] text-[var(--ink-2)]">
          Masshtab
          <input
            type="number"
            min={3}
            max={19}
            value={z}
            onChange={(e) => onChange({ zoom: Math.min(19, Math.max(3, Number(e.target.value) || 16)) })}
            className="w-12 bg-transparent text-center text-[13px] text-[var(--ink)] outline-none"
          />
        </label>
      </div>

      {has && (
        <button
          type="button"
          onClick={() => {
            onChange({ lat: undefined, lng: undefined });
            setPaste('');
          }}
          className="self-start text-[12px] text-[var(--ink-3)] underline"
        >
          Nuqtani olib tashlash
        </button>
      )}
    </div>
  );
}
