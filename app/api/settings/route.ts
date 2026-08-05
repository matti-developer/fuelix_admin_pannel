import { NextResponse } from 'next/server';
import { getWorkspaceSettings, updateWorkspaceSettings } from '@/lib/db';

export async function GET() {
  try {
    const data = await getWorkspaceSettings();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const updated = await updateWorkspaceSettings(body);
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
