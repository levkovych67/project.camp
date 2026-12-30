// src/app/lokatsii/[slug]/page.tsx
// Сторінка локації: будиночок, опис бази, зручності, заїзди й перехід до вибору путівки з цією локацією.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatRange, formatUAH } from '@/entities/camp/logic';
import { catalog, locationViews, upcomingShifts } from '@/server/repo';
import { ModelView } from '@/widgets/ModelCard/ModelView';
import styles from '../lokatsii.module.scss';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const location = catalog.locations.find((l) => l.slug === slug);
  return location ? { title: `${location.name}, ${location.village}`, description: location.about } : {};
}

export default async function LocationPage({ params }: Props) {
  const { slug } = await params;
  const [location] = locationViews([slug]);
  if (!location) notFound();
  const shifts = await upcomingShifts([slug]);
  const values = catalog.values.filter((v) => v.locations.includes(slug));

  return (
    <div className={styles.page}>
      <p className={styles.crumb}>
        <Link href="/lokatsii">Усі локації</Link>
      </p>
      <div className={styles.detail}>
        <ModelView sceneKey={`house/${location.model}`} label={`Будиночок локації «${location.name}»`} stage="#D9E9D2" distance={6.9} />
        <div className={styles.detailText}>
          <h1 className={styles.title}>{location.name}</h1>
          <p className={styles.where}>
            {location.village}, {location.region}
          </p>
          <p>{location.about}</p>
          <ul className={styles.amenities}>
            <li>до {location.capacity} дітей</li>
            <li>{location.rooms}</li>
            {location.amenities.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <p className={styles.choose}>
            {values.map((v) => (
              <Link key={v.slug} href={`/obraty/${v.slug}?l=${location.slug}`}>
                Обрати в путівці «{v.title}»
              </Link>
            ))}
          </p>
        </div>
      </div>

      <h2 className={styles.subtitle}>Заїзди на цій локації</h2>
      {shifts.length ? (
        <ul className={styles.shifts}>
          {shifts.map((s) => (
            <li key={s.id}>
              <strong>{formatRange(s.start, s.end)}</strong>
              <span>{s.name}</span>
              <span>
                {s.ages.min}–{s.ages.max} років
              </span>
              <span>{s.seatsLeft === 0 ? 'місць немає' : s.seatsLeft <= 10 ? `лишилось ${s.seatsLeft}` : 'є місця'}</span>
              <strong>{formatUAH(s.price)}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.where}>Заїздів поки немає. Напишіть нам — підкажемо найближчі дати.</p>
      )}
    </div>
  );
}
