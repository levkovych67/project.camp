// src/app/obraty/[value]/page.tsx
// Вибір путівки після кнопки «Обрати»: локація → дати → діти → контакти → підсумок.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { catalog, locationViews, today, upcomingShifts } from '@/server/repo';
import { BookingWizard } from '@/widgets/BookingWizard/BookingWizard';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ value: string }>; searchParams: Promise<{ l?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { value: slug } = await params;
  const value = catalog.values.find((v) => v.slug === slug);
  return { title: value ? `Обрати путівку «${value.title}»` : 'Обрати путівку' };
}

export default async function ChoosePage({ params, searchParams }: Props) {
  const [{ value: slug }, { l }] = await Promise.all([params, searchParams]);
  const value = catalog.values.find((v) => v.slug === slug);
  if (!value) notFound();
  const shifts = await upcomingShifts(value.locations);
  return (
    <BookingWizard
      value={value}
      locations={locationViews(value.locations)}
      shifts={shifts}
      pricing={catalog.pricing}
      today={today()}
      initialLocation={l && value.locations.includes(l) ? l : undefined}
      hasDemoShifts={shifts.some((s) => s.source === 'demo')}
    />
  );
}
