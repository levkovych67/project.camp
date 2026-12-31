// src/app/[page]/Questions.tsx
// Знаки питання фломастером для вечірнього фото. Полотно, чорнило й біла обводка — як у Doodle.
const MARKS = [
  { at: 'translate(6 6) rotate(-10) scale(1.15)', color: 'var(--color-marker-yellow)' },
  { at: 'translate(104 -14) rotate(8) scale(0.8)', color: 'var(--color-accent)' },
  { at: 'translate(172 22) rotate(-4) scale(0.62)', color: 'var(--color-marker-blue)' },
];
const MARK = 'M8 24 26 4 54 10 58 34 32 52 31 68M31 95 31 97';

export const Questions = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 220 140" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {(
      [
        ['var(--color-bg)', 42],
        ['var(--color-text)', 29],
        [null, 17],
      ] as const
    ).map(([ink, width]) => (
      <g key={width}>
        {MARKS.map((m) => (
          <path key={m.at} transform={m.at} d={MARK} stroke={ink ?? m.color} strokeWidth={width} />
        ))}
      </g>
    ))}
  </svg>
);
