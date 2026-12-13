import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { AdminRole } from '@/types';

export const ADMIN_COOKIE_NAME = 'annseva_admin_session';

const globalForAuth = globalThis as typeof globalThis & {
  ephemeralAdminSecret?: string;
};

function getRuntimeFallbackSecret(): string {
  if (!globalForAuth.ephemeralAdminSecret) {
    globalForAuth.ephemeralAdminSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForAuth.ephemeralAdminSecret;
}

export function getAdminConfig() {
  const email = (process.env.ADMIN_EMAIL || 'anilarangi6@gmail.com').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim() || '';
  const secret =
    process.env.ADMIN_SECRET?.trim() ||
    process.env.AUTH_SECRET?.trim() ||
    getRuntimeFallbackSecret();

  return { email, password, secret };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function signPayload(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

export function createAdminSessionToken(email: string, role: AdminRole = 'admin'): string {
  const { secret } = getAdminConfig();
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = Buffer.from(JSON.stringify({ email, role, exp })).toString('base64url');
  const sig = signPayload(payload, secret);
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): {
  valid: boolean;
  email?: string;
  role?: AdminRole;
} {
  if (!token) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };

  const [payload, sig] = parts;
  const { secret } = getAdminConfig();
  const expectedSig = signPayload(payload, secret);

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return { valid: false };
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return { valid: false };

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      role?: AdminRole;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) {
      return { valid: false };
    }
    return { valid: true, email: parsed.email, role: parsed.role || 'admin' };
  } catch {
    return { valid: false };
  }
}

export function verifyEnvSuperAdminCredentials(
  emailInput: string,
  passwordInput: string
): boolean {
  const { email, password } = getAdminConfig();
  if (!password) return false;
  const normalizedEmail = emailInput.trim().toLowerCase();

  const emailBuf = Buffer.from(normalizedEmail);
  const expectedEmailBuf = Buffer.from(email);
  const passBuf = Buffer.from(passwordInput);
  const expectedPassBuf = Buffer.from(password);

  const emailMatch =
    emailBuf.length === expectedEmailBuf.length &&
    crypto.timingSafeEqual(emailBuf, expectedEmailBuf);
  const passMatch =
    passBuf.length === expectedPassBuf.length &&
    crypto.timingSafeEqual(passBuf, expectedPassBuf);

  return emailMatch && passMatch;
}

export async function getAdminSession(): Promise<{
  authenticated: boolean;
  email?: string;
  role?: AdminRole;
}> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verified = verifyAdminSessionToken(token);
  return verified.valid
    ? { authenticated: true, email: verified.email, role: verified.role }
    : { authenticated: false };
}
