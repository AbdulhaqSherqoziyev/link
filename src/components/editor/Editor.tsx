'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { restrictToVerticalAxis, restrictToParentElement } from '@dnd-kit/modifiers';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Block, Blocks, Theme } from '@/lib/blocks/types';
import type { Page, Product } from '@/db/schema';
import { BlockCard } from './BlockCard';
import { AddBlock } from './AddBlock';
import { ThemePicker } from './ThemePicker';
import { Preview } from './Preview';
import { ProductsEditor, toDraft, type DraftProduct } from './ProductsEditor';
import { LOCALES, LOCALE_NAMES, type Locale } from '@/lib/i18n';
import { ImageUpload } from './ImageUpload';

type Tab = 'blocks' | 'products' | 'design' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'blocks', label: 'Bloklar' },
  { id: 'products', label: 'Mahsulotlar' },
  { id: 'design', label: 'Dizayn' },
  { id: 'settings', label: 'Sozlamalar' },
];

export function Editor({ page, initialProducts }: { page: Page; initialProducts: Product[] }) {
  const [tab, setTab] = useState<Tab>('blocks');
  const [title, setTitle] = useState(page.title);
  const [bio, setBio] = useState(page.bio);
  const [avatarUrl, setAvatarUrl] = useState(page.avatarUrl);
  const [slug, setSlug] = useState(page.slug);
  const [theme, setTheme] = useState<Theme>(page.theme);
  const [blocks, setBlocks] = useState<Blocks>(page.blocks);
  const [published, setPublished] = useState(page.published);
  const [locale, setLocale] = useState(page.locale);
  const [seoTitle, setSeoTitle] = useState(page.seo?.title ?? '');
  const [seoDesc, setSeoDesc] = useState(page.seo?.description ?? '');
  const [ogImage, setOgImage] = useState(page.seo?.ogImage ?? '');
  const [customDomain, setCustomDomain] = useState(page.customDomain ?? '');
  const [notifyChatId, setNotifyChatId] = useState(page.notifyChatId?.toString() ?? '');
  const [items, setItems] = useState<DraftProduct[]>(initialProducts.map(toDraft));

  const [dirty, setDirty] = useState(false);
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState('');
  const [savedSlug, setSavedSlug] = useState(page.slug);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Har o'zgarish "saqlanmagan" holatini yoqadi
  function mark<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v);
      setDirty(true);
    };
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = blocks.findIndex((b) => b.id === active.id);
    const to = blocks.findIndex((b) => b.id === over.id);
    setBlocks(arrayMove(blocks, from, to));
    setDirty(true);
  }

  function save() {
    setError('');
    startSaving(async () => {
      try {
        const res = await fetch(`/api/pages/${page.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title, bio, avatarUrl, slug, theme, blocks, published, locale,
            customDomain: customDomain.trim() || null,
            seo:
              seoTitle || seoDesc || ogImage
                ? { title: seoTitle || undefined, description: seoDesc || undefined, ogImage: ogImage || undefined }
                : null,
            notifyChatId: notifyChatId ? Number(notifyChatId) : null,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? 'Saqlanmadi');
        setSavedSlug(data.slug);
        setSlug(data.slug);

        const pr = await fetch(`/api/pages/${page.id}/products`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ products: items.filter((p) => p.title.trim()) }),
        });
        const prData = await pr.json();
        if (!pr.ok) throw new Error(prData.error ?? 'Mahsulotlar saqlanmadi');
        setItems(prData.products.map(toDraft));

        setDirty(false);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Xatolik');
      }
    });
  }

  const input =
    'w-full rounded-lg border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2.5 text-[14px] text-[var(--ink)] outline-none transition placeholder:text-[var(--ink-3)] focus:border-[var(--brand)]';

  // Ko'rinish uchun qoralama mahsulotlarni Product shakliga keltiramiz
  const previewProducts: Product[] = items.map((p, i) => ({
    id: p.id ?? `draft-${i}`,
    pageId: page.id,
    title: p.title || 'Mahsulot',
    description: p.description,
    price: p.price,
    oldPrice: p.oldPrice,
    imageUrl: p.imageUrl,
    stock: p.stock,
    position: i,
    active: p.active,
    createdAt: new Date(),
  }));

  return (
    <div className="min-h-dvh bg-[var(--app-bg)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--app-bg)]/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link href="/dashboard" className="text-[var(--ink-2)] transition hover:text-[var(--ink)]" aria-label="Orqaga">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <span className="min-w-0 flex-1 truncate text-[14px] font-medium">
            {title || savedSlug}
          </span>

          {error && <span className="text-[12px] text-red-400">{error}</span>}

          <Link
            href={`/dashboard/p/${page.id}/analytics`}
            className="rounded-lg border border-[var(--line-2)] bg-[var(--surface)] px-3 py-2 text-[13px] font-medium text-[var(--ink-2)] shadow-sm transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
          >
            Statistika
          </Link>
          <Link
            href={`/${savedSlug}`}
            target="_blank"
            className="rounded-lg border border-[var(--line-2)] bg-[var(--surface)] px-3 py-2 text-[13px] font-medium text-[var(--ink-2)] shadow-sm transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
          >
            Ko‘rish
          </Link>
          <button
            type="button"
            onClick={save}
            disabled={saving || !dirty}
            className="rounded-lg bg-[var(--brand)] px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition active:scale-95 disabled:bg-[var(--surface-2)] disabled:text-[var(--ink-3)] disabled:shadow-none"
          >
            {saving ? 'Saqlanmoqda…' : dirty ? 'Saqlash' : 'Saqlandi'}
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 lg:flex-row">
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 shadow-sm">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex-1 rounded-lg py-2 text-[13px] font-medium transition ${
                  tab === t.id ? 'bg-[var(--brand)] text-white shadow-sm' : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'blocks' && (
            <div className="flex flex-col gap-2 pb-40">
              <DndContext
                // Barqaror id — busiz dnd-kit har renderda yangi aria-describedby
                // yasaydi va SSR bilan klient mos kelmay qoladi
                id="tl-blocks"
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                onDragEnd={onDragEnd}
              >
                <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                  {blocks.map((b) => (
                    <BlockCard
                      key={b.id}
                      block={b}
                      onChange={(next: Block) => {
                        setBlocks(blocks.map((x) => (x.id === next.id ? next : x)));
                        setDirty(true);
                      }}
                      onRemove={() => {
                        setBlocks(blocks.filter((x) => x.id !== b.id));
                        setDirty(true);
                      }}
                    />
                  ))}
                </SortableContext>
              </DndContext>

              <AddBlock
                onAdd={(b) => {
                  setBlocks([...blocks, b]);
                  setDirty(true);
                }}
              />
            </div>
          )}

          {tab === 'products' && (
            <ProductsEditor items={items} onChange={mark(setItems)} />
          )}

          {tab === 'design' && <ThemePicker value={theme} onChange={mark(setTheme)} />}

          {tab === 'settings' && (
            <div className="flex flex-col gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] text-[var(--ink-2)]">Sahifa nomi</span>
                <input className={input} value={title} onChange={(e) => mark(setTitle)(e.target.value)} />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] text-[var(--ink-2)]">Tavsif</span>
                <textarea rows={2} className={`${input} resize-none`} value={bio}
                  onChange={(e) => mark(setBio)(e.target.value)} />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-[13px] text-[var(--ink-2)]">Profil rasmi</span>
                <ImageUpload
                  value={avatarUrl}
                  onChange={(url) => mark(setAvatarUrl)(url)}
                  label="Rasm"
                  aspect="avatar"
                />
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] text-[var(--ink-2)]">Sahifa manzili</span>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] text-[var(--ink-3)]">taplink.uz/</span>
                  <input className={input} value={slug} onChange={(e) => mark(setSlug)(e.target.value)} />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] text-[var(--ink-2)]">Telegram chat ID (xabarnoma uchun)</span>
                <input className={input} inputMode="numeric" placeholder="123456789"
                  value={notifyChatId}
                  onChange={(e) => mark(setNotifyChatId)(e.target.value.replace(/\D/g, ''))} />
                <span className="text-[11px] text-[var(--ink-3)]">
                  Botga /start yozing — ID ni o‘zi yuboradi. Ariza va buyurtmalar shu yerga tushadi.
                </span>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] text-[var(--ink-2)]">Mijozlar ko‘radigan til</span>
                <select
                  value={locale}
                  onChange={(e) => mark(setLocale)(e.target.value as Locale)}
                  className={input}
                >
                  {LOCALES.map((l) => (
                    <option key={l} value={l}>
                      {LOCALE_NAMES[l]}
                    </option>
                  ))}
                </select>
              </label>

              {/* Qidiruv va ulashish */}
              <div className="border-t border-[var(--line)] pt-4">
                <p className="text-[13px] font-medium text-[var(--ink-2)]">
                  Qidiruv va ulashish
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--ink-3)]">
                  Havola Telegram yoki Instagram’da ulashilganda shu ma’lumot ko‘rinadi.
                  Bo‘sh qoldirsangiz sahifa nomi va tavsifi ishlatiladi.
                </p>

                <div className="mt-3 flex flex-col gap-2">
                  <input className={input} maxLength={70} placeholder="Sarlavha (70 belgigacha)"
                    value={seoTitle} onChange={(e) => mark(setSeoTitle)(e.target.value)} />
                  <textarea rows={2} className={`${input} resize-none`} maxLength={200}
                    placeholder="Qisqa tavsif (200 belgigacha)"
                    value={seoDesc} onChange={(e) => mark(setSeoDesc)(e.target.value)} />
                  <div>
                    <p className="mb-1.5 text-[12px] text-[var(--ink-3)]">Ulashish rasmi</p>
                    <ImageUpload value={ogImage || null} onChange={(url) => mark(setOgImage)(url ?? '')} aspect="wide" />
                  </div>
                </div>
              </div>

              {/* O'z domeni */}
              <label className="flex flex-col gap-1.5 border-t border-[var(--line)] pt-4">
                <span className="text-[13px] text-[var(--ink-2)]">O‘z domeningiz</span>
                <input className={input} placeholder="masalan: shirinuy.uz"
                  value={customDomain} onChange={(e) => mark(setCustomDomain)(e.target.value)} />
                <span className="text-[11px] leading-relaxed text-[var(--ink-3)]">
                  Domenni ulash uchun uni sotib olib, DNS sozlamalarida saytimizga
                  yo‘naltirish kerak. Faqat shu maydonni to‘ldirish yetarli emas.
                </span>
              </label>

              <label className="flex items-center justify-between border-t border-[var(--line)] pt-4">
                <span className="text-[13px] text-[var(--ink-2)]">Sahifa ochiq</span>
                <input type="checkbox" checked={published}
                  onChange={(e) => mark(setPublished)(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand)]" />
              </label>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <Preview
            pageId={page.id}
            title={title}
            bio={bio}
            avatarUrl={avatarUrl}
            theme={theme}
            blocks={blocks.filter((b) => !b.hidden)}
            products={previewProducts}
            locale={locale}
          />
        </div>
      </main>
    </div>
  );
}
