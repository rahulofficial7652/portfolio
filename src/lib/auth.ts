import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  getAdminSessionCookieOptions,
  resolveConfiguredAdminEmail,
  signAdminSessionToken,
  verifyAdminSessionToken,
  type AdminSession,
} from './session';

// Valid bcrypt hash used when email fails to avoid timing side channels.
const DUMMY_BCRYPT_HASH = '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

function constantTimeStringEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function looksLikeBcryptHash(value: string): boolean {
  return /^\$2[aby]\$\d{2}\$.{53}$/.test(value);
}

/**
 * Checks whether all required admin authentication environment variables are configured.
 */
export function isAdminAuthConfigured(): boolean {
  const hasEmail = Boolean(resolveConfiguredAdminEmail());
  const hasSecret = Boolean(process.env.ADMIN_SESSION_SECRET?.trim() && process.env.ADMIN_SESSION_SECRET.trim().length >= 16);
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const hasValidHash = Boolean(hash && looksLikeBcryptHash(hash));
  const hasDevPassword = process.env.NODE_ENV !== 'production' && Boolean(process.env.ADMIN_PASSWORD);

  return hasEmail && hasSecret && (hasValidHash || hasDevPassword);
}

/**
 * Verifies admin email and password against environment configuration using
 * bcrypt (production + dev) or constant-time comparison (dev fallback only).
 */
export async function verifyAdminCredentials(email: string, password: string): Promise<AdminSession | null> {
  const configuredEmail = resolveConfiguredAdminEmail();
  const normalizedInputEmail = email.trim().toLowerCase();

  if (!configuredEmail || !isAdminAuthConfigured()) {
    return null;
  }

  const emailMatches = constantTimeStringEqual(normalizedInputEmail, configuredEmail);
  const configuredHash = process.env.ADMIN_PASSWORD_HASH?.trim();

  let passwordMatches = false;

  if (configuredHash && looksLikeBcryptHash(configuredHash)) {
    passwordMatches = await bcrypt.compare(password, emailMatches ? configuredHash : DUMMY_BCRYPT_HASH);
  } else if (process.env.NODE_ENV !== 'production' && process.env.ADMIN_PASSWORD) {
    // Perform dummy bcrypt work on mismatched email, then constant-time compare in dev fallback.
    await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    passwordMatches = constantTimeStringEqual(password, process.env.ADMIN_PASSWORD);
  } else {
    await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    passwordMatches = false;
  }

  if (!emailMatches || !passwordMatches) {
    return null;
  }

  return { email: configuredEmail };
}

/**
 * Returns the verified admin session from cookies, or null if unauthenticated.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}

/**
 * Server-side session verification helper for Server Components and API routes.
 */
export async function requireAdmin(): Promise<AdminSession | null> {
  return getAdminSession();
}

/**
 * Convenience helper for API routes returning a clean 401 response if unauthorized.
 */
export async function requireAdminForApi(): Promise<
  { session: AdminSession; errorResponse?: never } | { session?: never; errorResponse: NextResponse }
> {
  const session = await requireAdmin();
  if (!session) {
    return {
      errorResponse: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }
  return { session };
}

/**
 * Issues a signed session cookie on the response cookie store.
 */
export async function setAdminSessionCookie(email: string): Promise<void> {
  const token = await signAdminSessionToken(email);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, getAdminSessionCookieOptions());
}

/**
 * Clears the admin session cookie.
 */
export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, '', {
    ...getAdminSessionCookieOptions(),
    maxAge: 0,
  });
}

export type { AdminSession };
