import { NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/db';
import { generateAdminToken, setAdminSessionCookie, sanitizeString } from '@/lib/security';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const cleanEmail = sanitizeString(email || '');
    const cleanPassword = sanitizeString(password || '');

    if (!cleanEmail || !cleanPassword) {
      return NextResponse.json({ success: false, error: 'Email and password are required' }, { status: 400 });
    }

    const admin = await authenticateAdmin(cleanEmail, cleanPassword);
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Invalid admin credentials' }, { status: 401 });
    }

    const token = generateAdminToken({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role
    });

    await setAdminSessionCookie(token);

    const { password_hash, ...profile } = admin;
    return NextResponse.json({ success: true, data: profile });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
