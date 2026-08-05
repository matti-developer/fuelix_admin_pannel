import { NextResponse } from 'next/server';
import { getSubmissions, updateSubmissionStatus } from '@/lib/db';
import { getAdminFromSession } from '@/lib/security';

export async function GET() {
  try {
    const data = await getSubmissions();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { id, status } = await request.json();
    if (!id || !status) {
      return NextResponse.json({ success: false, error: 'Missing id or status' }, { status: 400 });
    }
    const session = await getAdminFromSession();
    if (!session) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const normalizedStatus = status === 'Approved' ? 'verified' : status.toLowerCase();
    if (!['verified', 'rejected'].includes(normalizedStatus)) {
      return NextResponse.json({ success: false, error: 'Invalid moderation status' }, { status: 400 });
    }
    const updated = await updateSubmissionStatus(id, normalizedStatus, String(session.id));
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
