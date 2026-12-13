import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import { getAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const UPLOAD_DIR = path.join(process.cwd(), '.data', 'uploads');
const ALLOWED_MIME = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/svg+xml', 'svg'],
]);

function isCloudinaryConfigured(): boolean {
  const name = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();
  return Boolean(
    name &&
      key &&
      secret &&
      !name.includes('your_cloud_name') &&
      !key.includes('your_api_key') &&
      !secret.includes('your_api_secret')
  );
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const file = searchParams.get('file') || '';
    if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp|svg)$/.test(file)) {
      return NextResponse.json({ error: 'Invalid file' }, { status: 400 });
    }
    const fullPath = path.join(UPLOAD_DIR, file);
    if (!fs.existsSync(fullPath)) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const ext = path.extname(file).slice(1);
    const contentType =
      ext === 'svg' ? 'image/svg+xml' : ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
    const buffer = fs.readFileSync(fullPath);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('Upload GET error:', err);
    return NextResponse.json({ error: 'Failed to serve file' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: 'Admin authorization required' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required' }, { status: 400 });
    }

    const ext = ALLOWED_MIME.get(file.type);
    if (!ext) {
      return NextResponse.json(
        { error: 'Unsupported image type. Use JPG, PNG, WebP, or SVG.' },
        { status: 400 }
      );
    }

    const maxBytes = 3 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: 'Image size must be under 3MB' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (isCloudinaryConfigured()) {
      cloudinary.config({
        cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });

      const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;
      const result = await cloudinary.uploader.upload(base64, {
        folder: 'annseva-proofs',
      });
      return NextResponse.json({ success: true, url: result.secure_url });
    }

    // On Vercel serverless, filesystem is read-only/ephemeral across invocations;
    // return an inline data URL when Cloudinary isn't configured.
    if (process.env.VERCEL === '1') {
      if (file.size > 1.5 * 1024 * 1024) {
        return NextResponse.json(
          { error: 'Image must be under 1.5MB without Cloudinary configured' },
          { status: 400 }
        );
      }
      const dataUrl = `data:${file.type};base64,${buffer.toString('base64')}`;
      return NextResponse.json({ success: true, url: dataUrl });
    }

    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, filename), buffer);

    return NextResponse.json({
      success: true,
      url: `/api/upload?file=${filename}`,
    });
  } catch (err) {
    console.error('Upload POST error:', err);
    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
  }
}
