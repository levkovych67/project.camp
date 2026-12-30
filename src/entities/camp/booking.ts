// src/entities/camp/booking.ts
// Перевірка й складання заявки на заїзд. Чиста функція: каталог, зайняті місця, дата й номер приходять ззовні,
// тож однаково працює в API (src/app/api/bookings) і в тестах. Гроші рахує лише сервер за даними каталогу —
// суми з запиту ігноруються. ФОП береться з локації, клієнт його не передає.
import { ageOn, ageVerdict, isISODate, normalizePhone, quote, seatsLeft } from './logic.ts';
import type { Booking, BookingInput, Catalog } from './types.ts';

export type BookingContext = {
  /** Сьогодні, 'YYYY-MM-DD' */
  today: string;
  /** Мітка часу створення, ISO */
  now: string;
  number: string;
  /** Скільки місць на цьому заїзді вже зайнято дійсними заявками */
  taken: number;
};

export type BookingResult = { ok: true; booking: Booking } | { ok: false; errors: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const text = (value: unknown, max = 200): string => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export const buildBooking = (raw: unknown, catalog: Catalog, ctx: BookingContext): BookingResult => {
  const input = (raw ?? {}) as Partial<BookingInput>;
  const errors: Record<string, string> = {};

  const value = catalog.values.find((v) => v.slug === input.value);
  if (!value) errors.value = 'Оберіть путівку на головній сторінці.';

  const location = catalog.locations.find((l) => l.slug === input.location);
  if (!location) errors.location = 'Оберіть локацію.';
  else if (value && !value.locations.includes(location.slug)) {
    errors.location = `Локація «${location.name}» не входить у путівку «${value.title}».`;
  }

  const shift = catalog.shifts.find((s) => s.id === input.shift);
  if (!shift) errors.shift = 'Оберіть заїзд у календарі.';
  else if (location && shift.location !== location.slug) errors.shift = 'Цей заїзд проходить на іншій локації.';
  else if (shift.start <= ctx.today) errors.shift = 'Цей заїзд уже почався. Оберіть наступний.';

  const kids = Array.isArray(input.children) ? input.children : [];
  const max = catalog.pricing.maxChildren;
  if (kids.length < 1) errors.children = 'Додайте хоча б одну дитину.';
  else if (kids.length > max) errors.children = `В одній заявці — до ${max} дітей. Для більшої групи напишіть нам.`;
  else if (shift) {
    const free = seatsLeft(shift.capacity, ctx.taken);
    if (kids.length > free) {
      errors.children = free === 0 ? 'На цьому заїзді вже немає місць.' : `На цьому заїзді лишилось місць: ${free}.`;
    }
  }

  const children = kids.slice(0, max).map((kid, i) => {
    const name = text(kid?.name, 80);
    const birth = text(kid?.birth, 10);
    if (name.length < 2) errors[`children.${i}.name`] = "Вкажіть ім'я дитини.";
    if (!isISODate(birth) || birth > ctx.today) {
      errors[`children.${i}.birth`] = 'Вкажіть дату народження.';
      return { name, birth, age: 0, verdict: 'no' as const };
    }
    const start = shift?.start ?? ctx.today;
    const verdict = shift ? ageVerdict(birth, shift.start, shift.ages) : 'ok';
    if (shift && verdict === 'no') {
      errors[`children.${i}.birth`] =
        `Цей заїзд для ${shift.ages.min}–${shift.ages.max} років, а дитині на початок зміни буде ${ageOn(birth, start)}.`;
    }
    return { name, birth, age: ageOn(birth, start), verdict };
  });

  const parentName = text(input.parent?.name, 120);
  if (parentName.length < 2) errors['parent.name'] = "Вкажіть ваше ім'я.";
  const phone = normalizePhone(text(input.parent?.phone, 40));
  if (!phone) errors['parent.phone'] = 'Вкажіть номер у форматі +380 XX XXX XX XX.';
  const email = text(input.parent?.email, 120);
  if (email && !EMAIL.test(email)) errors['parent.email'] = 'Перевірте адресу пошти.';
  const telegram = text(input.parent?.telegram, 60);

  const transferCity = text(input.transferCity, 40) || 'self';
  const transfer = catalog.pricing.transfers.find((t) => t.city === transferCity);
  if (transferCity !== 'self' && !transfer) errors.transferCity = 'Оберіть місто трансферу зі списку.';

  if (Object.keys(errors).length || !value || !location || !shift || !phone) return { ok: false, errors };

  const comment = text(input.comment, 1000);
  return {
    ok: true,
    booking: {
      number: ctx.number,
      createdAt: ctx.now,
      status: 'new',
      value: value.slug,
      location: location.slug,
      shift: shift.id,
      start: shift.start,
      end: shift.end,
      ages: shift.ages,
      fopId: location.fopId,
      children,
      needsReview: children.some((c) => c.verdict === 'exception'),
      parent: { name: parentName, phone, ...(email && { email }), ...(telegram && { telegram }) },
      transferCity,
      ...(comment && { comment }),
      totals: quote({
        price: shift.price,
        deposit: shift.deposit,
        children: children.length,
        transferOneWay: transfer?.oneWay,
      }),
    },
  };
};
