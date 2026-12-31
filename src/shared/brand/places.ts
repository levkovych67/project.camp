// src/shared/brand/places.ts
// Справжні фото баз і табірного життя з projectcamp.fun. Тут лише кадри, на яких нікого не впізнати:
// фото з обличчями дітей потребують згоди батьків і живуть у photos.ts.
import type { Photo } from './photos';
import bilyiKin1 from './places/bilyi-kin-1.webp';
import bilyiKin2 from './places/bilyi-kin-2.webp';
import bilyiKin3 from './places/bilyi-kin-3.webp';
import bilyiKin4 from './places/bilyi-kin-4.webp';
import bilyiKin5 from './places/bilyi-kin-5.webp';
import halytskePodviria1 from './places/halytske-podviria-1.webp';
import halytskePodviria2 from './places/halytske-podviria-2.webp';
import halytskePodviria3 from './places/halytske-podviria-3.webp';
import halytskePodviria4 from './places/halytske-podviria-4.webp';
import halytskePodviria5 from './places/halytske-podviria-5.webp';
import halytskePodviria6 from './places/halytske-podviria-6.webp';
import smerekovaKhata1 from './places/smerekova-khata-1.webp';
import smerekovaKhata2 from './places/smerekova-khata-2.webp';
import smerekovaKhata3 from './places/smerekova-khata-3.webp';
import smerekovaKhata4 from './places/smerekova-khata-4.webp';
import smerekovaKhata5 from './places/smerekova-khata-5.webp';
import kryvopilskaKhyzha1 from './places/kryvopilska-khyzha-1.webp';
import kryvopilskaKhyzha2 from './places/kryvopilska-khyzha-2.webp';
import kryvopilskaKhyzha3 from './places/kryvopilska-khyzha-3.webp';
import kolyba1 from './places/kolyba-1.webp';
import kolyba2 from './places/kolyba-2.webp';
import kolyba3 from './places/kolyba-3.webp';
import kolyba4 from './places/kolyba-4.webp';
import kolyba5 from './places/kolyba-5.webp';
import prypochivok1 from './places/prypochivok-1.webp';
import prypochivok2 from './places/prypochivok-2.webp';
import prypochivok3 from './places/prypochivok-3.webp';
import prypochivok4 from './places/prypochivok-4.webp';
import prypochivok5 from './places/prypochivok-5.webp';
import kychera1 from './places/kychera-1.webp';
import kychera2 from './places/kychera-2.webp';
import kychera3 from './places/kychera-3.webp';
import kychera4 from './places/kychera-4.webp';
import kychera5 from './places/kychera-5.webp';
import kychera6 from './places/kychera-6.webp';
import cheremosh1 from './places/cheremosh-1.webp';
import cheremosh2 from './places/cheremosh-2.webp';
import cheremosh3 from './places/cheremosh-3.webp';
import cheremosh4 from './places/cheremosh-4.webp';
import cheremosh5 from './places/cheremosh-5.webp';
import polonyna1 from './places/polonyna-1.webp';
import polonyna2 from './places/polonyna-2.webp';
import polonyna3 from './places/polonyna-3.webp';
import campDog from './places/camp-dog.webp';
import campSnow from './places/camp-snow.webp';
import campRoad from './places/camp-road.webp';
import kolybaHouse from './places/kolyba-house.webp';
import polonynaTent from './places/polonyna-tent.webp';

/** Обкладинка бази в картках: кадр, на якому одразу видно, де живуть діти. Без запису береться перше фото бази */
const COVERS: Record<string, Photo> = {
  'halytske-podviria': { src: halytskePodviria2, alt: 'Біле шатро й дитячий будиночок на траві, позаду гори' },
  kolyba: { src: kolybaHouse, alt: "А-подібний дерев'яний будиночок із ґанком під лісом" },
  polonyna: { src: polonynaTent, alt: "Намет на дерев'яному помості біля лісу" },
};

