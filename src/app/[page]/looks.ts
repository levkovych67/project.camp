// src/app/[page]/looks.ts
// Вигляд кожної текстової сторінки: перший екран, подача розділів і кінцівка. Самі тексти — shared/content/pages.ts;
// розділ, якого тут немає, показується звичайним списком чи абзацом. Задум — .design/vnutrishni.md.
import { FEED_PHOTOS, HERO_PHOTO, PAGE_PHOTOS, VALUE_PHOTOS } from '@/shared/brand/photos';
import type { Photo } from '@/shared/brand/photos';
import { CAMP_PHOTOS, PLACE_PHOTOS, placeCover } from '@/shared/brand/places';
import type { PhoneRows } from './PhotoRows';
import type { InkIconName } from '@/widgets/Brand/InkIcon';

export type SectionLook =
  | 'statement' // абзаци великим кеглем
  | 'half' // пів ширини: сусідній розділ стає поруч
  | 'major' // дві третини ряду
  | 'minor' // третина ряду поруч із major
  | 'grid' // пари в три колонки на всю ширину
  | 'values' // чотири фото з мальованими назвами цінностей
  | 'numbers' // числа фломастером
  | 'dates' // «Осінь 2022. Подія» — дата окремо
  | 'day' // плитки від ранку до ночі
  | 'activities' // пари поруч із фото
  | 'payments' // кроки з мальованими іконками
  | 'route' // міста на чорнильній дорозі
  | 'hearts' // кроки із серцем, що зафарбовується
  | 'roster'; // імена фломастером

/** Вигляд розділу на телефоні: там усе стоїть одне під одним, тож розділи різняться будовою */
export type PhoneLook = {
  /** Розкладка фото розділу */
  rows?: PhoneRows;
  /** Знак списку: галочка — входить, плюс — доплачується, квадрат — зібрати, lead — слова до двокрапки великі */
  marks?: 'check' | 'plus' | 'box' | 'lead';
  /** Кольорове поле під розділом */
  field?: 'yellow' | 'orange';
};

export type PageLook = {
  /** split — текст поруч із фото; banner — назва на краю широкого фото; price — поле з цінами; tiles — кроки сіткою; questions — фото стоїть поруч із питаннями */
  opening: 'split' | 'banner' | 'price' | 'tiles' | 'questions';
  /** Рядки мальованого заголовка; без них заголовок шрифтовий */
  drawn?: string[];
  photo: Photo;
  /** Друге фото під першим, на висоту списку питань */
  second?: Photo;
  /** Малюнок на фото першого екрана */
  art?: 'boar' | 'questions' | 'vilnist' | 'hearts';
  sections: Record<string, SectionLook>;
  /** Справжні фото під розділом із таким заголовком */
  photos?: Record<string, Photo[]>;
  /** Телефон: за заголовком розділу, а для ряду перед кінцівкою — last */
  phone?: Record<string, PhoneLook>;
  /** Ряд фото перед кінцівкою */
  last?: Photo[];
  end: { field: 'yellow' | 'orange' | 'violet' | 'blue'; art: 'boar' | 'svidomist' | 'dukhovnist' | 'hearts' | 'proaktyvnist'; contact?: boolean };
};

const feed = (part: string): Photo => {
  const photo = FEED_PHOTOS.find((p) => p.src.src.includes(part));
  if (!photo) throw new Error(`Немає фото «${part}» у стрічці`);
  return photo;
};

/** Фото бази за номером із назви файлу, від одиниці */
const place = (slug: string, number: number): Photo => PLACE_PHOTOS[slug][number - 1];
const cover = (slug: string): Photo => placeCover(slug) ?? place(slug, 1);

