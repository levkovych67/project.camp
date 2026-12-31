// src/widgets/Brand/BoarMark.tsx
// Знак табору — вепр однією лінією, штрихи оригінального лого. Колір лінії береться з currentColor.
import { BOAR, BOAR_BOX, BOAR_SILHOUETTE, SNOUT_SHAPE, TUSK_LEFT, TUSK_RIGHT, inkPath } from '@/shared/brand/boar';

type Props = {
  className?: string;
  /** Товщина лінії в одиницях оригіналу: дрібному знаку потрібна товща */
  weight?: number;
  /** Розфарбований вепр; без цього лишається сама лінія, як на аватарі */
  painted?: boolean;
  /** Вепр поверх фото: приклеюється, коли до нього догортали */
  sticker?: boolean;
};

const LINES = Object.values(BOAR).map(inkPath);
const NOSTRILS = [BOAR.nostrilLeft, BOAR.nostrilLeftLine, BOAR.nostrilRight].map(inkPath);
const HEAD = `${inkPath(BOAR_SILHOUETTE)}Z`;
const PAD = 12;

export const BoarMark = ({ className, weight = 12, painted, sticker }: Props) => (
  <svg
    className={className}
    viewBox={`${-PAD} ${-PAD} ${BOAR_BOX.width + PAD * 2} ${BOAR_BOX.height + PAD * 2}`}
    fill="none"
    data-sticker={sticker}
    aria-hidden="true">
    {painted && <path d={HEAD} fill="var(--color-accent)" />}
    <g stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
      {LINES.map((d) => (
        <path key={d} d={d} />
      ))}
      {painted && (
        <>
          <path d={`${inkPath(TUSK_LEFT)}Z${inkPath(TUSK_RIGHT)}Z`} fill="var(--color-tusk)" />
          <path d={`${inkPath(SNOUT_SHAPE)}Z`} fill="var(--color-accent-pale)" />
          <path d={NOSTRILS.join('')} />
        </>
      )}
    </g>
  </svg>
);
