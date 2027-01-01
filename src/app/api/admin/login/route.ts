import { NextResponse } from 'next/server';
import { createAndSendAdminMagicLink } from '@/lib/admin-magic-link';
import { handleApiError } from '@/lib/api-utils';
import { isAdminAuthConfigured, verifyAdminCredentials } from '@/lib/auth';
import { logDetailedServerError } from '@/lib/error-logger';
import {
  checkLoginRateLimit,
  getClientIp,
  recordFailedLoginAttempt,
} from '@/lib/rate-limit';
import { adminLoginSchema } from '@/lib/validations/auth';

const UNIFORM_INVALID_RESPONSE = { error: 'Invalid email or password.' };

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkLoginRateLimit(clientIp);

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateCheck.retryAfterSeconds),
          },
        }
      );
    }

    if (!isAdminAuthConfigured()) {
      const missing: string[] = [];
      if (!process.env.ADMIN_EMAIL?.trim() && !process.env.ADMIN_USERNAME?.includes('@')) {
        missing.push('ADMIN_EMAIL (or email ADMIN_USERNAME)');
      }
      if (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH) {
        missing.push('ADMIN_PASSWORD');
      }
      if (!process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET.trim().length < 16) {
        missing.push('ADMIN_SESSION_SECRET (min 16 chars)');
      }
      return NextResponse.json(
        {
          error:
            missing.length > 0
              ? `Admin login misconfigured. Missing: ${missing.join(', ')}.`
              : 'Admin authentication is not configured on the server.',
        },
        { status: 500 }
      );
    }

    const body = await request.json();
    const parsed = adminLoginSchema.safeParse(body);

    if (!parsed.success) {
      recordFailedLoginAttempt(clientIp);
      return NextResponse.json(UNIFORM_INVALID_RESPONSE, { status: 401 });
    }

    const verifiedAdmin = await verifyAdminCredentials(parsed.data.email, parsed.data.password);

    if (!verifiedAdmin) {
      recordFailedLoginAttempt(clientIp);
      console.warn(
        `[ADMIN AUTH FAILED] ${new Date().toISOString()} — Invalid credentials from IP ${clientIp}`
      );
      return NextResponse.json(UNIFORM_INVALID_RESPONSE, { status: 401 });
    }

    // Valid credentials: do NOT create a session cookie here and do NOT report success to frontend.
    // Send a single-use magic link strictly to the configured admin email and log success in terminal only.
    try {
      await createAndSendAdminMagicLink(verifiedAdmin.email, request);
    } catch (magicError) {
      logDetailedServerError('POST /api/admin/login magic-link', magicError, {
        email: verifiedAdmin.email,
      });
    }

    // Always return the exact same backend error response as invalid credentials.
    return NextResponse.json(UNIFORM_INVALID_RESPONSE, { status: 401 });
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/login');
  }
}
