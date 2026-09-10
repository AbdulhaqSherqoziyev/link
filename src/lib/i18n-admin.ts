/**
 * Boshqaruv paneli matnlari — o'zbekcha, ruscha, inglizcha.
 *
 * `lib/i18n.ts` dan alohida: u ommaviy bio-sahifalar uchun va tilni sahifa
 * egasi mijozlari uchun tanlaydi. Bu yerdagisi esa egasining o'zi ko'radigan
 * interfeys tili — ikkisi bir-biriga bog'liq emas (sahifa ruscha bo'lib,
 * panel o'zbekcha bo'lishi mumkin).
 */

export const ADMIN_LOCALES = ['uz', 'ru', 'en'] as const;
export type AdminLocale = (typeof ADMIN_LOCALES)[number];

export const ADMIN_LOCALE_NAMES: Record<AdminLocale, string> = {
  uz: 'O‘zbekcha',
  ru: 'Русский',
  en: 'English',
};

/** Tugmadagi qisqa belgi */
export const ADMIN_LOCALE_SHORT: Record<AdminLocale, string> = {
  uz: 'UZ',
  ru: 'RU',
  en: 'EN',
};

const uz = {
  // — umumiy —
  back: 'Orqaga',
  search: 'Qidirish',
  clear: 'Tozalash',
  all: 'Hammasi',
  excel: 'Excel',
  excelHint: 'Excel uchun yuklab olish',
  language: 'Til',
  logout: 'Chiqish',
  loading: 'Yuklanmoqda…',

  // — panel —
  dashboard: 'Boshqaruv',
  yourPages: 'Sahifalaringiz',
  newPage: 'Yangi sahifa',
  open: 'Ko‘rish',
  stats: 'Statistika',
  edit: 'Tahrirlash',
  copyLink: 'Nusxalash',
  copied: 'Nusxalandi',
  published: 'ochiq',
  draft: 'qoralama',
  aiMaintenance: 'AI sahifa yasovchi vaqtincha profilaktikada',
  views: 'Ko‘rishlar',
  viewShort: 'ko‘rish',
  leadShort: 'ariza',
  orderShort: 'buyurtma',
  somShort: 'so‘m',
  noPages: 'Hali sahifangiz yo‘q',
  noPagesHint: '«Yangi sahifa» tugmasini bosing — bir necha daqiqada bio uchun havolangiz tayyor bo‘ladi.',

  // — CRM —
  crmTitle: 'Buyurtmalar va arizalar',
  tabOrders: 'Buyurtmalar',
  tabLeads: 'Arizalar',
  tabClients: 'Mijozlar',
  searchPlaceholder: 'Ism, telefon yoki buyurtma raqami',
  allPages: 'Barcha sahifa',
  active: 'ta faol',
  revenue: 'Tushum',
  revenueHint: 'bekor qilinganlarsiz',
  clients: 'Mijozlar',

  noOrders: 'Hali buyurtma yo‘q',
  noOrdersHint: 'Sahifangizga mahsulot qo‘shsangiz, buyurtmalar shu yerda ko‘rinadi.',
  noLeads: 'Hali ariza yo‘q',
  noLeadsHint: 'Sahifangizga «Ariza formasi» blokini qo‘shing.',
  noClients: 'Hali mijoz yo‘q',
  noClientsHint: 'Buyurtma yoki ariza kelganda mijozlar shu yerda to‘planadi.',
  noMatch: 'Mos yozuv topilmadi',
  noMatchHint: 'Qidiruv yoki filtrni o‘zgartirib ko‘ring.',

  notePlaceholder: 'Ichki izoh — masalan «ertaga 15:00 da qo‘ng‘iroq»',
  noteSaving: 'saqlanyapti',
  noteUnsaved: 'saqlanmagan',
  noteError: 'xato',
  saveFailed: 'Saqlanmadi — qayta urinib ko‘ring',

  nameless: 'Ismsiz',
  history: 'Tarix',
  customerHistory: 'Shu mijozning tarixi',
  ordersWord: 'buyurtma',
  leadsWord: 'ariza',
  call: 'Qo‘ng‘iroq',
  truncated: 'Oxirgi {n} ta yozuv ko‘rsatilyapti. Eskiroqlari uchun Excel’ga yuklab oling.',

  // — holatlar —
  st_new: 'Yangi',
  st_paid: 'To‘langan',
  st_shipped: 'Yo‘lda',
  st_done: 'Yakunlandi',
  st_cancelled: 'Bekor',
  st_contacted: 'Bog‘lanildi',

  // — to'lov —
  pay_cash: 'Naqd',
  pay_payme: 'Payme',
  pay_click: 'Click',

  // — qo'llab-quvvatlash —
  supportTitle: 'Loyiha bepul va shunday qoladi',
  supportText: 'bitta odam tomonidan yasalyapti. Foydali bo‘lgan bo‘lsa, bir piyola qahva ulashing.',
  supportBtn: 'Qahva ulashish',
  supportShort: 'Qahva',
};

type Dict = typeof uz;

