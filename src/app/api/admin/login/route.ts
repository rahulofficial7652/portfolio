import { NextResponse } from 'next/server';
import {
  isAdminAuthConfigured,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from '@/lib/auth';
import { handleApiError } from '@/lib/api-utils';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  getClientIp,
  recordFailedLoginAttempt,
} from '@/lib/rate-limit';
import { adminLoginSchema } from '@/lib/validations/auth';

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
      return NextResponse.json(
        { error: 'Admin authentication is not configured on the server.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const parsed = adminLoginSchema.parse(body);

    const session = await verifyAdminCredentials(parsed.email, parsed.password);
    if (!session) {
      recordFailedLoginAttempt(clientIp);
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    clearLoginRateLimit(clientIp);
    await setAdminSessionCookie(session.email);

    return NextResponse.json({ ok: true, email: session.email }, { status: 200 });
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/login');
  }
}
