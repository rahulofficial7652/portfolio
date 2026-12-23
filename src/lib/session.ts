import { SignJWT } from 'jose/jwt/sign';
import { jwtVerify } from 'jose/jwt/verify';

export const ADMIN_SESSION_COOKIE = 'admin_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const JWT_ISSUER = 'portfolio-admin';
const JWT_AUDIENCE = 'portfolio-admin';

export type AdminSession = {
  email: string;
};

function getSessionSecretKey(): Uint8Array | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

export function getAdminSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  };
}

/**
 * Resolves the configured admin email in a runtime-agnostic way (Edge + Node).
 */
export function resolveConfiguredAdminEmail(): string | null {
  const email = process.env.ADMIN_EMAIL?.trim();
  if (email) {
    return email.toLowerCase();
  }

  const legacyUsername = process.env.ADMIN_USERNAME?.trim();
  if (legacyUsername && legacyUsername.includes('@')) {
    return legacyUsername.toLowerCase();
  }

  return null;
}

/**
 * Signs an HS256 JWT for the authenticated admin session.
 */
export async function signAdminSessionToken(email: string): Promise<string> {
  const key = getSessionSecretKey();
  if (!key) {
    throw new Error('ADMIN_SESSION_SECRET must be set (minimum 16 characters).');
  }

  return new SignJWT({ email: email.toLowerCase(), role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(key);
}

/**
 * Verifies an HS256 admin session JWT. Returns null if missing, expired, or invalid.
 */
export async function verifyAdminSessionToken(token: string | undefined): Promise<AdminSession | null> {
  if (!token) {
    return null;
  }

  const key = getSessionSecretKey();
  if (!key) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    if (payload.role !== 'admin' || typeof payload.email !== 'string' || !payload.email) {
      return null;
    }

    const configuredEmail = resolveConfiguredAdminEmail();
    if (!configuredEmail || payload.email.toLowerCase() !== configuredEmail) {
      return null;
    }

    return { email: payload.email.toLowerCase() };
  } catch {
    return null;
  }
}
