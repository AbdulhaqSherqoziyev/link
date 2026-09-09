'use client';

import type { Block } from '@/lib/blocks/types';
import { IconPicker } from './IconPicker';
import { ColorPicker } from './ColorPicker';
import { MapPicker } from './MapPicker';

const input =
  'w-full rounded-lg border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 text-[13px] text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[var(--brand)]';

/** Blok turiga qarab kerakli maydonlarni ko'rsatadi */
export function BlockFields({
  block,
  onChange,
}: {
  block: Block;
  onChange: (b: Block) => void;
}) {
  const set = (patch: Partial<Block>) => onChange({ ...block, ...patch } as Block);

  switch (block.type) {
    case 'link':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Tugma matni" value={block.text}
            onChange={(e) => set({ text: e.target.value })} />
          <input className={input} placeholder="https://t.me/username" value={block.url}
            onChange={(e) => set({ url: e.target.value })} />
          <input className={input} placeholder="Kichik izoh (ixtiyoriy)" value={block.subtitle ?? ''}
            onChange={(e) => set({ subtitle: e.target.value || undefined })} />
          <input className={input} placeholder="Yorliq (masalan «YANGI»)" value={block.badge ?? ''}
            onChange={(e) => set({ badge: e.target.value || undefined })} />

          <div>
            <p className="mb-1.5 text-[12px] text-[var(--ink-3)]">Ikonka</p>
            <IconPicker value={block.icon} onChange={(icon) => set({ icon })} />
          </div>

          {block.icon && (
            <div>
              <p className="mb-1.5 text-[12px] text-[var(--ink-3)]">Ikonka rangi</p>
              <ColorPicker
                value={block.iconColor}
                onChange={(iconColor) => set({ iconColor })}
                autoLabel="Tugma rangi"
              />
            </div>
          )}

          <div className="border-t border-[var(--line)] pt-3">
            <p className="mb-1.5 text-[12px] text-[var(--ink-3)]">O‘lchami</p>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { id: 'sm' as const, label: 'Kichik' },
                { id: 'md' as const, label: 'O‘rta' },
                { id: 'lg' as const, label: 'Katta' },
              ]).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => set({ size: sz.id })}
                  className={`rounded-lg border py-2 text-[12px] transition ${
                    (block.size ?? 'md') === sz.id
                      ? 'border-[var(--brand)] bg-[var(--brand)]/10 font-medium text-[var(--ink)]'
                      : 'border-[var(--line)] text-[var(--ink-3)] hover:text-[var(--ink)]'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[12px] text-[var(--ink-3)]">Ko‘rinishi</p>
            <div className="grid grid-cols-4 gap-1.5">
              {([
                { id: 'solid' as const, label: 'To‘liq' },
                { id: 'soft' as const, label: 'Yumshoq' },
                { id: 'outline' as const, label: 'Chiziq' },
                { id: 'ghost' as const, label: 'Shaffof' },
              ]).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => set({ style: st.id })}
                  className={`rounded-lg border py-2 text-[12px] transition ${
                    block.style === st.id
                      ? 'border-[var(--brand)] bg-[var(--brand)]/10 font-medium text-[var(--ink)]'
                      : 'border-[var(--line)] text-[var(--ink-3)] hover:text-[var(--ink)]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[12px] text-[var(--ink-3)]">Tugma rangi</p>
            <ColorPicker value={block.bgColor} onChange={(bgColor) => set({ bgColor })} autoLabel="Mavzu rangi" />
          </div>

          <div>
            <p className="mb-1.5 text-[12px] text-[var(--ink-3)]">Matn rangi</p>
            <ColorPicker value={block.textColor} onChange={(textColor) => set({ textColor })} autoLabel="Avtomatik" />
          </div>
        </div>
      );

    case 'phone':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Sarlavha (masalan «Qo‘ng‘iroq qiling»)"
            value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          <input className={input} inputMode="tel" placeholder="+998 90 123 45 67"
            value={block.number}
            onChange={(e) => set({ number: e.target.value })} />
          <label className="flex items-center justify-between rounded-lg border border-[var(--line)] px-3 py-2 text-[13px] text-[var(--ink-2)]">
            Telegram tugmasi
            <input type="checkbox" checked={block.showTelegram ?? false}
              onChange={(e) => set({ showTelegram: e.target.checked })}
              className="h-4 w-4 accent-[var(--brand)]" />
          </label>
          <label className="flex items-center justify-between rounded-lg border border-[var(--line)] px-3 py-2 text-[13px] text-[var(--ink-2)]">
            WhatsApp tugmasi
            <input type="checkbox" checked={block.showWhatsapp ?? false}
              onChange={(e) => set({ showWhatsapp: e.target.checked })}
              className="h-4 w-4 accent-[var(--brand)]" />
          </label>
        </div>
      );

    case 'socials': {
      const STYLES = [
        { id: 'soft' as const, label: 'Sokin' },
        { id: 'brand' as const, label: 'Brend rangi' },
        { id: 'filled' as const, label: 'To‘ldirilgan' },
      ];
      return (
        <div className="flex flex-col gap-3">
          <div>
            <p className="mb-1.5 text-[12px] text-[var(--ink-3)]">Ko‘rinishi</p>
            <div className="grid grid-cols-3 gap-1.5">
              {STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => set({ style: st.id })}
                  className={`rounded-lg border py-2 text-[12px] transition ${
                    (block.style ?? 'soft') === st.id
                      ? 'border-[var(--brand)] bg-[var(--brand)]/15 text-[var(--ink)]'
                      : 'border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <select className={input} value={block.size ?? 'md'}
              onChange={(e) => set({ size: e.target.value as 'sm' | 'md' | 'lg' })}>
              <option value="sm">Kichik</option>
              <option value="md">O‘rta</option>
              <option value="lg">Katta</option>
            </select>
            <select className={input} value={block.shape ?? 'circle'}
              onChange={(e) => set({ shape: e.target.value as 'circle' | 'rounded' })}>
              <option value="circle">Doira</option>
              <option value="rounded">Kvadrat</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            {block.items.map((item, i) => {
              const patchItem = (p: Partial<(typeof block.items)[number]>) => {
                const items = [...block.items];
                items[i] = { ...item, ...p };
                set({ items });
              };
              return (
                <div key={i} className="rounded-lg border border-[var(--line)] p-2">
                  <div className="flex gap-2">
                    <div className="w-36 shrink-0">
                      <IconPicker
                        value={item.network}
                        onChange={(icon) => {
                          if (icon) patchItem({ network: icon as typeof item.network });
                        }}
                      />
                    </div>
                    <input className={input} placeholder="Havola" value={item.url}
                      onChange={(e) => patchItem({ url: e.target.value })} />
                    <button type="button" aria-label="O'chirish"
                      onClick={() => set({ items: block.items.filter((_, j) => j !== i) })}
                      className="shrink-0 px-1 text-[var(--ink-3)] transition hover:text-red-400">×</button>
                  </div>

                  {(block.style ?? 'soft') !== 'soft' && (
                    <div className="mt-2">
                      <ColorPicker
                        value={item.color}
                        onChange={(color) => patchItem({ color })}
                        autoLabel="Brend rangi"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button type="button"
            onClick={() => set({ items: [...block.items, { network: 'telegram', url: '' }] })}
            className="self-start text-[12px] text-[var(--brand)]">+ tarmoq qo‘shish</button>
        </div>
      );
    }

    case 'text':
      return (
        <div className="flex flex-col gap-2">
          <select className={input} value={block.variant}
            onChange={(e) => set({ variant: e.target.value as typeof block.variant })}>
            <option value="h1">Katta sarlavha</option>
            <option value="h2">Sarlavha</option>
            <option value="p">Oddiy matn</option>
            <option value="quote">Iqtibos</option>
          </select>
          <textarea rows={3} className={`${input} resize-none`} placeholder="Matn"
            value={block.content} onChange={(e) => set({ content: e.target.value })} />
        </div>
      );

    case 'image':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Rasm URL" value={block.url}
            onChange={(e) => set({ url: e.target.value })} />
          <input className={input} placeholder="Izoh (ixtiyoriy)" value={block.caption ?? ''}
            onChange={(e) => set({ caption: e.target.value || undefined })} />
        </div>
      );

    case 'video':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="YouTube havolasi" value={block.url}
            onChange={(e) => set({ url: e.target.value })} />
          <input className={input} placeholder="Sarlavha" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
        </div>
      );

    case 'products':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Katalog sarlavhasi" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          <select className={input} value={block.layout}
            onChange={(e) => set({ layout: e.target.value as typeof block.layout })}>
            <option value="grid">To‘r (2 ustun)</option>
            <option value="list">Ro‘yxat</option>
            <option value="carousel">Karusel</option>
          </select>
          <p className="text-[11px] text-[var(--ink-3)]">
            Mahsulotlar «Mahsulotlar» bo‘limida boshqariladi
          </p>
        </div>
      );

    case 'faq':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Sarlavha" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          {block.items.map((item, i) => (
            <div key={i} className="rounded-lg border border-[var(--line)] p-2">
              <div className="flex gap-2">
                <input className={input} placeholder="Savol" value={item.q}
                  onChange={(e) => {
                    const items = [...block.items];
                    items[i] = { ...item, q: e.target.value };
                    set({ items });
                  }} />
                <button type="button" aria-label="O'chirish"
                  onClick={() => set({ items: block.items.filter((_, j) => j !== i) })}
                  className="px-2 text-[var(--ink-3)] transition hover:text-red-400">×</button>
              </div>
              <textarea rows={2} className={`${input} mt-1.5 resize-none`} placeholder="Javob"
                value={item.a} onChange={(e) => {
                  const items = [...block.items];
                  items[i] = { ...item, a: e.target.value };
                  set({ items });
                }} />
            </div>
          ))}
          <button type="button" onClick={() => set({ items: [...block.items, { q: '', a: '' }] })}
            className="self-start text-[12px] text-[var(--brand)]">+ savol qo‘shish</button>
        </div>
      );

    case 'form':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Forma sarlavhasi" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          <input className={input} placeholder="Tavsif" value={block.description ?? ''}
            onChange={(e) => set({ description: e.target.value || undefined })} />
          {block.fields.map((f, i) => (
            <div key={i} className="flex gap-2">
              <input className={input} placeholder="Maydon nomi" value={f.label}
                onChange={(e) => {
                  const fields = [...block.fields];
                  fields[i] = { ...f, label: e.target.value };
                  set({ fields });
                }} />
              <select className={`${input} w-28`} value={f.type}
                onChange={(e) => {
                  const fields = [...block.fields];
                  fields[i] = { ...f, type: e.target.value as typeof f.type };
                  set({ fields });
                }}>
                <option value="text">Matn</option>
                <option value="phone">Telefon</option>
                <option value="email">Email</option>
                <option value="textarea">Uzun matn</option>
              </select>
              <button type="button" aria-label="O'chirish"
                onClick={() => set({ fields: block.fields.filter((_, j) => j !== i) })}
                className="px-2 text-[var(--ink-3)] transition hover:text-red-400">×</button>
            </div>
          ))}
          <button type="button"
            onClick={() => set({
              fields: [...block.fields, { key: `f${block.fields.length + 1}`, label: '', type: 'text', required: false }],
            })}
            className="self-start text-[12px] text-[var(--brand)]">+ maydon qo‘shish</button>
          <input className={input} placeholder="Tugma matni" value={block.submitText}
            onChange={(e) => set({ submitText: e.target.value })} />
        </div>
      );

    case 'timer':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Sarlavha" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          <input type="datetime-local" className={input}
            value={block.endsAt ? block.endsAt.slice(0, 16) : ''}
            onChange={(e) => set({ endsAt: new Date(e.target.value).toISOString() })} />
        </div>
      );

    case 'map':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Sarlavha" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          <MapPicker
            address={block.address}
            lat={block.lat}
            lng={block.lng}
            zoom={block.zoom}
            showMap={block.showMap}
            onChange={(v) => set(v)}
          />
        </div>
      );

    case 'donate':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Sarlavha" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          <textarea rows={2} className={`${input} resize-none`} placeholder="Qisqa izoh"
            value={block.description ?? ''}
            onChange={(e) => set({ description: e.target.value || undefined })} />
          <input className={input} placeholder="https://buymeacoffee.com/nomingiz"
            value={block.url} onChange={(e) => set({ url: e.target.value })} />
          <input className={input} placeholder="Tugma matni" value={block.buttonText ?? ''}
            onChange={(e) => set({ buttonText: e.target.value || undefined })} />
          <p className="text-[11px] text-[var(--ink-3)]">
            BuyMeACoffee, Patreon yoki istalgan qo‘llab-quvvatlash havolasi
          </p>
        </div>
      );

    case 'pricelist':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Sarlavha" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          {block.items.map((it, i) => {
            const patchIt = (p: Partial<typeof it>) => {
              const items = [...block.items];
              items[i] = { ...it, ...p };
              set({ items });
            };
            return (
              <div key={i} className="flex gap-2">
                <input className={input} placeholder="Xizmat nomi" value={it.name}
                  onChange={(e) => patchIt({ name: e.target.value })} />
                <input className={`${input} w-40`} placeholder="150 000 so‘m" value={it.price}
                  onChange={(e) => patchIt({ price: e.target.value })} />
                <button type="button" aria-label="O'chirish"
                  onClick={() => set({ items: block.items.filter((_, j) => j !== i) })}
                  className="shrink-0 px-1 text-[var(--ink-3)] transition hover:text-red-500">×</button>
              </div>
            );
          })}
          <button type="button"
            onClick={() => set({ items: [...block.items, { name: '', price: '' }] })}
            className="self-start text-[12px] font-medium text-[var(--brand)]">+ xizmat qo‘shish</button>
          <p className="text-[11px] text-[var(--ink-3)]">
            Narxni matn sifatida yozing: «dan 100 000 so‘m» yoki «kelishuv asosida»
          </p>
        </div>
      );

    case 'hours':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Sarlavha" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          {block.days.map((d, i) => {
            const patchDay = (p: Partial<typeof d>) => {
              const days = [...block.days];
              days[i] = { ...d, ...p };
              set({ days });
            };
            return (
              <div key={i} className="flex gap-2">
                <input className={input} placeholder="Dush–Juma" value={d.day}
                  onChange={(e) => patchDay({ day: e.target.value })} />
                <input className={input} placeholder="09:00 – 19:00" value={d.time}
                  onChange={(e) => patchDay({ time: e.target.value })} />
                <button type="button" aria-label="O'chirish"
                  onClick={() => set({ days: block.days.filter((_, j) => j !== i) })}
                  className="shrink-0 px-1 text-[var(--ink-3)] transition hover:text-red-500">×</button>
              </div>
            );
          })}
          <button type="button"
            onClick={() => set({ days: [...block.days, { day: '', time: '' }] })}
            className="self-start text-[12px] font-medium text-[var(--brand)]">+ qator qo‘shish</button>
        </div>
      );

    case 'gallery':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Sarlavha" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          <select className={input} value={block.layout}
            onChange={(e) => set({ layout: e.target.value as typeof block.layout })}>
            <option value="grid">To‘r (3 ustun)</option>
            <option value="carousel">Karusel</option>
          </select>
          {block.images.map((img, i) => (
            <div key={i} className="flex gap-2">
              <input className={input} placeholder="Rasm URL" value={img.url}
                onChange={(e) => {
                  const images = [...block.images];
                  images[i] = { ...img, url: e.target.value };
                  set({ images });
                }} />
              <button type="button" aria-label="O'chirish"
                onClick={() => set({ images: block.images.filter((_, j) => j !== i) })}
                className="shrink-0 px-1 text-[var(--ink-3)] transition hover:text-red-500">×</button>
            </div>
          ))}
          <button type="button"
            onClick={() => set({ images: [...block.images, { url: '' }] })}
            className="self-start text-[12px] font-medium text-[var(--brand)]">+ rasm qo‘shish</button>
        </div>
      );

    case 'reviews':
      return (
        <div className="flex flex-col gap-2">
          <input className={input} placeholder="Sarlavha" value={block.title ?? ''}
            onChange={(e) => set({ title: e.target.value || undefined })} />
          {block.items.map((r, i) => {
            const patchR = (p: Partial<typeof r>) => {
              const items = [...block.items];
              items[i] = { ...r, ...p };
              set({ items });
            };
            return (
              <div key={i} className="rounded-lg border border-[var(--line)] p-2">
                <div className="flex gap-2">
                  <input className={input} placeholder="Mijoz ismi" value={r.author}
                    onChange={(e) => patchR({ author: e.target.value })} />
                  <select className={`${input} w-24`} value={r.rating ?? 5}
                    onChange={(e) => patchR({ rating: Number(e.target.value) })}>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                  </select>
                  <button type="button" aria-label="O'chirish"
                    onClick={() => set({ items: block.items.filter((_, j) => j !== i) })}
                    className="shrink-0 px-1 text-[var(--ink-3)] transition hover:text-red-500">×</button>
                </div>
                <textarea rows={2} className={`${input} mt-1.5 resize-none`} placeholder="Sharh matni"
                  value={r.text} onChange={(e) => patchR({ text: e.target.value })} />
              </div>
            );
          })}
          <button type="button"
            onClick={() => set({ items: [...block.items, { author: '', text: '', rating: 5 }] })}
            className="self-start text-[12px] font-medium text-[var(--brand)]">+ sharh qo‘shish</button>
        </div>
      );

    case 'divider':
      return (
        <div className="flex flex-col gap-2">
          <select className={input} value={block.style}
            onChange={(e) => set({ style: e.target.value as typeof block.style })}>
            <option value="line">Chiziq</option>
            <option value="dots">Nuqtalar</option>
            <option value="label">Sarlavhali chiziq</option>
          </select>
          {block.style === 'label' && (
            <input className={input} placeholder="Sarlavha (masalan «Xizmatlar»)" value={block.label ?? ''}
              onChange={(e) => set({ label: e.target.value || undefined })} />
          )}
        </div>
      );

    case 'spacer':
      return (
        <select className={input} value={block.size}
          onChange={(e) => set({ size: e.target.value as typeof block.size })}>
          <option value="sm">Kichik</option>
          <option value="md">O‘rta</option>
          <option value="lg">Katta</option>
        </select>
      );
  }
}
