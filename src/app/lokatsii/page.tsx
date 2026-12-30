// src/app/lokatsii/page.tsx
// Усі локації табору: дев'ять 3D-будиночків. Вибір путівки починається з головної, тут — огляд баз.
import type { Metadata } from 'next';
import Link from 'next/link';
import { catalog, locationViews, upcomingShifts } from '@/server/repo';
import { plural } from '@/entities/camp/logic';
import { ModelView } from '@/widgets/ModelCard/ModelView';
import styles from './lokatsii.module.scss';

export const metadata: Metadata = { title: 'Локації', description: "Дев'ять баз Проєкт Табір у Карпатах." };
export const dynamic = 'force-dynamic';

export default async function LocationsPage() {
  const shifts = await upcomingShifts();
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Де живуть діти</h1>
      <p className={styles.lead}>
        Проєкт Табір не має однієї постійної бази. Ми обираємо місця під конкретні зміни й перед сезоном перевіряємо їх самі:
        кімнати, душі, територію, кухню, воду, зв&apos;язок і медичну допомогу поруч.
      </p>
      <div className={styles.grid}>
        {locationViews().map((l) => {
          const count = shifts.filter((s) => s.location === l.slug).length;
          const values = catalog.values.filter((v) => v.locations.includes(l.slug));
          return (
            <article key={l.slug} className={styles.card}>
              <ModelView sceneKey={`house/${l.model}`} label={`Будиночок локації «${l.name}»`} stage="#D9E9D2" distance={6.9} />
              <h2>
                <Link href={`/lokatsii/${l.slug}`}>{l.name}</Link>
              </h2>
              <p className={styles.where}>
                {l.village}, {l.region}
              </p>
              <p>
                до {l.capacity} дітей, {count} {plural(count, ['заїзд', 'заїзди', 'заїздів'])}
              </p>
              <p className={styles.values}>
                {values.map((v) => (
                  <Link key={v.slug} href={`/obraty/${v.slug}?l=${l.slug}`}>
                    {v.title}
                  </Link>
                ))}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
