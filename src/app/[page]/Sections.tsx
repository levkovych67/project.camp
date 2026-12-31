// src/app/[page]/Sections.tsx
// Розділ текстової сторінки в одній із подач looks.ts. Без подачі — заголовок ліворуч, текст праворуч.
import type { ReactNode } from 'react';
import Image from 'next/image';
import { VALUE_PHOTOS } from '@/shared/brand/photos';
import type { Photo } from '@/shared/brand/photos';
import type { Block } from '@/shared/content/pages';
import { catalog } from '@/server/repo';
import { Doodle } from '@/widgets/Brand/Doodle';
import { InkIcon } from '@/widgets/Brand/InkIcon';
import { DrawnTitle } from '@/widgets/Brand/Lettering';
import { ACTIVITY_PHOTOS, PARTNER_FOUND_AT, PAYMENT_ICONS, ROAD_PHOTO, dayField } from './looks';
import type { PhoneLook, SectionLook } from './looks';
import { PhotoRows } from './PhotoRows';
import { Route } from './Route';
import { tidy } from './tidy';
import styles from './content.module.scss';

const Texts = ({ items }: { items?: string[] }) => items?.map((t) => <p key={t}>{tidy(t)}</p>);

/** «Без позначок: ніхто не знає…» — слова до двокрапки окремо, на телефоні вони стають підзаголовком */
const Lead = ({ text }: { text: string }) => {
  const [, lead, rest] = text.match(/^([^:]+:) (.+)$/) ?? [];
  return lead ? (
    <>
      <b>{tidy(lead)}</b> {tidy(rest)}
    </>
  ) : (
    tidy(text)
  );
};

const List = ({ items, marks }: { items?: string[]; marks?: PhoneLook['marks'] }) =>
  items && (
    <ul className={styles.ticks} data-marks={marks}>
      {items.map((item) => (
        <li key={item}>{marks === 'lead' ? <Lead text={item} /> : tidy(item)}</li>
      ))}
    </ul>
  );

/** «Молодші, 9–12 років»: на телефоні вік великим числом, як у бронюванні */
const Heading = ({ text }: { text: string }) => {
  const [before, age, after] = text.split(/(\d+–\d+)/);
  return (
    <h2>
      {age ? (
        <>
          <span className={styles.ageGroup}>{before}</span>
          <span className={styles.age}>{tidy(age)}</span>
          {tidy(after)}
        </>
      ) : (
        tidy(text)
      )}
    </h2>
  );
};

const Pairs = ({ items }: { items?: [string, string][] }) =>
  items && (
    <dl className={styles.pairs}>
      {items.map(([term, text]) => (
        <div key={term}>
          <dt>{tidy(term)}</dt>
          <dd>{tidy(text)}</dd>
        </div>
      ))}
    </dl>
  );

export const Questionnaire = ({ items }: { items: [string, string][] }) => (
  <div className={styles.questions}>
    {items.map(([q, a]) => (
      <details key={q}>
        <summary>{tidy(q)}</summary>
        <p>{tidy(a)}</p>
      </details>
    ))}
  </div>
);

/** «Понад 9 400 дітей відпочили» → ['Понад', '9 400', 'дітей відпочили'] */
const splitNumber = (item: string): [string, string, string] => {
  const [, before = '', number = '', after = item] = item.match(/^(\D*?)\s*(\d[\d\s,]*\d)\s*(?:—\s*)?(.*)$/) ?? [];
  return [before, number, after];
};

/** Подачі, де розділ лишається заголовком із текстом: міняється лише місце й кегль */
type PlainLook = 'statement' | 'half' | 'major' | 'minor';
const isPlain = (look: SectionLook): look is PlainLook => ['statement', 'half', 'major', 'minor'].includes(look);

