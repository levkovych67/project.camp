// src/app/not-found.tsx
// Сторінка 404 сайту: дві четвірки фломастером, а замість нуля — вепр.
import type { Metadata } from 'next';
import Link from 'next/link';
import { BoarMark } from '@/widgets/Brand/BoarMark';
import { DrawnTitle } from '@/widgets/Brand/Lettering';
import styles from './not-found.module.scss';

export const metadata: Metadata = { title: 'Такої сторінки немає' };

export default function NotFound() {
  return (
    <div className={styles.page}>
      <div className={styles.code} aria-hidden="true">
        <DrawnTitle lines={['4']} tint={1} className={styles.digit} />
        <BoarMark className={styles.boar} weight={9} painted />
        <DrawnTitle lines={['4']} tint={2} className={styles.digit} />
      </div>
      <div className={styles.text}>
        <h1>Такої сторінки немає</h1>
        <p>Перевірте адресу або почніть із головної.</p>
        <Link className={styles.home} href="/">
          На головну
        </Link>
      </div>
    </div>
  );
}
