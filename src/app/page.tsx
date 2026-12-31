// src/app/page.tsx
// Головна: перший екран як профіль табору (вепр, назва фломастером, фото, соцмережі), далі чотири блоки цінностей
// із 3D-моделями (принцип стеку героїв YEDRIL), кроки й стрічка фото.
// Розширені тексти старого сайту сюди не потрапляють — вони на внутрішніх сторінках із навігації.
import Image from 'next/image';
import Link from 'next/link';
import { formatUAH } from '@/entities/camp/logic';
import { catalog, locationViews, pickerEnabled, readModelChoices, upcomingShifts } from '@/server/repo';
import { FEED_PHOTOS, HERO_PHOTO, VALUE_PHOTOS } from '@/shared/brand/photos';
import { SITE, SOCIALS } from '@/shared/site';
import { BoarStage } from '@/widgets/BoarStage/BoarStage';
import { BoarMark } from '@/widgets/Brand/BoarMark';
import { Doodle } from '@/widgets/Brand/Doodle';
import { InkIcon } from '@/widgets/Brand/InkIcon';
import { DrawnTitle } from '@/widgets/Brand/Lettering';
import { ValueHero } from '@/widgets/ValueHeroes/ValueHero';
import { VALUE_MODELS } from '@/widgets/models/registry';
import styles from './home.module.scss';

export const dynamic = 'force-dynamic';

const STEPS = [
  ['heart', 'Оберіть цінність', 'Чотири блоки вище\u00a0— чотири добірки поїздок.'],
  ['hut', 'Оберіть локацію', 'У кожній добірці їх чотири, усі в Карпатах.'],
  ['calendar', 'Оберіть дати', 'Календар показує заїзди саме цієї локації, вік і вільні місця.'],
  ['letter', 'Залиште заявку', 'Менеджер підтвердить місце, аванс\u00a0— 4\u00a0000\u00a0₴ за дитину.'],
] as const;

export default async function HomePage() {
  const [choices, shifts] = await Promise.all([readModelChoices(), upcomingShifts()]);
  const picker = pickerEnabled();
  // Ціна «від» спільна для всіх добірок, тому стоїть один раз на першому екрані
  const fromPrice = shifts.length ? Math.min(...shifts.map((s) => s.price)) : null;

  return (
    <>
      <section className={styles.intro}>
        <h1 className={styles.introTitle}>
          <DrawnTitle lines={['Проєкт', 'Табір']} text="Проєкт Табір" className={styles.wordmark} />
        </h1>
        <div className={styles.introBody}>
          <p className={styles.introText}>
            Табір для всіх дітей: активних, сором&apos;язливих, спортивних, анімешних, домашніх, розбишак. Оберіть, що вам
            ближче,{'\u00a0'}— покажемо локації й дати.
          </p>
          <div className={styles.introActions}>
            <a className={styles.introAction} href="#obraty">
              Обрати табір
            </a>
            {fromPrice !== null && <p>від {formatUAH(fromPrice)} за дитину</p>}
          </div>
          <ul className={styles.socials}>
            {SOCIALS.map((s) => (
              <li key={s.name}>
                <a href={s.href}>
                  <InkIcon name={s.icon} className={styles.socialIcon} />
                  <span>
                    <strong>{s.name}</strong>
                    {s.followers}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.introVisual}>
          <Image className={styles.introPhoto} {...HERO_PHOTO} placeholder="blur" preload unoptimized />
          <BoarStage className={styles.introBoar} />
        </div>
      </section>

      <div id="obraty" className={styles.values}>
        {catalog.values.map((value) => (
          <ValueHero
            key={value.slug}
            value={value}
            photo={VALUE_PHOTOS[value.slug]}
            variants={VALUE_MODELS[value.slug] ?? []}
            chosen={choices[value.slug]}
            picker={picker}
            stats={{
              locations: locationViews(value.locations).map((l) => l.name),
              shifts: shifts.filter((s) => value.locations.includes(s.location)).length,
            }}
          />
        ))}
      </div>

      <section className={styles.steps} aria-labelledby="steps-title">
        <div className={styles.sectionHead}>
          <h2 id="steps-title" className={styles.stepsTitle}>
            Як це працює
          </h2>
          <p className={styles.stepsMore}>
            Докладніше: <Link href="/yak-zabroniuvaty">як забронювати</Link>, <Link href="/oplata-i-transfer">оплата і трансфер</Link>,{' '}
            <Link href="/pytannia">часті питання</Link>.
          </p>
        </div>
        <ol className={styles.stepsList}>
          {STEPS.map(([icon, title, text]) => (
            <li key={title}>
              <InkIcon name={icon} className={styles.stepIcon} />
              <strong>{title}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.feed} aria-labelledby="feed-title">
        <div className={styles.sectionHead}>
          <h2 id="feed-title" className={styles.stepsTitle}>
            Так у нас минають зміни
          </h2>
          <a className={styles.feedLink} href={SITE.instagram}>
            <InkIcon name="instagram" />
            @project0_0camp
          </a>
        </div>
        <ul className={styles.feedGrid}>
          {FEED_PHOTOS.map((photo) => (
            <li key={photo.src.src} data-wide={photo.wide}>
              <Image src={photo.src} alt={photo.alt} placeholder="blur" unoptimized />
              {photo.doodle === 'boar' && <BoarMark className={styles.feedBoar} weight={9} painted sticker />}
              {photo.doodle === 'hearts' && <Doodle kind="hearts" className={styles.feedDoodle} />}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
