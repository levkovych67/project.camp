// src/entities/camp/logic.ts
// Чиста доменна логіка табору: вік дитини, вільні місця, вартість, календар заїздів.
// Без React і без сервера — цей файл однаково імпортують клієнт, API і тести (node --test).
// Дати — рядки 'YYYY-MM-DD', рахуємо в UTC, щоб часовий пояс не зсував день.

export type AgeRange = { min: number; max: number };
export type ShiftSpan = { id: string; start: string; end: string };
export type AgeVerdict = 'ok' | 'exception' | 'no';

const DAY = 86_400_000;
const toUTC = (iso: string): number => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
const pad = (n: number): string => String(n).padStart(2, '0');
const toISO = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};

export const isISODate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && toISO(toUTC(value)) === value;

/** Повних років на дату `on` */
export const ageOn = (birth: string, on: string): number => {
  const [by, bm, bd] = birth.split('-').map(Number);
  const [oy, om, od] = on.split('-').map(Number);
  return oy - by - (om < bm || (om === bm && od < bd) ? 1 : 0);
};

/** Скільки днів діє виняток зі старого сайту: «13 виповнюється протягом двох місяців від початку зміни» */
export const AGE_EXCEPTION_DAYS = 62;

/** ok — вік у межах заїзду; exception — мінімальний вік настане за два місяці (вирішує менеджер); no — не підходить */
export const ageVerdict = (birth: string, shiftStart: string, ages: AgeRange): AgeVerdict => {
  const age = ageOn(birth, shiftStart);
  if (age >= ages.min && age <= ages.max) return 'ok';
  if (age === ages.min - 1 && ageOn(birth, toISO(toUTC(shiftStart) + AGE_EXCEPTION_DAYS * DAY)) >= ages.min) {
    return 'exception';
  }
  return 'no';
};

export const seatsLeft = (capacity: number, taken: number): number => Math.max(0, capacity - taken);

export type Quote = { total: number; deposit: number; remainder: number; transfer: number; grand: number };

/** Вартість заїзду: ціна й аванс — за кожну дитину, трансфер — в обидва боки за кожну дитину */
export const quote = (p: { price: number; deposit: number; children: number; transferOneWay?: number }): Quote => {
  const total = p.price * p.children;
  const deposit = p.deposit * p.children;
  const transfer = (p.transferOneWay ?? 0) * 2 * p.children;
  return { total, deposit, remainder: total - deposit, transfer, grand: total + transfer };
};

/** Тривалість заїзду в днях, перший і останній день включно */
export const shiftDays = (start: string, end: string): number => Math.round((toUTC(end) - toUTC(start)) / DAY) + 1;

/** Сітка місяця тижнями з понеділка; порожні клітинки — null. month: 1–12 */
export const monthGrid = (year: number, month: number): (string | null)[][] => {
  const first = Date.UTC(year, month - 1, 1);
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lead = (new Date(first).getUTCDay() + 6) % 7; // 0 — понеділок
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 0; d < days; d++) cells.push(toISO(first + d * DAY));
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
};

export const shiftOnDay = <S extends ShiftSpan>(shifts: S[], iso: string): S | undefined =>
  shifts.find((s) => s.start <= iso && iso <= s.end);

/** Місяці ('YYYY-MM'), у яких є хоч один день заїзду, за зростанням */
export const monthsWithShifts = (shifts: ShiftSpan[]): string[] => {
  const months = new Set<string>();
  for (const s of shifts) {
    months.add(s.start.slice(0, 7));
    months.add(s.end.slice(0, 7));
  }
  return [...months].sort();
};

const NBSP = '\u00a0';
export const formatUAH = (amount: number): string =>
  `${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)}${NBSP}₴`;

const MONTHS_GEN = [
  'січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
  'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня',
];
export const MONTHS_NOM = [
  'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
  'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень',
];

/** «4–10 січня 2027» або «29 березня – 4 квітня 2027» */
export const formatRange = (start: string, end: string): string => {
  const [sy, sm, sd] = start.split('-').map(Number);
  const [ey, em, ed] = end.split('-').map(Number);
  if (sy === ey && sm === em) return `${sd}–${ed} ${MONTHS_GEN[sm - 1]} ${ey}`;
  return `${sd} ${MONTHS_GEN[sm - 1]} – ${ed} ${MONTHS_GEN[em - 1]} ${ey}`;
};

/** Український мобільний у форматі +380XXXXXXXXX або null */
export const normalizePhone = (raw: string): string | null => {
  const digits = raw.replace(/\D/g, '');
  const tail = digits.startsWith('380') ? digits.slice(3) : digits.startsWith('0') ? digits.slice(1) : null;
  return tail && tail.length === 9 ? `+380${tail}` : null;
};

/** Словоформи: plural(4, ['локація', 'локації', 'локацій']) → 'локації' */
export const plural = (n: number, forms: [string, string, string]): string => {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b === 1) return forms[0];
  if (b >= 2 && b <= 4) return forms[1];
  return forms[2];
};
