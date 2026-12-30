// src/app/api/bookings/route.ts
// Приймає заявку на заїзд. Суми, вік, вільні місця й ФОП локації визначає сервер (entities/camp/booking.ts).
import { NextResponse } from 'next/server';
import { buildBooking } from '@/entities/camp/booking';
import { catalog, fopOf, saveBooking, takenSeats, today, withBookingLock } from '@/server/repo';
import { notifyManagers } from '@/server/notify';

export const dynamic = 'force-dynamic';

const makeNumber = (): string => {
  const date = today().slice(2).replaceAll('-', '');
  const tail = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
  return `PT-${date}-${tail}`;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { shift?: unknown } | null;
  if (!body) return NextResponse.json({ errors: { form: 'Не вдалося прочитати заявку. Оновіть сторінку й спробуйте ще раз.' } }, { status: 400 });

  const result = await withBookingLock(async () => {
    const taken = typeof body.shift === 'string' ? await takenSeats(body.shift) : 0;
    const built = buildBooking(body, catalog, { today: today(), now: new Date().toISOString(), number: makeNumber(), taken });
    if (built.ok) await saveBooking(built.booking);
    return built;
  });

  if (!result.ok) return NextResponse.json({ errors: result.errors }, { status: 422 });

  const { booking } = result;
  void notifyManagers(booking).catch(() => undefined);
  const fop = fopOf(booking.fopId);
  return NextResponse.json(
    {
      number: booking.number,
      totals: booking.totals,
      needsReview: booking.needsReview,
      // Назву отримувача показуємо, лише коли реквізити ФОПа локації внесені; самі реквізити надсилає менеджер
      payee: fop?.status === 'ready' ? fop.name : null,
    },
    { status: 201 }
  );
}
