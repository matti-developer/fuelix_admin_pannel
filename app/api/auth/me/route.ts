import { NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/security';
import { getAdminProfile } from '@/lib/db';

export async function GET() {
  const session = await getAdminFromSession();
  if (!session) {
    return NextResponse.json({ success: false, authenticated: false }, { status: 401 });
  }
  const profile = await getAdminProfile(String(session.id)).catch(() => null);
  return NextResponse.json({
    success: true,
    authenticated: true,
    data: profile || {
      id: String(session.id),
      name: session.name,
      email: session.email,
      role: session.role,
      avatar_initials: session.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    }
  });
}
