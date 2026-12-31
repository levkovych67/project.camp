// src/shared/brand/photos.ts
// Фото зі змін табору: ті самі, що табір публікує на projectcamp.fun і в Instagram. Уже обрізані під плитки
// (3:4 і 3:2) і стиснуті, тому сервер їх не перетискає.
import type { StaticImageData } from 'next/image';
import feedFern from './photos/feed-fern.webp';
import feedLetters from './photos/feed-letters.webp';
import feedRidge from './photos/feed-ridge.webp';
import feedShawls from './photos/feed-shawls.webp';
import feedStar from './photos/feed-star.webp';
import feedWave from './photos/feed-wave.webp';
import heroSummit from './photos/hero-summit.webp';
import pageAbout from './photos/page-about.webp';
import pageProgram from './photos/page-program.webp';
import valueDukhovnist from './photos/value-dukhovnist.webp';
import valueProaktyvnist from './photos/value-proaktyvnist.webp';
import valueSvidomist from './photos/value-svidomist.webp';
import valueVilnist from './photos/value-vilnist.webp';

export type Photo = { src: StaticImageData; alt: string };

export const HERO_PHOTO: Photo = { src: heroSummit, alt: 'Кілька десятків учасників табору махають руками на вершині гори' };

export const VALUE_PHOTOS: Record<string, Photo> = {
  vilnist: { src: valueVilnist, alt: 'Сніжка розлітається в повітрі, за нею хтось у рожевій шапці' },
  svidomist: { src: valueSvidomist, alt: 'Вечір біля вогнища, хтось грає на гітарі' },
  dukhovnist: { src: valueDukhovnist, alt: 'Ранок на галявині з килимками, позаду гори' },
  proaktyvnist: { src: valueProaktyvnist, alt: 'Концерт: учасник із червоним ірокезом кричить на плечах у друга' },
};

/** Стрічка на головній. wide — плитка на дві колонки, doodle — малюнок поверх фото */
export const FEED_PHOTOS: (Photo & { wide?: boolean; doodle?: 'boar' | 'hearts' })[] = [
  { src: feedLetters, alt: 'Учасники табору тримають вирізані літери з назвою табору', wide: true },
  { src: feedWave, alt: 'Дівчина у шарфі сміється й махає в камеру' },
  { src: feedFern, alt: 'Двоє друзів з оберемками папороті', doodle: 'hearts' },
  { src: feedShawls, alt: 'Троє у квітчастих хустках сміються взимку' },
  { src: feedStar, alt: 'Гурт колядників зі звіздою вночі' },
  { src: feedRidge, alt: 'Групове фото на хребті, позаду Карпати', wide: true, doodle: 'boar' },
];

/** Банер внутрішньої сторінки за її слагом */
export const PAGE_PHOTOS: Record<string, Photo> = {
  prohrama: { src: pageProgram, alt: 'Ранкове заняття на галявині в горах' },
  'pro-nas': { src: pageAbout, alt: 'Учасники табору тримають вирізані літери з назвою табору' },
};

/** Фото стрічки за частиною назви файлу */
export const feedPhoto = (part: string): Photo => {
  const photo = FEED_PHOTOS.find((p) => p.src.src.includes(part));
  if (!photo) throw new Error(`Немає фото «${part}» у стрічці`);
  return photo;
};
