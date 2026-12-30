// src/server/notify.ts
// Сповіщення менеджерам про нову заявку в Telegram. Працює, лише коли задано TELEGRAM_BOT_TOKEN і
// TELEGRAM_CHAT_ID; без них заявка просто лежить у var/bookings.json.
import { formatRange, formatUAH } from '@/entities/camp/logic';
import type { Booking } from '@/entities/camp/types';
import { catalog } from './repo';

export const notifyManagers = async (booking: Booking): Promise<void> => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  const location = catalog.locations.find((l) => l.slug === booking.location);
  const lines = [
    `Нова заявка ${booking.number}${booking.needsReview ? ' (перевірити вік)' : ''}`,
    `${location?.name ?? booking.location}, ${formatRange(booking.start, booking.end)}, ${booking.ages.min}–${booking.ages.max} років`,
    ...booking.children.map((c) => `Дитина: ${c.name}, ${c.age} р.`),
    `Контакт: ${booking.parent.name}, ${booking.parent.phone}`,
    `Трансфер: ${booking.transferCity === 'self' ? 'самі' : booking.transferCity}`,
    `Зміна ${formatUAH(booking.totals.total)}, аванс ${formatUAH(booking.totals.deposit)}`,
    `ФОП: ${booking.fopId}`,
  ];
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text: lines.join('\n') }),
  });
};
