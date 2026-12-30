// src/app/page.tsx
// Головна: назва табору й одразу чотири блоки цінностей із 3D-моделями (принцип стеку героїв YEDRIL).
// Розширені тексти старого сайту сюди не потрапляють — вони на внутрішніх сторінках із навігації.
import Link from 'next/link';
import { catalog, pickerEnabled, readModelChoices, upcomingShifts } from '@/server/repo';
import { ValueHero } from '@/widgets/ValueHeroes/ValueHero';
import { VALUE_MODELS } from '@/widgets/models/registry';
import styles from './home.module.scss';

export const dynamic = 'force-dynamic';

const STEPS = [
  ['Оберіть цінність', 'Чотири блоки вище — чотири добірки поїздок.'],
  ['Оберіть будиночок', 'У кожній добірці чотири локації в Карпатах.'],
  ['Оберіть дати', 'Календар показує заїзди саме цієї локації, вік і вільні місця.'],
  ['Залиште заявку', 'Менеджер підтвердить місце, аванс — 4 000 ₴ за дитину.'],
];

export default async function HomePage() {
  const [choices, shifts] = await Promise.all([readModelChoices(), upcomingShifts()]);
  const picker = pickerEnabled();

  return (
    <>
      <section className={styles.intro}>
        <h1 className={styles.introTitle}>Проєкт Табір</h1>
        <p className={styles.introText}>
          Табір для всіх дітей: активних, сором&apos;язливих, спортивних, анімешних, домашніх, розбишак. Оберіть, що вам
          ближче, — покажемо локації й дати.
        </p>
      </section>

      <div id="obraty">
        {catalog.values.map((value) => {
          const own = shifts.filter((s) => value.locations.includes(s.location));
          return (
            <ValueHero
              key={value.slug}
              value={value}
              variants={VALUE_MODELS[value.slug] ?? []}
              chosen={choices[value.slug]}
              picker={picker}
              stats={{
                locations: value.locations.length,
                shifts: own.length,
                fromPrice: own.length ? Math.min(...own.map((s) => s.price)) : null,
              }}
            />
          );
        })}
      </div>

      <section className={styles.steps} aria-labelledby="steps-title">
        <h2 id="steps-title" className={styles.stepsTitle}>
          Як це працює
        </h2>
        <ol className={styles.stepsList}>
          {STEPS.map(([title, text]) => (
            <li key={title}>
              <strong>{title}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ol>
        <p className={styles.stepsMore}>
          Докладніше: <Link href="/yak-zabroniuvaty">як забронювати</Link>, <Link href="/oplata-i-transfer">оплата і трансфер</Link>,{' '}
          <Link href="/pytannia">часті питання</Link>.
        </p>
      </section>
    </>
  );
}
