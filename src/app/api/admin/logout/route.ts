import { NextResponse } from 'next/server';
import { clearAdminSessionCookie, requireAdminForApi } from '@/lib/auth';
import { handleApiError } from '@/lib/api-utils';

export async function POST() {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) {
      return auth.errorResponse;
    }

    await clearAdminSessionCookie();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/logout');
  }
}
