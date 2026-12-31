// src/server/repo.ts
// Серверне сховище MVP. Каталог (цінності, локації, заїзди, ціни, ФОПи) — JSON-файли в src/server/data:
// їх редагують руками, адмінпанелі в MVP немає (як оновлювати — docs/05-backend-i-fop.md).
// Заявки пишуться у var/bookings.json. Реквізити ФОПів із цього модуля в браузер не віддаються.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Booking, CampLocation, CampShift, CampValue, Catalog, Fop, LocationView, Pricing, ShiftView } from '@/entities/camp/types';
import { seatsLeft } from '@/entities/camp/logic';
import fops from './data/fops.json';
import locations from './data/locations.json';
import pricing from './data/pricing.json';
import shifts from './data/shifts.json';
import values from './data/values.json';

export const catalog: Catalog = {
  values: values as CampValue[],
  locations: locations as CampLocation[],
  shifts: shifts as CampShift[],
  pricing: pricing as Pricing,
};

const ROOT = process.cwd();
const BOOKINGS = path.join(ROOT, 'var', 'bookings.json');
const MODEL_CHOICES = path.join(ROOT, 'src', 'server', 'data', 'model-choices.json');

const readJson = async <T>(file: string, fallback: T): Promise<T> => {
  try {
    return JSON.parse(await readFile(file, 'utf8')) as T;
  } catch {
    return fallback;
  }
};
const writeJson = async (file: string, data: unknown): Promise<void> => {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
};

/** Сьогодні за київським часом, 'YYYY-MM-DD' */
export const today = (): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' }).format(new Date());

export const listBookings = (): Promise<Booking[]> => readJson<Booking[]>(BOOKINGS, []);

const takenBy = (bookings: Booking[], shiftId: string): number =>
  bookings.filter((b) => b.shift === shiftId && b.status !== 'cancelled').reduce((sum, b) => sum + b.children.length, 0);

export const takenSeats = async (shiftId: string): Promise<number> => takenBy(await listBookings(), shiftId);

// Запис заявок по черзі: дві одночасні заявки не перезапишуть одна одну й не продадуть останнє місце двічі
let queue: Promise<unknown> = Promise.resolve();
export const withBookingLock = <T>(job: () => Promise<T>): Promise<T> => {
  const run = queue.then(job, job);
  queue = run.catch(() => undefined);
  return run;
};
export const saveBooking = async (booking: Booking): Promise<void> => {
  await writeJson(BOOKINGS, [...(await listBookings()), booking]);
};

/** Майбутні заїзди з вільними місцями; за потреби — лише для вказаних локацій */
export const upcomingShifts = async (locationSlugs?: string[]): Promise<ShiftView[]> => {
  const bookings = await listBookings();
  const now = today();
  return catalog.shifts
    .filter((s) => s.start > now && (!locationSlugs || locationSlugs.includes(s.location)))
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((s) => ({ ...s, seatsLeft: seatsLeft(s.capacity, takenBy(bookings, s.id)) }));
};

export const locationView = ({ fopId: _fopId, ...view }: CampLocation): LocationView => view;
export const locationViews = (slugs?: string[]): LocationView[] =>
  (slugs ? slugs.map((slug) => catalog.locations.find((l) => l.slug === slug)) : catalog.locations)
    .filter((l): l is CampLocation => Boolean(l))
    .map(locationView);

/** Поле сцени будиночка — колір однієї з цінностей локації; черга за номером дає різні сусідні плитки */
export const locationStage = (slug: string): string => {
  const own = catalog.values.filter((v) => v.locations.includes(slug));
  return own[catalog.locations.findIndex((l) => l.slug === slug) % own.length].stage;
};

export const fopOf = (fopId: string): Fop | undefined => (fops as Fop[]).find((f) => f.id === fopId);

/** Закріплені варіанти 3D-моделей цінностей: { vilnist: 'bird', ... } */
export const readModelChoices = (): Promise<Record<string, string>> => readJson<Record<string, string>>(MODEL_CHOICES, {});
export const writeModelChoice = async (value: string, variant: string): Promise<Record<string, string>> => {
  const next = { ...(await readModelChoices()), [value]: variant };
  await writeJson(MODEL_CHOICES, next);
  return next;
};

/** Моделі вже обрано, тому панель вибору прихована всюди. Повернути її: MODEL_PICKER=1 */
export const pickerEnabled = (): boolean => process.env.MODEL_PICKER === '1';