export const LOOKS: Record<string, PageLook> = {
  'pro-nas': {
    opening: 'split',
    photo: PAGE_PHOTOS['pro-nas'],
    art: 'vilnist',
    sections: {
      'Чому ми це робимо': 'statement',
      'Чотири цінності': 'values',
      'Чому Проєкт Табір': 'grid',
      'Як ми до цього дотаборилися': 'dates',
      'У цифрах': 'numbers',
    },
    // Зима, власна база й намети — те, про що йдеться в історії
    photos: { 'Як ми до цього дотаборилися': [CAMP_PHOTOS.snow, place('kychera', 1), cover('polonyna')] },
    end: { field: 'yellow', art: 'boar' },
  },
  prohrama: {
    opening: 'banner',
    drawn: ['Програма'],
    photo: PAGE_PHOTOS.prohrama,
    sections: {
      'Молодші, 9–12 років': 'half',
      'Підлітки, 13–18 років': 'half',
      'Чим займаємося': 'activities',
      'Як минає день': 'day',
    },
    photos: {
      'Чим займаємося': [place('cheremosh', 2), place('kychera', 2), place('cheremosh', 3)],
      'Так, вони їдять': [place('halytske-podviria', 5), place('prypochivok', 5)],
    },
    phone: {
      'Молодші, 9–12 років': { field: 'yellow' },
      'Підлітки, 13–18 років': { field: 'orange' },
      'Чим займаємося': { rows: 'rail' },
      'Так, вони їдять': { rows: 'pair' },
    },
    end: { field: 'blue', art: 'dukhovnist' },
  },
  'oplata-i-transfer': {
    opening: 'price',
    drawn: ['Оплата', 'і трансфер'],
    photo: feed('feed-wave'),
    sections: {
      'Що входить у ціну': 'major',
      'Оплачується окремо': 'minor',
      'Коли платити': 'payments',
      Трансфер: 'route',
    },
    photos: { 'Оплачується окремо': [place('smerekova-khata', 3), place('bilyi-kin', 2), place('cheremosh', 1)] },
    phone: {
      'Що входить у ціну': { marks: 'check' },
      'Оплачується окремо': { marks: 'plus', rows: 'tallLeft' },
      'Що взяти із собою': { marks: 'box' },
    },
    end: { field: 'orange', art: 'proaktyvnist' },
  },
  'yak-zabroniuvaty': {
    opening: 'tiles',
    drawn: ['Як забронювати'],
    photo: HERO_PHOTO,
    sections: {},
    end: { field: 'violet', art: 'dukhovnist' },
  },
  pytannia: {
    opening: 'questions',
    drawn: ['Часті', 'питання'],
    photo: VALUE_PHOTOS.svidomist,
    second: place('halytske-podviria', 4),
    art: 'questions',
    sections: {},
    phone: { last: { rows: 'tallRight' } },
    last: [place('cheremosh', 4), place('halytske-podviria', 3), place('prypochivok', 4)],
    end: { field: 'orange', art: 'hearts' },
  },
  dostupnist: {
    opening: 'split',
    photo: feed('feed-ridge'),
    art: 'hearts',
    sections: {
      'Дитина їде разом з усіма': 'half',
      'Хто може стати в чергу': 'half',
      'Як це відбувається': 'hearts',
    },
    photos: { 'Як це відбувається': [cover('halytske-podviria'), place('kolyba', 1), place('smerekova-khata', 1)] },
    phone: {
      'Дитина їде разом з усіма': { marks: 'lead', field: 'yellow' },
      'Як це відбувається': { rows: 'rail' },
      'Бізнесам і партнерам': { marks: 'check' },
    },
    end: { field: 'blue', art: 'boar', contact: true },
  },
  komanda: {
    opening: 'split',
    drawn: ['Хто робить', 'Проєкт Табір'],
    photo: VALUE_PHOTOS.dukhovnist,
    art: 'boar',
    sections: { 'Кілька людей із команди': 'roster' },
    last: [CAMP_PHOTOS.dog, place('prypochivok', 3), place('kychera', 3)],
    end: { field: 'yellow', art: 'svidomist' },
  },
};

/** Плитки з фото у сітці кроків бронювання: квадрат і подвійна 2:1 */
export const STEP_PHOTOS: (Photo & { wide?: boolean })[] = [
  { ...HERO_PHOTO, wide: true },
  cover('kolyba'),
  { ...place('prypochivok', 1), wide: true },
  place('kryvopilska-khyzha', 1),
];

/** Дорога на полонину — до розділу «Трансфер» */
export const ROAD_PHOTO = CAMP_PHOTOS.road;

/** Іконки до трьох платежів: заявка, місце на заїзді, приїзд */
export const PAYMENT_ICONS: InkIconName[] = ['letter', 'calendar', 'hut'];

/** Два фото вечірнього табору до розділу «Чим займаємося» */
export const ACTIVITY_PHOTOS: [Photo, Photo] = [feed('feed-star'), VALUE_PHOTOS.proaktyvnist];

/** Партнер знаходиться на четвертому кроці: з нього серце зафарбоване */
export const PARTNER_FOUND_AT = 3;

/** Поле плитки за часом доби: ранок, день, вечір, ніч */
export const dayField = (time: string): 'yellow' | 'blue' | 'orange' | 'violet' => {
  const hour = Number.parseInt(time, 10);
  if (hour < 11) return 'yellow';
  if (hour < 18) return 'blue';
  return hour < 22 ? 'orange' : 'violet';
};
