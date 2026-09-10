import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

/**
 * PWA manifesti — telefonda "bosh ekranga qo'shish" uchun.
 *
 * SEO uchun ham foydali: Google mobil qulaylikni hisobga oladi va
 * manifest bo'lgan saytni "ilovaga o'xshash" deb belgilaydi.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} — ${SITE.tagline}`,
    short_name: SITE.name,
    description: SITE.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#eff2f8',
    theme_color: '#4f6ef7',
    lang: 'uz',
    categories: ['business', 'productivity'],
    icons: [
      { src: '/logo-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/logo.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    ],
  };
}