/** Фото бази за слагом локації. Перше — загальний вигляд */
export const PLACE_PHOTOS: Record<string, Photo[]> = {
  'bilyi-kin': [
    { src: bilyiKin1, alt: "Білий триповерховий корпус узимку, перед ним дерев'яний місток" },
    { src: bilyiKin2, alt: "Їдальня з дерев'яними столами й гірляндами" },
    { src: bilyiKin3, alt: 'Кімната з великим ліжком і вікном у сад' },
    { src: bilyiKin4, alt: 'Засклена тераса з довгими столами й лавами' },
    { src: bilyiKin5, alt: 'Смугастий кіт спить на дивані' },
  ],
  'halytske-podviria': [
    { src: halytskePodviria1, alt: 'Галявина перед корпусом, пасуться вівці' },
    { src: halytskePodviria2, alt: 'Біле шатро й дитячий будиночок на траві, позаду гори' },
    { src: halytskePodviria3, alt: "Тераса з кріслами й видом на дерев'яну хату" },
    { src: halytskePodviria4, alt: 'Кімната з двоярусними ліжками' },
    { src: halytskePodviria5, alt: 'Простора їдальня з довгими столами' },
    { src: halytskePodviria6, alt: "Чорний пес на подвір'ї надвечір" },
  ],
  'smerekova-khata': [
    { src: smerekovaKhata1, alt: "Дерев'яний корпус із червоним дахом під лісом" },
    { src: smerekovaKhata2, alt: 'Тераса з видом на гори' },
    { src: smerekovaKhata3, alt: 'Кімната на трьох, оббита деревом' },
    { src: smerekovaKhata4, alt: 'Кімната з вікном на ліс' },
    { src: smerekovaKhata5, alt: "Велика зала з дерев'яною стелею" },
  ],
  'kryvopilska-khyzha': [
    { src: kryvopilskaKhyzha1, alt: 'Темно-синій триповерховий корпус із балконами, навколо сніг' },
    { src: kryvopilskaKhyzha2, alt: 'Кімната з видом на гори у вікні' },
    { src: kryvopilskaKhyzha3, alt: "Їдальня з дерев'яними столами" },
  ],
  kolyba: [
    { src: kolyba1, alt: 'Ставок під скелею, поруч альтанки' },
    { src: kolyba2, alt: 'Ґанок А-подібного будиночка' },
    { src: kolyba3, alt: 'Спальня під самим дахом' },
    { src: kolyba4, alt: 'Кімната з двоярусними ліжками' },
    { src: kolyba5, alt: 'Альтанки під скелею' },
  ],
  prypochivok: [
    { src: prypochivok1, alt: "Подвір'я з дерев'яними корпусами й криницею" },
    { src: prypochivok2, alt: 'Дахи корпусів на схилі, позаду гори' },
    { src: prypochivok3, alt: "Кругла зала з дерев'яним куполом" },
    { src: prypochivok4, alt: 'Кімната в зрубі' },
    { src: prypochivok5, alt: 'Їдальня з масивними столами' },
  ],
  kychera: [
    { src: kychera1, alt: "Котеджі на трав'яному схилі" },
    { src: kychera2, alt: 'Басейн у дворі біля котеджів' },
    { src: kychera3, alt: "Гойдалка на дерев'яній терасі" },
    { src: kychera4, alt: 'Кімната з двоярусними ліжками' },
    { src: kychera5, alt: 'Столик на терасі з видом на пагорби' },
    { src: kychera6, alt: 'Світла зала з великими вікнами' },
  ],
  cheremosh: [
    { src: cheremosh1, alt: 'Басейн просто неба й лежаки' },
    { src: cheremosh2, alt: 'Зала з проєктором і стільцями' },
    { src: cheremosh3, alt: 'Спортивна зала з матами й боксерською грушею' },
    { src: cheremosh4, alt: 'Їдальня' },
    { src: cheremosh5, alt: 'Кімната на трьох' },
  ],
  polonyna: [
    { src: polonyna1, alt: 'Дорога на полонину, внизу Карпати' },
    { src: polonyna2, alt: "Намет на дерев'яному помості біля лісу" },
    { src: polonyna3, alt: "Розмальовані дерев'яні кабінки серед ялин" },
  ],
};

export const placeCover = (slug: string): Photo | undefined => COVERS[slug] ?? PLACE_PHOTOS[slug]?.[0];

/** Кадри для сторінок, не прив'язаних до бази */
export const CAMP_PHOTOS = {
  dog: { src: campDog, alt: 'Золотистий пес сидить у траві й ніби всміхається' },
  snow: { src: campSnow, alt: 'Двоє в зимових костюмах дуріють на засніженій галявині' },
  road: { src: campRoad, alt: 'Дорога на полонину, внизу Карпати' },
} satisfies Record<string, Photo>;
