import { NextResponse } from 'next/server';
import {
  hashMagicToken,
  isValidMagicTokenFormat,
  resolveBaseOrigin,
} from '@/lib/admin-magic-link';
import { connectDB } from '@/lib/db';
import { logDetailedServerError } from '@/lib/error-logger';
import {
  ADMIN_SESSION_COOKIE,
  getAdminSessionCookieOptions,
  resolveConfiguredAdminEmail,
  signAdminSessionToken,
} from '@/lib/session';
import { AdminMagicTokenModel } from '@/models/AdminMagicToken';

export async function GET(request: Request) {
  const origin = resolveBaseOrigin(request);
  const adminUrl = new URL('/admin', origin);

  try {
    const { searchParams } = new URL(request.url);
    const rawToken = searchParams.get('token')?.trim() || '';

    if (!isValidMagicTokenFormat(rawToken)) {
      console.warn('[ADMIN AUTH] Magic link rejected: invalid token format.');
      return NextResponse.redirect(adminUrl);
    }

    await connectDB();
    const tokenHash = hashMagicToken(rawToken);

    // Atomically mark token as used so each link works strictly once
    const consumed = await AdminMagicTokenModel.findOneAndUpdate(
      {
        tokenHash,
        used: false,
        expiresAt: { $gt: new Date() },
      },
      { $set: { used: true } },
      { new: true }
    ).lean();

    if (!consumed) {
      console.warn('[ADMIN AUTH] Magic link rejected: invalid, expired, or already used.');
      return NextResponse.redirect(adminUrl);
    }

    const configuredEmail = resolveConfiguredAdminEmail();
    if (!configuredEmail || consumed.email.toLowerCase() !== configuredEmail) {
      console.warn('[ADMIN AUTH] Magic link rejected: email mismatch with current env.');
      return NextResponse.redirect(adminUrl);
    }

    const sessionJwt = await signAdminSessionToken(consumed.email);
    const response = NextResponse.redirect(adminUrl);
    response.cookies.set(ADMIN_SESSION_COOKIE, sessionJwt, getAdminSessionCookieOptions());

    console.log(
      `\n[ADMIN AUTH VERIFIED] ${new Date().toISOString()} — ` +
        `Magic link consumed for ${consumed.email}. Redirecting to /admin.\n`
    );

    return response;
  } catch (error) {
    logDetailedServerError('GET /api/admin/verify', error);
    return NextResponse.redirect(adminUrl);
  }
}
