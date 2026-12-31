// src/widgets/Brand/Lettering.tsx
// Літери фломастером — як у дописах табору в Instagram: чорнильний контур, кожна літера свого кольору й трохи
// не в рядок. Літера — це скелет на полотні заввишки 100, проведений двічі: широкою чорнильною лінією та вужчою
// кольоровою поверх неї. Напис декоративний: справжній текст заголовка пише сторінка.

type Glyph = { d: string; w: number };

const GLYPHS: Record<string, Glyph> = {
  А: { d: 'M4 98 34 4 45 6 72 96M17 66 60 63', w: 76 },
  Б: { d: 'M60 5 11 8 8 96 40 95 64 84 62 60 40 49 11 52', w: 70 },
  В: { d: 'M9 97 10 5 42 4 60 16 56 38 36 48 12 50M36 48 62 58 64 82 42 95 9 97', w: 70 },
  Д: { d: 'M4 112 6 88 72 86 74 110M16 86 26 6 58 4 60 86', w: 78 },
  Є: { d: 'M64 18 42 3 18 16 7 52 18 86 42 97 66 82M10 51 48 48', w: 70 },
  И: { d: 'M10 4 8 96 60 8 62 97', w: 70 },
  І: { d: 'M10 4 8 97', w: 18 },
  К: { d: 'M10 4 8 97M62 4 14 52 66 97', w: 70 },
  Л: { d: 'M3 97 16 84 26 6 60 4 63 97', w: 70 },
  М: { d: 'M6 97 12 5 40 56 68 4 76 97', w: 82 },
  Н: { d: 'M10 4 8 97M62 5 60 96M10 52 60 47', w: 70 },
  О: { d: 'M40 4 14 18 7 54 18 86 42 97 64 82 70 46 60 16Z', w: 78 },
  П: { d: 'M7 98 10 6 64 3 66 97', w: 74 },
  Р: { d: 'M9 98 10 5 46 3 66 18 60 44 38 55 12 56', w: 72 },
  С: { d: 'M64 20 44 3 18 16 7 52 18 86 42 97 66 80', w: 70 },
  Т: { d: 'M3 9 72 4M38 8 36 97', w: 76 },
  У: { d: 'M5 5 36 56M68 4 36 58 16 97', w: 72 },
  Х: { d: 'M6 5 64 97M66 4 5 96', w: 72 },
  Ь: { d: 'M10 4 8 96 42 95 63 80 58 54 38 45 11 48', w: 70 },
};

const COLORS = ['var(--color-accent)', 'var(--color-marker-yellow)', 'var(--color-marker-blue)', 'var(--color-marker-violet)'];
// Нерівність руки: зсув, нахил і зріст літери беруться по колу, тож напис щоразу однаковий
const DROP = [0, 7, -5, 4, -2, 8, -6];
const TILT = [-4, 3, -2, 5, -5, 2, 4];
const GROW = [1, 0.92, 1.08, 0.96, 1.05, 0.9, 1.02];

const GAP = 25;
const LINE = 132;
const PAD = 22;

type Props = { lines: string[]; className?: string; /** Зсув кольору першої літери */ tint?: number };

export const Lettering = ({ lines, className, tint = 0 }: Props) => {
  let n = 0;
  let width = 0;
  const letters = lines.flatMap((line, row) => {
    let x = row * 20;
    return [...line.toUpperCase()].map((char) => {
      const glyph = GLYPHS[char];
      if (!glyph) throw new Error(`Літери «${char}» немає в наборі Lettering`);
      const i = n++;
      const grow = GROW[i % GROW.length];
      const at = { key: i, d: glyph.d, color: COLORS[(i + tint) % COLORS.length] };
      const move = `translate(${x} ${row * LINE + DROP[i % DROP.length]}) rotate(${TILT[i % TILT.length]} ${glyph.w / 2} 50) translate(0 ${50 - 50 * grow}) scale(1 ${grow})`;
      x += glyph.w + GAP;
      width = Math.max(width, x - GAP);
      return { ...at, move };
    });
  });
  return (
    <svg
      className={className}
      viewBox={`${-PAD + 6} ${-PAD} ${width + PAD * 2 - 6} ${(lines.length - 1) * LINE + 112 + PAD * 2}`}
      fill="none"
      strokeLinecap="square"
      strokeLinejoin="round"
      aria-hidden="true">
      {letters.map((l) => (
        <g key={l.key} transform={l.move}>
          <path d={l.d} stroke="var(--color-text)" strokeWidth={31} />
          <path d={l.d} stroke={l.color} strokeWidth={20} />
        </g>
      ))}
    </svg>
  );
};
