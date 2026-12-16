import { NextResponse } from 'next/server';
import { VIGIEAU_API, leesNiveau, maakRestrictie } from '@/lib/vigieau';

// Eén keer per uur verversen: een arrêté kan op elk moment veranderen.
const VERVERS = 3600;

export async function GET(request: Request) {
  const dept = new URL(request.url).searchParams.get('dept');
  if (!dept) {
    return NextResponse.json({ error: 'Parameter "dept" ontbreekt' }, { status: 400 });
  }

  try {
    const res = await fetch(VIGIEAU_API, {
      next: { revalidate: VERVERS },
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`VigiEau gaf status ${res.status}`);
    return NextResponse.json(maakRestrictie(leesNiveau(await res.json(), dept)));
  } catch (err) {
    console.error('waterrestricties:', err);
    return NextResponse.json(maakRestrictie('onbekend'), { headers: { 'Cache-Control': 'no-store' } });
  }
}
