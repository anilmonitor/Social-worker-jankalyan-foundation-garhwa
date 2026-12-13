import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminConfig,
  getAdminSession,
} from '@/lib/auth';
import { authenticateAdmin } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getAdminSession();
    const { email, usingDefaultPassword } = getAdminConfig();
    return NextResponse.json({
      authenticated: session.authenticated,
      email: session.email || null,
      role: session.role || null,
      demoHint:
        !session.authenticated && usingDefaultPassword && process.env.NODE_ENV !== 'production'
          ? { email, defaultPasswordActive: true }
          : null,
    });
  } catch (err) {
    console.error('Admin auth check error:', err);
    return NextResponse.json({ error: 'Authentication check failed' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = body.email?.trim() || '';
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const authResult = await authenticateAdmin(email, password);
    if (!authResult.authenticated || !authResult.email) {
      return NextResponse.json(
        { error: 'Invalid admin email or passcode' },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken(
      authResult.email,
      authResult.role || 'admin'
    );
    const response = NextResponse.json({
      success: true,
      email: authResult.email,
      role: authResult.role || 'admin',
    });

    const isHttps =
      req.headers.get('x-forwarded-proto') === 'https' || req.url.startsWith('https://');

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error('Admin login error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
