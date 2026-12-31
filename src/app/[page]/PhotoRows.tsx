// src/app/[page]/PhotoRows.tsx
// Фото рядами впритул, як сітка профілю: у рядку всі кадри однієї висоти, пропорції не ріжуться.
// На телефоні перше фото на всю ширину, решта по два.
import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Photo } from '@/shared/brand/photos';
import styles from './PhotoRows.module.scss';

/** Скільки фото в рядках: перший рядок коротший, тому його кадри більші */
const ROWS: Record<number, number[]> = { 4: [2, 2], 5: [2, 3], 6: [3, 3] };

/** У парі вертикальне фото обрізається до 5:4: інакше ряд із двох кадрів займав би весь екран */
const ratioOf = ({ src }: Photo, count: number): number => (count === 2 ? Math.max(src.width / src.height, 1.25) : src.width / src.height);

export const PhotoRows = ({ photos }: { photos: Photo[] }) => {
  let from = 0;
  const rows = (ROWS[photos.length] ?? [photos.length]).map((size) => photos.slice(from, (from += size)));
  return (
    <div className={styles.rows} data-even={photos.length % 2 === 0}>
      {rows.map((row) => (
        <div key={row[0].alt} className={styles.row}>
          {row.map((photo) => (
            <div key={photo.alt} className={styles.tile} style={{ '--ratio': ratioOf(photo, photos.length) } as CSSProperties}>
              <Image src={photo.src} alt={photo.alt} placeholder="blur" unoptimized />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
