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

function constantTimeStringEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function looksLikeBcryptHash(value: string): boolean {
  return /^\$2[aby]\$\d{2}\$.{53}$/.test(value);
}

function getConfiguredPassword(): string | null {
  const plain = process.env.ADMIN_PASSWORD;
  if (plain && plain.length > 0) {
    return plain;
  }

  const hashOrPlain = process.env.ADMIN_PASSWORD_HASH;
  if (hashOrPlain && hashOrPlain.length > 0) {
    return hashOrPlain;
  }

  return null;
}

/**
 * Checks whether all required admin authentication environment variables are configured.
 */
export function isAdminAuthConfigured(): boolean {
  const hasEmail = Boolean(resolveConfiguredAdminEmail());
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  const hasSecret = Boolean(secret && secret.length >= 16);
  const hasPassword = Boolean(getConfiguredPassword());

  return hasEmail && hasSecret && hasPassword;
}

/**
 * Verifies admin email and password against .env using constant-time comparison
 * for plain-text passwords (or bcrypt.compare if a bcrypt hash is configured).
 */
export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<AdminSession | null> {
  const configuredEmail = resolveConfiguredAdminEmail();
  const configuredPassword = getConfiguredPassword();
  const normalizedInputEmail = email.trim().toLowerCase();

  if (!configuredEmail || !configuredPassword || !isAdminAuthConfigured()) {
    return null;
  }

  const emailMatches = constantTimeStringEqual(normalizedInputEmail, configuredEmail);
  const passwordMatches = looksLikeBcryptHash(configuredPassword)
    ? await bcrypt.compare(password, configuredPassword)
    : constantTimeStringEqual(password, configuredPassword);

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
  | { session: AdminSession; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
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
