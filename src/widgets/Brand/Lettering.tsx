// src/widgets/Brand/Lettering.tsx
// Літери фломастером — як у дописах табору в Instagram: чорнильний контур, кожна літера свого кольору й трохи
// не в рядок. Літера — це скелет на полотні заввишки 100, проведений двічі: широкою чорнильною лінією та вужчою
// кольоровою поверх неї. Напис декоративний: справжній текст заголовка пише сторінка.

type Glyph = { d: string; w: number };

const GLYPHS: Record<string, Glyph> = {
  А: { d: 'M4 98 34 4 45 6 72 96M17 66 60 63', w: 76 },
  Б: { d: 'M60 5 11 8 8 96 40 95 64 84 62 60 40 49 11 52', w: 70 },
  В: { d: 'M9 97 10 5 42 4 60 16 56 38 36 48 12 50M36 48 62 58 64 82 42 95 9 97', w: 70 },
  Г: { d: 'M9 98 11 6 62 3', w: 64 },
  Ґ: { d: 'M9 98 11 10 58 8 60 -14', w: 64 },
  Д: { d: 'M4 112 6 88 72 86 74 110M16 86 26 6 58 4 60 86', w: 78 },
  Е: { d: 'M62 4 11 7 8 96 64 93M10 51 52 48', w: 68 },
  Є: { d: 'M64 18 42 3 18 16 7 52 18 86 42 97 66 82M10 51 48 48', w: 70 },
  Ж: { d: 'M48 3 46 97M8 6 46 52 5 96M88 4 47 52 92 95', w: 96 },
  З: { d: 'M8 18 30 3 56 14 54 36 28 48 60 58 62 80 40 97 7 84', w: 70 },
  И: { d: 'M10 4 8 96 60 8 62 97', w: 70 },
  Й: { d: 'M10 14 8 96 60 18 62 97M24 -8 36 0 50 -9', w: 70 },
  І: { d: 'M10 4 8 97', w: 18 },
  Ї: { d: 'M23 28 21 97M2 -6 2 -5M44 -8 44 -7', w: 46 },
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
  Ф: { d: 'M43 1 41 98M42 17 14 22 4 43 14 65 42 70 72 64 82 42 72 21 42 17', w: 86 },
  Х: { d: 'M6 5 64 97M66 4 5 96', w: 72 },
  Ц: { d: 'M10 4 8 95 72 93 73 112M58 5 56 93', w: 78 },
  Ч: { d: 'M8 4 10 44 28 56 58 50M60 3 58 97', w: 68 },
  Ш: { d: 'M10 4 8 95 88 93 90 4M49 5 48 93', w: 98 },
  Щ: { d: 'M10 4 8 95 88 93 90 4M49 5 48 93M88 93 104 92 105 112', w: 110 },
  Ь: { d: 'M10 4 8 96 42 95 63 80 58 54 38 45 11 48', w: 70 },
  Ю: { d: 'M10 4 8 97M10 50 34 49M66 4 42 18 34 52 44 86 66 97 90 80 94 46 84 16Z', w: 100 },
  Я: { d: 'M62 97 60 4 28 7 10 24 16 44 34 54 60 52M34 54 6 97', w: 70 },
  "'": { d: 'M10 2 7 24', w: 16 },
  ',': { d: 'M10 88 4 112', w: 16 },
  '-': { d: 'M6 54 40 51', w: 46 },
  0: { d: 'M38 4 14 18 7 54 18 86 40 97 62 82 68 46 58 16Z', w: 74 },
  1: { d: 'M6 24 30 4 28 97', w: 36 },
  2: { d: 'M8 22 28 4 54 10 58 34 8 95 64 92', w: 70 },
  3: { d: 'M8 12 56 5 32 42 58 54 62 78 40 97 8 86', w: 68 },
  4: { d: 'M44 97 46 4 6 66 70 62', w: 74 },
  5: { d: 'M58 5 16 7 12 46 44 42 64 62 58 86 36 97 8 88', w: 70 },
  6: { d: 'M56 5 24 24 8 60 18 88 42 97 64 82 60 56 38 46 10 60', w: 70 },
  7: { d: 'M6 8 64 4 26 97', w: 68 },
  8: { d: 'M34 48 12 34 16 10 40 3 58 16 54 38 34 48 10 62 10 86 36 97 60 86 62 62 34 48', w: 70 },
  9: { d: 'M62 38 36 54 10 44 8 16 34 3 58 12 62 38 50 74 18 97', w: 70 },
};

const COLORS = ['var(--color-accent)', 'var(--color-marker-yellow)', 'var(--color-marker-blue)', 'var(--color-marker-violet)'];
// Літера кольору самого поля зникла б, лишивши тонкий контур: на своєму полі її місце займає біла
const FIELD_INK: Record<string, string> = { '#FFC53D': COLORS[1], '#1FAEBD': COLORS[2], '#9165F7': COLORS[3] };
// Нерівність руки: зсув, нахил і зріст літери беруться по колу, тож напис щоразу однаковий
const DROP = [0, 7, -5, 4, -2, 8, -6];
const TILT = [-4, 3, -2, 5, -5, 2, 4];
const GROW = [1, 0.92, 1.08, 0.96, 1.05, 0.9, 1.02];

const GAP = 25;
const SPACE = 40;
const LINE = 132;
const PAD = 22;

type Props = { lines: string[]; className?: string; /** Зсув кольору першої літери */ tint?: number; /** Колір поля під написом (stage цінності) */ on?: string };

const Lettering = ({ lines, className, tint = 0, on }: Props) => {
  const colors = COLORS.map((c) => (on && c === FIELD_INK[on] ? 'var(--ground)' : c));
  let n = 0;
  let width = 0;
  const letters = lines.flatMap((line, row) => {
    let x = row * 20;
    return [...line.toUpperCase()].flatMap((char) => {
      if (char === ' ') {
        x += SPACE;
        return [];
      }
      const glyph = GLYPHS[char];
      if (!glyph) throw new Error(`Літери «${char}» немає в наборі Lettering`);
      const i = n++;
      const grow = GROW[i % GROW.length];
      const at = { key: i, d: glyph.d, color: colors[(i + tint) % colors.length] };
      const move = `translate(${x} ${row * LINE + DROP[i % DROP.length]}) rotate(${TILT[i % TILT.length]} ${glyph.w / 2} 50) translate(0 ${50 - 50 * grow}) scale(1 ${grow})`;
      x += glyph.w + GAP;
      width = Math.max(width, x - GAP);
      return [{ ...at, move }];
    });
  });
  return (
    <svg
      className={className}
      viewBox={`${-PAD + 6} ${-PAD} ${width + PAD * 2 - 6} ${(lines.length - 1) * LINE + 112 + PAD * 2}`}
      fill="none"
      strokeLinecap="square"
      strokeLinejoin="round"
      // Хвости Ц, Щ, коми та дашки Й, Ї, Ґ трохи виходять за полотно
      overflow="visible"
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

type TitleProps = Props & { /** Заголовок для читачів екрана, якщо він довший за намальований */ text?: string };

/** Вміст мальованого заголовка. Якщо в назві є літера, якої ще не намалювали, лишається звичайний текст */
export const DrawnTitle = ({ lines, text = lines.join(' '), ...drawing }: TitleProps) => {
  const drawn = [...lines.join('').toUpperCase()].every((char) => char === ' ' || char in GLYPHS);
  if (!drawn) return text;
  return (
    <>
      <Lettering lines={lines} {...drawing} />
      <span className="visually-hidden">{text}</span>
    </>
  );
};
