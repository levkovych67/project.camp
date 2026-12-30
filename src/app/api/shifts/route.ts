// src/app/api/shifts/route.ts
// Майбутні заїзди з вільними місцями. ?location=slug — лише однієї локації.
import { NextResponse } from 'next/server';
import { upcomingShifts } from '@/server/repo';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const location = new URL(request.url).searchParams.get('location');
  return NextResponse.json(await upcomingShifts(location ? [location] : undefined));
}
