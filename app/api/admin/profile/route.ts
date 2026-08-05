import { NextResponse } from 'next/server';
import { getAdminProfile, updateAdminProfile } from '@/lib/db';
import { getAdminFromSession } from '@/lib/security';

export async function GET() {
  try {
    const session = await getAdminFromSession();
    if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const data = await getAdminProfile(String(session.id));
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getAdminFromSession();
    if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    const updated = await updateAdminProfile(String(session.id), body);
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
