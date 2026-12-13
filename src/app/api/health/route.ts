import { NextResponse } from 'next/server';
import { getStorageMode } from '@/lib/dataStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const storageMode = await getStorageMode();
    return NextResponse.json({
      ok: true,
      service: 'feedone-india-annseva',
      storageMode,
      vercel: process.env.VERCEL === '1',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Healthcheck error:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
