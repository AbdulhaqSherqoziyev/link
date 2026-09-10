import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPageBySlug } from '@/lib/data';
import { themeToCssVars } from '@/lib/theme';
import { RenderBlock, hasProducts } from '@/components/blocks';
import { CartProvider } from '@/components/store/cart';
import { CartBar } from '@/components/store/CartBar';
import { Analytics } from '@/components/Analytics';
import { TelegramApp } from '@/components/TelegramApp';
import { getDict, htmlLang } from '@/lib/i18n';
import { paymentsEnabled } from '@/lib/features';
import { SITE } from '@/lib/site';
import { ProfileLd } from '@/components/JsonLd';

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPageBySlug(slug);
  if (!data) return { title: 'Sahifa topilmadi' };

  const { page } = data;
  const title = page.seo?.title || page.title || slug;
  const description = page.seo?.description || page.bio || undefined;
  const image = page.seo?.ogImage ?? page.avatarUrl ?? undefined;

  return {
    title,
    description,
    // Kanonik manzil: www va www'siz variant bitta sahifa deb hisoblansin,
    // aks holda Google ularni ikki nusxa deb bilib, ikkalasini ham pastga tushiradi.
    alternates: { canonical: `/${slug}` },
    robots: page.seo?.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
    openGraph: {
      title,
      description,
      url: `${SITE.url}/${slug}`,
      siteName: SITE.name,
      images: image ? [image] : undefined,
      type: 'profile',
    },
    twitter: { card: 'summary_large_image', title, description, images: image ? [image] : undefined },
  };
}

export default async function PublicPage({ params }: Props) {
  const { slug } = await params;
  const data = await getPageBySlug(slug);
  if (!data) notFound();

  const { page, products } = data;
  const theme = page.theme;
  const dict = getDict(page.locale);
  const withCart = hasProducts(page.blocks);

  const content = (
    <div
      style={{ ...themeToCssVars(theme), background: theme.bg }}
      className={`min-h-dvh w-full ${theme.animate ? 'tl-animate' : ''}`}
    >
      {theme.bgStyle === 'image' && theme.bgImage && (
        <div
          className="fixed inset-0 -z-10 bg-cover bg-center"
          style={{ backgroundImage: `url(${theme.bgImage})` }}
        >
          <div className="absolute inset-0 bg-black/45" />
        </div>
      )}

      <main
        // Ildiz layout har sahifaning tilini bilmaydi — shuning uchun shu yerda.
        // Ichki elementdagi lang to'liq haqiqiy va skrin-riderlar uni hisobga oladi.
        lang={htmlLang(page.locale)}
        className={`mx-auto flex w-full max-w-[520px] flex-col items-center px-4 pt-10 ${
          withCart ? 'pb-28' : 'pb-14'
        }`}
        style={{ fontFamily: 'var(--font)' }}
      >
        <header className="tl-block mb-6 flex flex-col items-center text-center">
          {page.avatarUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- foydalanuvchi avatari
            <img
              src={page.avatarUrl}
              alt={page.title}
              width={96}
              height={96}
              className="mb-3 h-24 w-24 rounded-full object-cover ring-2 ring-white/20"
            />
          )}
          {page.title && <h1 className="text-xl font-bold text-[var(--text)]">{page.title}</h1>}
          {page.bio && (
            <p className="mt-1.5 max-w-[85%] whitespace-pre-line text-[14px] leading-relaxed text-[var(--muted)]">
              {page.bio}
            </p>
          )}
        </header>

        <div className="flex w-full flex-col gap-3">
          {page.blocks.map((block) => (
            <RenderBlock key={block.id} block={block} ctx={{ pageId: page.id, products, theme, dict }} />
          ))}
        </div>

        <footer className="tl-block mt-10 text-center">
          <Link href="/" className="text-[12px] text-[var(--muted)] opacity-60 transition hover:opacity-100">
            {dict.madeWith}
          </Link>
        </footer>
      </main>

      <Analytics pageId={page.id} />
      <TelegramApp headerColor={theme.bgStyle === 'solid' ? theme.bg : undefined} />
      {!page.seo?.noindex && (
        <ProfileLd
          name={page.title || page.slug}
          description={page.bio || undefined}
          url={`${SITE.url}/${page.slug}`}
          image={page.avatarUrl}
        />
      )}
    </div>
  );

  if (!withCart) return content;

  return (
    <CartProvider pageId={page.id}>
      {content}
      <CartBar pageId={page.id} dict={dict} paymentsOn={paymentsEnabled()} />
    </CartProvider>
  );
}