const ru: Dict = {
  back: 'Назад',
  search: 'Найти',
  clear: 'Сбросить',
  all: 'Все',
  excel: 'Excel',
  excelHint: 'Скачать для Excel',
  language: 'Язык',
  logout: 'Выйти',
  loading: 'Загрузка…',

  dashboard: 'Панель',
  yourPages: 'Ваши страницы',
  newPage: 'Новая страница',
  open: 'Открыть',
  stats: 'Статистика',
  edit: 'Редактировать',
  copyLink: 'Копировать',
  copied: 'Скопировано',
  published: 'опубликована',
  draft: 'черновик',
  aiMaintenance: 'AI-генератор страниц временно на профилактике',
  views: 'Просмотры',
  viewShort: 'просм.',
  leadShort: 'заявок',
  orderShort: 'заказов',
  somShort: 'сум',
  noPages: 'Страниц пока нет',
  noPagesHint: 'Нажмите «Новая страница» — ссылка для био будет готова за пару минут.',

  crmTitle: 'Заказы и заявки',
  tabOrders: 'Заказы',
  tabLeads: 'Заявки',
  tabClients: 'Клиенты',
  searchPlaceholder: 'Имя, телефон или номер заказа',
  allPages: 'Все страницы',
  active: 'в работе',
  revenue: 'Выручка',
  revenueHint: 'без отменённых',
  clients: 'Клиенты',

  noOrders: 'Заказов пока нет',
  noOrdersHint: 'Добавьте товары на страницу — заказы появятся здесь.',
  noLeads: 'Заявок пока нет',
  noLeadsHint: 'Добавьте на страницу блок «Форма заявки».',
  noClients: 'Клиентов пока нет',
  noClientsHint: 'Клиенты появятся здесь после первых заказов и заявок.',
  noMatch: 'Ничего не найдено',
  noMatchHint: 'Измените поиск или фильтр.',

  notePlaceholder: 'Внутренняя заметка — например «позвонить завтра в 15:00»',
  noteSaving: 'сохраняется',
  noteUnsaved: 'не сохранено',
  noteError: 'ошибка',
  saveFailed: 'Не сохранилось — попробуйте ещё раз',

  nameless: 'Без имени',
  history: 'История',
  customerHistory: 'История этого клиента',
  ordersWord: 'заказов',
  leadsWord: 'заявок',
  call: 'Позвонить',
  truncated: 'Показаны последние {n} записей. Более старые — выгрузите в Excel.',

  st_new: 'Новый',
  st_paid: 'Оплачен',
  st_shipped: 'В пути',
  st_done: 'Завершён',
  st_cancelled: 'Отменён',
  st_contacted: 'Связались',

  pay_cash: 'Наличные',
  pay_payme: 'Payme',
  pay_click: 'Click',

  supportTitle: 'Проект бесплатный и таким останется',
  supportText: 'делает один человек. Если сервис полезен — угостите чашкой кофе.',
  supportBtn: 'Купить кофе',
  supportShort: 'Кофе',
};

const en: Dict = {
  back: 'Back',
  search: 'Search',
  clear: 'Clear',
  all: 'All',
  excel: 'Excel',
  excelHint: 'Download for Excel',
  language: 'Language',
  logout: 'Log out',
  loading: 'Loading…',

  dashboard: 'Dashboard',
  yourPages: 'Your pages',
  newPage: 'New page',
  open: 'Open',
  stats: 'Analytics',
  edit: 'Edit',
  copyLink: 'Copy',
  copied: 'Copied',
  published: 'live',
  draft: 'draft',
  aiMaintenance: 'The AI page builder is temporarily under maintenance',
  views: 'Views',
  viewShort: 'views',
  leadShort: 'leads',
  orderShort: 'orders',
  somShort: 'UZS',
  noPages: 'No pages yet',
  noPagesHint: 'Press “New page” — your bio link will be ready in a couple of minutes.',

  crmTitle: 'Orders and leads',
  tabOrders: 'Orders',
  tabLeads: 'Leads',
  tabClients: 'Customers',
  searchPlaceholder: 'Name, phone or order number',
  allPages: 'All pages',
  active: 'open',
  revenue: 'Revenue',
  revenueHint: 'excluding cancelled',
  clients: 'Customers',

  noOrders: 'No orders yet',
  noOrdersHint: 'Add products to your page and orders will show up here.',
  noLeads: 'No leads yet',
  noLeadsHint: 'Add the “Lead form” block to your page.',
  noClients: 'No customers yet',
  noClientsHint: 'Customers appear here once orders and leads come in.',
  noMatch: 'Nothing found',
  noMatchHint: 'Try a different search or filter.',

  notePlaceholder: 'Internal note — e.g. “call tomorrow at 15:00”',
  noteSaving: 'saving',
  noteUnsaved: 'unsaved',
  noteError: 'error',
  saveFailed: 'Not saved — please try again',

  nameless: 'No name',
  history: 'History',
  customerHistory: 'This customer’s history',
  ordersWord: 'orders',
  leadsWord: 'leads',
  call: 'Call',
  truncated: 'Showing the latest {n} records. Export to Excel for older ones.',

  st_new: 'New',
  st_paid: 'Paid',
  st_shipped: 'Shipping',
  st_done: 'Done',
  st_cancelled: 'Cancelled',
  st_contacted: 'Contacted',

  pay_cash: 'Cash',
  pay_payme: 'Payme',
  pay_click: 'Click',

  supportTitle: 'This project is free and will stay free',
  supportText: 'is built by one person. If it helps you, buy me a coffee.',
  supportBtn: 'Buy a coffee',
  supportShort: 'Coffee',
};

const DICTS: Record<AdminLocale, Dict> = { uz, ru, en };

export type AdminDict = Dict;

export function adminDict(locale: string | undefined | null): Dict {
  return DICTS[(locale ?? 'uz') as AdminLocale] ?? DICTS.uz;
}

export function isAdminLocale(v: string | undefined | null): v is AdminLocale {
  return !!v && (ADMIN_LOCALES as readonly string[]).includes(v);
}

/** «Oxirgi {n} ta…» kabi o'rin almashtirish */
export function fill(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}
