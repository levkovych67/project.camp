// src/app/api/locations/route.ts
// Локації без серверних полів: прив'язка до ФОПа назовні не віддається.
import { NextResponse } from 'next/server';
import { locationViews } from '@/server/repo';

export async function GET() {
  return NextResponse.json(locationViews());
}
