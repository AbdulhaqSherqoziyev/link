import type { Metadata, Viewport } from 'next';
import { Inter, Manrope, Playfair_Display, JetBrains_Mono } from 'next/font/google';
import { SITE, KEYWORDS } from '@/lib/site';
import { OrganizationLd, WebSiteLd } from '@/components/JsonLd';
import './globals.css';

// Faqat Inter oldindan yuklanadi. Qolganlari tema tanlansagina tortiladi —
// shu tufayli sahifa yengil qoladi.
const inter = Inter({ variable: '--font-inter', subsets: ['latin', 'cyrillic'], display: 'swap' });
const manrope = Manrope({ variable: '--font-manrope', subsets: ['latin', 'cyrillic'], display: 'swap', preload: false });
const playfair = Playfair_Display({ variable: '--font-playfair', subsets: ['latin'], display: 'swap', preload: false });
const mono = JetBrains_Mono({ variable: '--font-mono-tl', subsets: ['latin'], display: 'swap', preload: false });

/**
 * Saytning SEO poydevori.
 *
 * `metadataBase` bo'lmasa OpenGraph rasmlari nisbiy manzil bilan chiqadi va
 * Telegram/Facebook ularni topa olmaydi — shuning uchun u birinchi turadi.
 *
 * Sarlavha `template` orqali beriladi: ichki sahifalar faqat o'z nomini
 * yozadi, brend nomi avtomatik qo'shiladi.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline} | O‘zbekistonda link-in-bio`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [...KEYWORDS],
  applicationName: SITE.name,
  authors: [{ name: SITE.author }],
  creator: SITE.author,
  publisher: SITE.name,
  category: 'technology',
  alternates: {
    canonical: '/',
    languages: {
      'uz-UZ': '/',
      'ru-RU': '/',
      'x-default': '/',
    },
  },
  openGraph: {
    type: 'website',
    locale: SITE.locale,
    alternateLocale: ['ru_RU', 'en_US'],
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      // Google natijada to'liq rasm va uzun tavsif ko'rsatsin
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  // Google Search Console kodi. `.env` ga yozilsa avtomatik qo'shiladi.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    yandex: process.env.YANDEX_SITE_VERIFICATION,
  },
  appleWebApp: {
    capable: true,
    title: SITE.name,
    statusBarStyle: 'default',
  },
  // Telefon raqamlarini brauzer o'zi havola qilib yubormasin — dizayn buziladi
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#4f6ef7',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="uz"
      className={`${inter.variable} ${manrope.variable} ${playfair.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="tl-app min-h-full">
        {children}
        <OrganizationLd />
        <WebSiteLd />
      </body>
    </html>
  );
}
