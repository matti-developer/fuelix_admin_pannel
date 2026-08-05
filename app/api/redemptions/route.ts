import { NextResponse } from 'next/server';
import { getRedemptions, fulfillRedemption } from '@/lib/db';

export async function GET() {
  try {
    const data = await getRedemptions();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing redemption id' }, { status: 400 });
    }
    const updated = await fulfillRedemption(id);
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
