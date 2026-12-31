// src/app/lokatsii/page.tsx
// Усі локації табору: дев'ять баз, кожна — справжнє фото, під ним 3D-будиночок і назва. Вибір путівки починається з
// головної, тут — огляд баз.
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { catalog, locationStage, locationViews, upcomingShifts } from '@/server/repo';
import { plural } from '@/entities/camp/logic';
import { feedPhoto } from '@/shared/brand/photos';
import { placeCover } from '@/shared/brand/places';
import { DrawnTitle } from '@/widgets/Brand/Lettering';
import { ModelView } from '@/widgets/ModelCard/ModelView';
import { tidy } from '../[page]/tidy';
import styles from './lokatsii.module.scss';

export const metadata: Metadata = { title: 'Локації', description: "Дев'ять баз Проєкт Табір у Карпатах." };
export const dynamic = 'force-dynamic';

const LEAD =
  "Проєкт Табір не має однієї постійної бази. Ми обираємо місця під конкретні зміни й перед сезоном перевіряємо їх самі: кімнати, душі, територію, кухню, воду, зв'язок і медичну допомогу поруч.";

const NEXT_PHOTO = feedPhoto('feed-fern');
/** Зимові обкладинки не зустрічають першими: їх переставлено в кінець */
const WINTER = ['bilyi-kin', 'kryvopilska-khyzha'];

export default async function LocationsPage() {
  const shifts = await upcomingShifts();
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.title}>
          <DrawnTitle lines={['Де живуть', 'діти']} className={styles.lettering} />
        </h1>
        <p className={styles.lead}>{tidy(LEAD)}</p>
      </header>

      <div className={styles.grid}>
        {locationViews().sort((a, b) => WINTER.indexOf(a.slug) - WINTER.indexOf(b.slug)).map((l) => {
          const href = `/lokatsii/${l.slug}`;
          const count = shifts.filter((s) => s.location === l.slug).length;
          const values = catalog.values.filter((v) => v.locations.includes(l.slug));
          const photo = placeCover(l.slug);
          return (
            <article key={l.slug} className={styles.card}>
              {photo && (
                // Для клавіатури посилання на базу одне — її назва
                <Link className={styles.cover} href={href} tabIndex={-1}>
                  <Image src={photo.src} alt={photo.alt} placeholder="blur" unoptimized />
                </Link>
              )}
              <div className={styles.place}>
                <ModelView
                  className={styles.tile}
                  sceneKey={`house/${l.model}`}
                  label={`Будиночок локації «${l.name}»`}
                  stage={locationStage(l.slug)}
                  distance={6.9}
                  href={href}
                />
                <div>
                  <h2>
                    <Link href={href}>
                      <DrawnTitle lines={[l.name]} tint={l.name.length} className={styles.cardName} />
                    </Link>
                  </h2>
                  <p className={styles.where}>{tidy(`${l.village}, ${l.region}`)}</p>
                </div>
              </div>
              <p>
                до {l.capacity} дітей, {count} {plural(count, ['заїзд', 'заїзди', 'заїздів'])}
              </p>
              <Link className={styles.more} href={href} aria-label={`Фото й дати: ${l.name}`}>
                Фото й дати
              </Link>
              <p className={styles.values}>
                <span>Обрати путівку:</span>
                {values.map((v) => (
                  <Link key={v.slug} href={`/obraty/${v.slug}?l=${l.slug}`} aria-label={`${v.title}: обрати путівку на локацію «${l.name}»`}>
                    {v.title}
                  </Link>
                ))}
              </p>
            </article>
          );
        })}
        <aside className={styles.next}>
          <Image src={NEXT_PHOTO.src} alt={NEXT_PHOTO.alt} placeholder="blur" unoptimized />
          <div>
            <p>Спершу цінність, потім локація</p>
            <Link className={styles.primary} href="/#obraty">
              Обрати табір
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
