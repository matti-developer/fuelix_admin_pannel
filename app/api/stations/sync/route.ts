import { NextResponse } from 'next/server';
import { syncExternalStations } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { provider } = await request.json().catch(() => ({ provider: 'FuelWatch API' }));
    const result = await syncExternalStations(provider || 'FuelWatch API');
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
