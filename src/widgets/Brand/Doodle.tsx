// src/widgets/Brand/Doodle.tsx
// Малюнок фломастером поверх фото — головний прийом стрічки табору. Полотно 300×400 збігається з плиткою 3:4,
// а сам малюнок навмисно виходить за її край. Під ним біла обводка, як у наліпки: без неї чорнило зникає на темних фото.
import type { ReactNode } from 'react';
import styles from './Doodle.module.scss';

const INK = 'var(--color-text)';
const star = (x: number, y: number, s: number, r = 0) => (
  <path
    transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
    d="M0-30 8-9 30-11 13 4 21 27 1 13-19 28-12 5-30-8-8-10Z"
    fill="var(--color-marker-yellow)"
    stroke={INK}
    strokeWidth={5 / s}
  />
);
const note = (x: number, y: number, s: number, color: string) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M9-2 11-44 40-50 38-9" stroke={INK} strokeWidth={6} />
    <path d="M9-2Q8 8-4 8-13 6-11-2-7-10 9-2ZM38-9Q37 1 25 1 16-1 18-9 22-17 38-9Z" fill={color} stroke={INK} strokeWidth={5} />
  </g>
);

const heart = (x: number, y: number, s: number, r: number) => (
  <path
    transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
    d="M1 22Q-24 4-23-9-20-23-8-20-1-17 0-9 5-22 14-20 25-16 23-4 19 9 1 22Z"
    fill="var(--color-accent)"
    stroke={INK}
    strokeWidth={5 / s}
  />
);

const DOODLES: Record<string, ReactNode> = {
  // Зірки, що розлітаються від кинутої сніжки
  vilnist: (
    <>
      {star(18, 34, 1.15, -12)}
      {star(150, 22, 0.6, 14)}
      {star(4, 176, 0.7, 20)}
    </>
  ),
  // Пісня біля ватри
  svidomist: (
    <>
      {note(172, 40, 1.15, 'var(--color-accent)')}
      {note(240, 104, 0.8, 'var(--color-marker-yellow)')}
      {note(240, 34, 0.7, 'var(--color-marker-blue)')}
    </>
  ),
  // Ранкове сонце над хребтом
  dukhovnist: (
    <g stroke={INK} strokeWidth={6} transform="translate(-26 0)">
      <path d="M262 22Q230 20 228 52 232 82 262 82 292 78 291 50 288 24 262 22Z" fill="var(--color-marker-yellow)" />
      <path d="M260 4 261-18M216 50 194 48M224 80 206 94M262 100 263 120M298 82 314 98M306 48 328 46M296 16 312 0M226 18 210 4" />
      <path d="M249 48 249 52M271 46 271 50M247 62Q260 74 274 60" strokeWidth={5} />
    </g>
  ),
  hearts: (
    <>
      {heart(262, 26, 1.3, 14)}
      {heart(214, 6, 0.75, -12)}
    </>
  ),
  // Блискавка: сказав — зробив
  proaktyvnist: (
    <g stroke={INK} strokeWidth={6}>
      <path d="M284-16 236 62 266 60 246 122 312 38 280 40 306-12Z" fill="var(--color-accent)" />
      <path d="M222 14 208 4M216 44 198 44M226 96 212 108" />
    </g>
  ),
};

export const Doodle = ({ kind, className }: { kind: string; className?: string }) => (
  <svg className={className} viewBox="0 0 300 400" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-sticker>
    <g className={styles.art} data-art>
      <g className={styles.halo}>{DOODLES[kind]}</g>
      {DOODLES[kind]}
    </g>
  </svg>
);
