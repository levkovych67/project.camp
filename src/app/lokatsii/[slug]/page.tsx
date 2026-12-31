// src/app/lokatsii/[slug]/page.tsx
// Сторінка локації: обкладинка, опис із 3D-будиночком, решта фото бази, заїзди й путівки, у яких цю базу можна обрати.
import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatRange, formatUAH } from '@/entities/camp/logic';
import { catalog, locationStage, locationViews, upcomingShifts } from '@/server/repo';
import { feedPhoto, VALUE_PHOTOS } from '@/shared/brand/photos';
import { PLACE_PHOTOS, placeCover } from '@/shared/brand/places';
import { DEMO_NOTICE, SITE } from '@/shared/site';
import { Doodle } from '@/widgets/Brand/Doodle';
import { DrawnTitle } from '@/widgets/Brand/Lettering';
import { ModelView } from '@/widgets/ModelCard/ModelView';
import { PhotoRows } from '../../[page]/PhotoRows';
import { tidy } from '../../[page]/tidy';
import styles from '../lokatsii.module.scss';

const RIDGE = feedPhoto('feed-ridge');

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
  // Обкладинка вже стоїть на першому екрані, той самий кадр удруге в галереї не потрібен
  const cover = placeCover(slug);
  const photos = (PLACE_PHOTOS[slug] ?? []).filter((p) => p.alt !== cover?.alt);
  const bookingHref = (value: string) => `/obraty/${value}?l=${slug}`;

  return (
    <div className={styles.page}>
      <p className={styles.crumb}>
        <Link href="/lokatsii">Усі локації</Link>
      </p>
      <div className={styles.detail}>
        {cover && <Image className={styles.detailPhoto} src={cover.src} alt={cover.alt} placeholder="blur" preload unoptimized />}
        <div className={styles.detailText}>
          <h1 className={styles.title}>
            <DrawnTitle lines={location.name.split(' ')} tint={location.name.length} className={styles.detailName} />
          </h1>
          <div className={styles.place}>
            <ModelView
              className={styles.tile}
              sceneKey={`house/${location.model}`}
              label={`Будиночок локації «${location.name}»`}
              stage={locationStage(location.slug)}
              distance={6.9}
            />
            <p className={styles.where}>{tidy(`${location.village}, ${location.region}`)}</p>
          </div>
          <p className={styles.about}>{tidy(location.about)}</p>
          <ul className={styles.amenities}>
            <li>{tidy(`до ${location.capacity} дітей`)}</li>
            <li>{tidy(location.rooms)}</li>
            {location.amenities.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          {/* Одна путівка — одразу до вибору дат, дві — спершу до вибору між ними */}
          <Link className={styles.primary} href={values.length === 1 ? bookingHref(values[0].slug) : '#putivky'}>
            {values.length === 1 ? 'Обрати цю локацію' : 'Обрати путівку'}
          </Link>
        </div>
      </div>

      {photos.length > 0 && (
        <section className={styles.gallery}>
          <h2>Як тут насправді</h2>
          <PhotoRows photos={photos} phone="rail" />
        </section>
      )}

      <section className={styles.schedule}>
        <h2>Заїзди на цій локації</h2>
        {shifts.some((s) => s.source === 'demo') && <p className={styles.demo}>{DEMO_NOTICE}</p>}
        {shifts.length ? (
          <ul className={styles.shifts}>
            {shifts.map((s) => (
              <li key={s.id}>
                <strong className={styles.shiftDate}>{tidy(formatRange(s.start, s.end))}</strong>
                <span className={styles.shiftName}>{s.name}</span>
                <span className={styles.shiftAges}>
                  {s.ages.min}–{s.ages.max} років
                </span>
                <span className={styles.shiftSeats}>
                  {s.seatsLeft === 0 ? 'місць немає' : s.seatsLeft <= 10 ? `лишилось ${s.seatsLeft}` : 'є місця'}
                </span>
                <strong className={styles.shiftPrice}>{formatUAH(s.price)}</strong>
                {/* Заїзд спільний для обох путівок бази, тож обирають і дату, і путівку одним дотиком */}
                <span className={styles.shiftPick}>
                  {s.seatsLeft > 0 &&
                    values.map((v) => (
                      <Link
                        key={v.slug}
                        href={`${bookingHref(v.slug)}&s=${s.id}`}
                        aria-label={`Обрати ${formatRange(s.start, s.end)}, путівка «${v.title}»`}>
                        {values.length === 1 ? 'Обрати' : v.title}
                      </Link>
                    ))}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p>
            Заїздів поки немає. <a href={SITE.telegram}>Напишіть нам у Telegram</a>, підкажемо найближчі дати.
          </p>
        )}
      </section>

      <section id="putivky" className={styles.trips}>
        <h2>{values.length === 1 ? 'Путівка з цією локацією' : 'Путівки з цією локацією'}</h2>
        <div className={styles.tripList} data-single={values.length === 1}>
          {values.map((v) => {
            const photo = VALUE_PHOTOS[v.slug];
            return (
              <article key={v.slug} className={styles.trip} style={{ '--stage': v.stage } as CSSProperties}>
                <div className={styles.tripPhoto}>
                  <Image src={photo.src} alt={photo.alt} placeholder="blur" unoptimized />
                  <Doodle kind={v.slug} className={styles.tripDoodle} />
                </div>
                <div className={styles.tripText}>
                  <h3>
                    <DrawnTitle lines={[v.title]} tint={v.title.length} on={v.stage} className={styles.tripName} />
                  </h3>
                  <p>{tidy(v.pitch)}</p>
                  <Link className={styles.choose} href={bookingHref(v.slug)} aria-label={`Обрати путівку «${v.title}» на локацію «${location.name}»`}>
                    Обрати
                  </Link>
                </div>
                {values.length === 1 && <Image className={styles.tripExtra} src={RIDGE.src} alt={RIDGE.alt} placeholder="blur" unoptimized />}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
