// src/app/obraty/[value]/page.tsx
// Вибір путівки після кнопки «Обрати»: локація → дати → діти → контакти → підсумок.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { catalog, locationViews, readModelChoices, today, upcomingShifts } from '@/server/repo';
import { PAGE_PHOTOS, VALUE_PHOTOS } from '@/shared/brand/photos';
import { placeCover } from '@/shared/brand/places';
import { BookingWizard } from '@/widgets/BookingWizard/BookingWizard';
import { variantOf } from '@/widgets/models/registry';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ value: string }>; searchParams: Promise<{ l?: string; s?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { value: slug } = await params;
  const value = catalog.values.find((v) => v.slug === slug);
  return { title: value ? `Обрати путівку «${value.title}»` : 'Обрати путівку' };
}

export default async function ChoosePage({ params, searchParams }: Props) {
  const [{ value: slug }, { l, s }] = await Promise.all([params, searchParams]);
  const value = catalog.values.find((v) => v.slug === slug);
  if (!value) notFound();
  const [shifts, choices] = await Promise.all([upcomingShifts(value.locations), readModelChoices()]);
  return (
    <BookingWizard
      value={value}
      model={variantOf(value.slug, choices[value.slug])}
      photo={VALUE_PHOTOS[value.slug]}
      donePhoto={PAGE_PHOTOS['pro-nas']}
      places={Object.fromEntries(value.locations.map((slug) => [slug, placeCover(slug)]))}
      locations={locationViews(value.locations)}
      shifts={shifts}
      pricing={catalog.pricing}
      today={today()}
      initialLocation={l && value.locations.includes(l) ? l : undefined}
      initialShift={shifts.find((x) => x.id === s && x.location === l && x.seatsLeft > 0)?.id}
      hasDemoShifts={shifts.some((s) => s.source === 'demo')}
    />
  );
}
