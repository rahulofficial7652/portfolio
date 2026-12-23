import { NextResponse } from 'next/server';
import { getAdminSiteConfig } from '@/lib/admin-service';
import { handleApiError } from '@/lib/api-utils';
import { requireAdminForApi } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { mapSiteConfigDoc } from '@/lib/portfolio-service';
import { revalidatePublicRoutes } from '@/lib/revalidate';
import { DEFAULT_SITE_CONFIG } from '@/lib/seed-data';
import { siteConfigUpdateSchema } from '@/lib/validations/settings';
import { SiteConfigModel } from '@/models/SiteConfig';

export async function GET() {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    const config = await getAdminSiteConfig();
    return NextResponse.json({ config }, { status: 200 });
  } catch (error) {
    return handleApiError(error, 'GET /api/admin/settings');
  }
}

async function updateSettings(request: Request) {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();
    const body = await request.json();
    const parsed = siteConfigUpdateSchema.parse(body);

    const setOnInsert: Record<string, unknown> = {
      ...DEFAULT_SITE_CONFIG,
      configKey: 'default',
      hasSeeded: true,
    };
    // Avoid MongoDB conflict when a field is in both $set and $setOnInsert
    for (const key of Object.keys(parsed)) {
      delete setOnInsert[key];
    }

    const updated = await SiteConfigModel.findOneAndUpdate(
      { configKey: 'default' },
      { $set: parsed, $setOnInsert: setOnInsert },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    revalidatePublicRoutes();

    return NextResponse.json({ config: mapSiteConfigDoc(updated) }, { status: 200 });
  } catch (error) {
    return handleApiError(error, 'PATCH /api/admin/settings');
  }
}

export async function PUT(request: Request) {
  return updateSettings(request);
}

export async function PATCH(request: Request) {
  return updateSettings(request);
}
