import { SITE } from '@/lib/site';

/**
 * Schema.org strukturali ma'lumot.
 *
 * Bu Google ga sayt nima ekanini "aytib beradi" — natijada qidiruvda
 * kengaytirilgan ko'rinish (logotip, savol-javob) chiqishi mumkin.
 *
 * MUHIM: bu yerga soxta baho yoki soxta sharh yozilmaydi. Google ularni
 * qo'lda tekshiradi va topsa saytni butunlay tushirib yuboradi.
 */
function Ld({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Ma'lumot bizniki — foydalanuvchi kiritmagan, shuning uchun xavfsiz
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

/** Tashkilot — logotipni qidiruv natijasida ko'rsatish uchun */
export function OrganizationLd() {
  return (
    <Ld
      data={{
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${SITE.url}/#organization`,
        name: SITE.name,
        url: SITE.url,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE.url}/logo-512.png`,
          width: 512,
          height: 512,
        },
        description: SITE.description,
        founder: { '@type': 'Person', name: SITE.author },
        areaServed: { '@type': 'Country', name: 'Uzbekistan' },
        sameAs: [SITE.telegram],
      }}
    />
  );
}

/** Sayt — brend nomini qidiruv tizimiga bog'laydi */
export function WebSiteLd() {
  return (
    <Ld
      data={{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${SITE.url}/#website`,
        name: SITE.name,
        alternateName: ['Taplink UZ', 'Taplink O‘zbekiston'],
        url: SITE.url,
        description: SITE.description,
        inLanguage: ['uz-UZ', 'ru-RU'],
        publisher: { '@id': `${SITE.url}/#organization` },
      }}
    />
  );
}

/**
 * Dastur sifatida — narxi 0. Google "bepul" belgisini ko'rsatishi mumkin.
 * `offers` bo'lmasa SoftwareApplication tasdiqdan o'tmaydi.
 */
export function SoftwareApplicationLd() {
  return (
    <Ld
      data={{
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: SITE.name,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: SITE.url,
        description: SITE.description,
        inLanguage: 'uz-UZ',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'UZS',
          availability: 'https://schema.org/InStock',
        },
        featureList: [
          'Instagram bio uchun sahifa',
          'Mahsulot katalogi va buyurtma',
          'Telegramga xabarnoma',
          'Tashriflar statistikasi',
          'Ariza qabul qilish formasi',
        ],
      }}
    />
  );
}

/** Savol-javob — Google natijada ochiladigan ro'yxat qilib ko'rsatishi mumkin */
export function FaqLd({ items }: { items: { q: string; a: string }[] }) {
  return (
    <Ld
      data={{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((i) => ({
          '@type': 'Question',
          name: i.q,
          acceptedAnswer: { '@type': 'Answer', text: i.a },
        })),
      }}
    />
  );
}

/**
 * Ommaviy bio-sahifa uchun — bu sayt emas, bitta shaxs/biznes profili.
 * Shuning uchun ProfilePage, WebSite emas.
 */
export function ProfileLd({
  name,
  description,
  url,
  image,
}: {
  name: string;
  description?: string;
  url: string;
  image?: string | null;
}) {
  return (
    <Ld
      data={{
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        url,
        name,
        ...(description ? { description } : {}),
        ...(image ? { image } : {}),
        isPartOf: { '@id': `${SITE.url}/#website` },
      }}
    />
  );
}
