import { NextResponse } from 'next/server';
import { getAdminSiteConfig } from '@/lib/admin-service';
import { handleApiError } from '@/lib/api-utils';
import { requireAdminForApi } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { revalidatePublicRoutes } from '@/lib/revalidate';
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

    const updated = await SiteConfigModel.findOneAndUpdate(
      { configKey: 'default' },
      { $set: parsed, $setOnInsert: { configKey: 'default' } },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    revalidatePublicRoutes();

    return NextResponse.json(
      {
        config: {
          showProjectsSection: updated.showProjectsSection,
          showRecentPostsSection: updated.showRecentPostsSection,
          showSkillsSection: updated.showSkillsSection,
          showAchievementsSection: updated.showAchievementsSection,
          showContactSection: updated.showContactSection,
          maxHomeProjects: updated.maxHomeProjects,
          maxHomePosts: updated.maxHomePosts,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'PUT /api/admin/settings');
  }
}

export async function PUT(request: Request) {
  return updateSettings(request);
}

export async function PATCH(request: Request) {
  return updateSettings(request);
}
