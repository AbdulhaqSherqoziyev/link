import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

/**
 * Qidiruv robotlari uchun qoidalar.
 *
 * Boshqaruv paneli va API yo'llari indekslanmasin: ular foydalanuvchiga
 * ochiq emas, Google esa ularni "bo'sh sahifa" deb hisoblab, butun saytning
 * bahosini tushiradi.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/dashboard/', '/api/', '/auth/', '/login'],
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
