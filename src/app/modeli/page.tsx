// src/app/modeli/page.tsx
// Каталог усіх 3D-моделей сайту: 12 варіантів для цінностей і 9 будиночків локацій. Робоча сторінка
// для перегляду й погодження моделей; у навігації її немає.
import type { Metadata } from 'next';
import { catalog, locationStage, readModelChoices } from '@/server/repo';
import { ModelView } from '@/widgets/ModelCard/ModelView';
import { VALUE_MODELS } from '@/widgets/models/registry';
import styles from './modeli.module.scss';

export const metadata: Metadata = { title: '3D-моделі', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function ModelsPage() {
  const choices = await readModelChoices();
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>3D-моделі</h1>
      <p className={styles.lead}>
        Усі моделі зібрані кодом, без файлів. Кожну можна крутити. Варіант для головної обирається в блоці цінності на
        головній сторінці.
      </p>

      {catalog.values.map((value) => (
        <section key={value.slug} className={styles.group}>
          <h2>{value.title}</h2>
          <div className={styles.grid}>
            {(VALUE_MODELS[value.slug] ?? []).map((variant, i) => (
              <figure key={variant.key} className={styles.card}>
                <ModelView
                  sceneKey={`${value.slug}/${variant.key}`}
                  label={variant.title}
                  stage={value.stage}
                  spin="sway"
                  night={value.slug === 'dukhovnist'}
                />
                <figcaption>
                  <strong>
                    {i + 1}. {variant.title}
                    {choices[value.slug] === variant.key ? ' — обрано' : ''}
                  </strong>
                  <span>{variant.idea}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}

      <section className={styles.group}>
        <h2>Будиночки локацій</h2>
        <div className={styles.grid}>
          {catalog.locations.map((location) => (
            <figure key={location.slug} className={styles.card}>
              <ModelView sceneKey={`house/${location.model}`} label={`Будиночок локації «${location.name}»`} stage={locationStage(location.slug)} distance={6.9} />
              <figcaption>
                <strong>{location.name}</strong>
                <span>
                  База «{location.realBase}», {location.village}. {location.about}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
