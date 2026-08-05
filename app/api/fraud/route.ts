import { NextResponse } from 'next/server';
import { getRiskUsers, updateUserStatus } from '@/lib/db';

export async function GET() {
  try {
    const data = await getRiskUsers();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { id, status } = await request.json();
    if (!id || !status) {
      return NextResponse.json({ success: false, error: 'Missing user id or status' }, { status: 400 });
    }
    if (!['active', 'banned', 'whitelisted'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid user status' }, { status: 400 });
    }
    const updated = await updateUserStatus(id, status);
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
