// src/app/[page]/Opening.tsx
// Перший екран текстової сторінки. П'ять побудов з одних матеріалів: назва, фото з малюнком, кольорове поле.
import Image from 'next/image';
import { formatUAH } from '@/entities/camp/logic';
import { catalog } from '@/server/repo';
import type { ContentPage } from '@/shared/content/pages';
import { SITE } from '@/shared/site';
import { BoarMark } from '@/widgets/Brand/BoarMark';
import { Doodle } from '@/widgets/Brand/Doodle';
import { DrawnTitle } from '@/widgets/Brand/Lettering';
import { STEP_PHOTOS } from './looks';
import type { PageLook } from './looks';
import { Questions } from './Questions';
import { Questionnaire } from './Sections';
import { tidy } from './tidy';
import styles from './content.module.scss';

const Art = ({ kind }: { kind: PageLook['art'] }) => {
  if (!kind) return null;
  if (kind === 'boar') return <BoarMark className={styles.boar} weight={9} painted />;
  if (kind === 'questions') return <Questions className={styles.marks} />;
  return <Doodle kind={kind} className={styles.art} />;
};

const STEP_TILES = [
  { field: 'yellow', tint: 0 },
  { field: 'blue', tint: 1 },
  { field: 'orange', tint: 3 },
  { field: 'violet', tint: 1 },
  { field: 'paper', tint: 0 },
  { field: 'paper', tint: 2 },
];

export const Opening = ({ page, look }: { page: ContentPage; look: PageLook }) => {
  const head = (
    <header className={styles.head}>
      <h1 className={styles.title}>
        {look.drawn ? <DrawnTitle lines={look.drawn} text={page.title} tint={page.title.length} className={styles.lettering} /> : tidy(page.title)}
      </h1>
      <p className={styles.lead}>{tidy(page.lead)}</p>
      {/* На телефоні до дії в кінці сторінки п'ять екранів, тож на «Доступності» вона є й на першому */}
      {look.end.contact && (
        <a href={SITE.telegram} className={styles.headAction}>
          Відкрити Telegram
        </a>
      )}
    </header>
  );
  const photo = (
    <div className={styles.photo}>
      <Image src={look.photo.src} alt={look.photo.alt} placeholder="blur" preload unoptimized />
      <Art kind={look.art} />
    </div>
  );

  if (look.opening === 'tiles') {
    const steps = page.blocks[0].steps ?? [];
    return (
      <div className={styles.opening} data-opening="tiles">
        {head}
        <ol className={styles.steps}>
          {steps.map(([name, text], i) => (
            <li key={name} data-field={STEP_TILES[i].field}>
              <span className={styles.stepNumber} aria-hidden="true">
                <DrawnTitle lines={[String(i + 1)]} tint={STEP_TILES[i].tint} className={styles.stepDigit} />
              </span>
              <strong>{tidy(name)}</strong>
              <span>{tidy(text)}</span>
            </li>
          ))}
          {STEP_PHOTOS.map(({ src, alt, wide }) => (
            <li key={alt} className={styles.stepsPhoto} data-wide={wide}>
              <Image src={src} alt={alt} placeholder="blur" unoptimized />
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (look.opening === 'questions') {
    return (
      <div className={styles.opening} data-opening="questions">
        {head}
        <div className={styles.photoStack}>
          {photo}
          {look.second && <Image className={styles.second} src={look.second.src} alt={look.second.alt} placeholder="blur" unoptimized />}
        </div>
        <Questionnaire items={page.blocks[0].qa ?? []} />
      </div>
    );
  }

  if (look.opening === 'price') {
    return (
      <div className={styles.opening} data-opening="price">
        {head}
        <div className={styles.priceTiles}>
          <dl>
            <div>
              <dt>Зміна за дитину</dt>
              <dd>{formatUAH(Math.min(...catalog.shifts.map((s) => s.price)))}</dd>
            </div>
            <div>
              <dt>Аванс</dt>
              <dd>{formatUAH(catalog.pricing.deposit)}</dd>
            </div>
          </dl>
          {photo}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.opening} data-opening={look.opening} data-page={page.slug}>
      {head}
      {photo}
    </div>
  );
};
