// src/app/api/dev/model-choice/route.ts
// Закріплює обраний варіант 3D-моделі цінності у src/server/data/model-choices.json. Лише локально.
import { NextResponse } from 'next/server';
import { pickerEnabled, readModelChoices, writeModelChoice } from '@/server/repo';
import { VALUE_MODELS } from '@/widgets/models/registry';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await readModelChoices());
}

export async function POST(request: Request) {
  if (!pickerEnabled()) return NextResponse.json({ error: 'Вибір моделей вимкнено.' }, { status: 403 });
  const body = (await request.json().catch(() => null)) as { value?: string; variant?: string } | null;
  const variants = body?.value ? VALUE_MODELS[body.value] : undefined;
  if (!body?.value || !variants?.some((v) => v.key === body.variant)) {
    return NextResponse.json({ error: 'Невідома цінність або варіант моделі.' }, { status: 422 });
  }
  return NextResponse.json(await writeModelChoice(body.value, body.variant as string));
}
