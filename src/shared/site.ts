// src/shared/site.ts
// Назва, контакти й навігація сайту. Контакти — зі старого сайту projectcamp.fun.
export const SITE = {
  name: 'Проєкт Табір',
  tagline: 'Табір для всіх дітей',
  phone: '+380731102440',
  phoneLabel: '+380 73 110 24 40',
  telegram: 'https://t.me/project0_0campp',
  instagram: 'https://www.instagram.com/project0_0camp/',
  tiktok: 'https://www.tiktok.com/@project0_0camp',
  hours: 'щодня 9:00–20:00',
};

/** Показується всюди, де є дати, доки в розкладі лишаються тестові заїзди */
export const DEMO_NOTICE = 'Розклад тестовий: справжній поки лише заїзд 4–10 січня 2027 зі старого сайту. Решта дат — для перевірки сценарію.';

// Лічильники зняті з публічних профілів 31 грудня 2026, округлені вниз
export const SOCIALS = [
  { icon: 'tiktok', name: 'TikTok', href: SITE.tiktok, followers: '233 тис. стежать' },
  { icon: 'instagram', name: 'Instagram', href: SITE.instagram, followers: '50 тис. стежать' },
  { icon: 'telegram', name: 'Telegram', href: SITE.telegram, followers: 'пишіть менеджеру' },
] as const;

export const NAV = [
  { href: '/#obraty', label: 'Обрати табір' },
  { href: '/lokatsii', label: 'Локації' },
  { href: '/prohrama', label: 'Програма' },
  { href: '/oplata-i-transfer', label: 'Оплата і трансфер' },
  { href: '/pytannia', label: 'Питання' },
  { href: '/pro-nas', label: 'Про нас' },
];

/** У рядок широкої шапки не вміщаються: стоять у підвалі та другим рядом меню на телефоні */
export const MORE_NAV = [
  { href: '/komanda', label: 'Команда' },
  { href: '/dostupnist', label: 'Доступність' },
  { href: '/yak-zabroniuvaty', label: 'Як забронювати' },
];

export const FOOTER_NAV = [...NAV, ...MORE_NAV];
