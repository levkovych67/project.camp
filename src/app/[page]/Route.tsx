// src/app/[page]/Route.tsx
// Дорога до табору: чорнильна лінія крізь міста з цінами, у кінці — вепр. На телефоні та сама дорога йде вниз.
import { BoarMark } from '@/widgets/Brand/BoarMark';
import { tidy } from './tidy';
import styles from './content.module.scss';

export const Route = ({ stops }: { stops: [string, string][] }) => (
  <div className={styles.route}>
    <svg className={styles.roadAcross} viewBox="0 0 1000 60" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M8 30C60 4 110 6 160 24S250 58 320 40 410 2 480 14 580 58 650 44 740 6 800 16 900 44 960 30" />
    </svg>
    <svg className={styles.roadDown} viewBox="0 0 60 1000" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M30 8C4 60 6 110 24 160S58 250 40 320 2 410 14 480 58 580 44 650 6 740 16 800 44 900 30 960" />
    </svg>
    <dl>
      {stops.map(([city, price]) => (
        <div key={city}>
          <dt>{city}</dt>
          <dd>{tidy(price)}</dd>
        </div>
      ))}
    </dl>
    <BoarMark className={styles.routeBoar} weight={9} painted sticker />
  </div>
);