const VISUALS: Record<Exclude<SectionLook, PlainLook | 'activities'>, (block: Block) => ReactNode> = {
  values: ({ pairs = [] }) => (
    <dl className={styles.values}>
      {pairs.map(([name, text]) => {
        const photo = VALUE_PHOTOS[catalog.values.find((v) => v.title === name)?.slug ?? ''];
        return (
          <div key={name}>
            <dt>
              <DrawnTitle lines={[name]} tint={name.length} className={styles.valueName} />
            </dt>
            <dd>
              {photo && <Image src={photo.src} alt={photo.alt} placeholder="blur" unoptimized />}
              <p>{tidy(text)}</p>
            </dd>
          </div>
        );
      })}
    </dl>
  ),
  grid: ({ pairs }) => <Pairs items={pairs} />,
  numbers: ({ list = [] }) => (
    <ul className={styles.numbers}>
      {list.map((item, i) => {
        const [before, number, after] = splitNumber(item);
        return (
          <li key={item}>
            <span>{before}</span>
            <strong>{number && <DrawnTitle lines={[number]} tint={i} className={styles.number} />}</strong>
            <span>{tidy(after)}</span>
          </li>
        );
      })}
    </ul>
  ),
  dates: ({ steps = [] }) => (
    <ol className={styles.dates}>
      {steps.map(([name, text]) => {
        const [date, ...event] = name.split('. ');
        return (
          <li key={name}>
            <span className={styles.date}>{date}</span>
            <div>
              <strong>{tidy(event.join('. '))}</strong>
              <p>{tidy(text)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  ),
  day: ({ pairs = [] }) => (
    <ol className={styles.day}>
      {pairs.map(([time, text]) => (
        <li key={time} data-field={dayField(time)}>
          <strong>{time}</strong>
          <span>{tidy(text)}</span>
        </li>
      ))}
    </ol>
  ),
  payments: ({ steps = [] }) => (
    <ol className={styles.payments}>
      {steps.map(([name, text], i) => (
        <li key={name}>
          <InkIcon name={PAYMENT_ICONS[i]} className={styles.paymentIcon} />
          <strong>{tidy(name)}</strong>
          <span>{tidy(text)}</span>
        </li>
      ))}
    </ol>
  ),
  route: ({ pairs = [] }) => <Route stops={pairs} />,
  hearts: ({ steps = [] }) => (
    <ol className={styles.hearts}>
      {steps.map(([name, text], i) => (
        <li key={name} data-found={i >= PARTNER_FOUND_AT}>
          <InkIcon name="heart" className={styles.heart} />
          <strong>{tidy(name)}</strong>
          <span>{tidy(text)}</span>
        </li>
      ))}
    </ol>
  ),
  roster: ({ pairs = [] }) => (
    <dl className={styles.roster}>
      {pairs.map(([name, role], i) => (
        <div key={name}>
          <dt>
            <DrawnTitle lines={[name]} tint={i} className={styles.person} />
          </dt>
          <dd>{tidy(role)}</dd>
        </div>
      ))}
    </dl>
  ),
};

type SectionProps = { block: Block; look?: SectionLook; phone?: PhoneLook; photos?: Photo[] };

export const Section = ({ block, look, phone, photos }: SectionProps) => {
  const heading = block.heading && <Heading text={block.heading} />;
  const gallery = photos && (
    <div className={styles.sectionPhotos}>
      <PhotoRows photos={photos} phone={phone?.rows} />
    </div>
  );

  if (look === 'activities') {
    return (
      <section>
        <div className={styles.activities}>
          <div className={styles.activityPhotos}>
            {ACTIVITY_PHOTOS.map((photo, i) => (
              <div key={photo.alt}>
                <Image src={photo.src} alt={photo.alt} placeholder="blur" unoptimized />
                {i === 1 && <Doodle kind="svidomist" className={styles.notes} />}
              </div>
            ))}
          </div>
          <div className={styles.body}>
            {heading}
            <Pairs items={block.pairs} />
          </div>
        </div>
        {gallery}
      </section>
    );
  }

  if (look && !isPlain(look)) {
    return (
      <section className={styles.wide}>
        {look === 'route' ? (
          <div className={`${styles.wideHead} ${styles.withPhoto}`}>
            <div>
              {heading}
              <Texts items={block.text} />
            </div>
            <Image src={ROAD_PHOTO.src} alt={ROAD_PHOTO.alt} placeholder="blur" unoptimized />
          </div>
        ) : (
          <div className={styles.wideHead}>
            {heading}
            <Texts items={block.text} />
          </div>
        )}
        {VISUALS[look](block)}
        {gallery}
      </section>
    );
  }

  const plain = (
    <section className={styles.block} data-look={look} data-phone-field={phone?.field}>
      {heading}
      <div className={styles.body}>
        <Texts items={block.text} />
        <List items={block.list} marks={phone?.marks} />
        <Pairs items={block.pairs} />
      </div>
    </section>
  );
  if (!gallery) return plain;
  // Розділ на частину ряду лишається в сітці сам, а фото стає під ним на всю ширину
  return look && look !== 'statement' ? (
    <>
      {plain}
      {gallery}
    </>
  ) : (
    <div>
      {plain}
      {gallery}
    </div>
  );
};
