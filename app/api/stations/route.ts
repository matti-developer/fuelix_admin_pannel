import { NextResponse } from 'next/server';
import { getStations, addStation } from '@/lib/db';

export async function GET() {
  try {
    const data = await getStations();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.address || !Number.isFinite(Number(body.latitude)) || !Number.isFinite(Number(body.longitude))) {
      return NextResponse.json({ success: false, error: 'Name, address, latitude, and longitude are required' }, { status: 400 });
    }
    const created = await addStation(body);
    return NextResponse.json({ success: true, data: created });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
