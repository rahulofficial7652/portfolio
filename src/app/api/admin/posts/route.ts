import { NextResponse } from 'next/server';
import { listAdminPosts, syncPostProjectRelation } from '@/lib/admin-service';
import { handleApiError } from '@/lib/api-utils';
import { requireAdminForApi } from '@/lib/auth';
import { calculateReadingTime, slugify } from '@/lib/content-utils';
import { connectDB } from '@/lib/db';
import { revalidatePublicRoutes } from '@/lib/revalidate';
import { postCreateSchema, postStatusSchema, postTypeSchema } from '@/lib/validations/post';
import { PostModel } from '@/models/Post';
import { ProjectModel } from '@/models/Project';

export async function GET(request: Request) {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    const { searchParams } = new URL(request.url);
    const rawType = searchParams.get('type');
    const rawStatus = searchParams.get('status');

    const type = rawType ? postTypeSchema.parse(rawType) : undefined;
    const status = rawStatus ? postStatusSchema.parse(rawStatus) : undefined;

    const posts = await listAdminPosts({ type, status });
    return NextResponse.json({ posts }, { status: 200 });
  } catch (error) {
    return handleApiError(error, 'GET /api/admin/posts');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();
    const body = await request.json();
    const parsed = postCreateSchema.parse(body);

    const slug = slugify(parsed.slug || parsed.title);
    if (!slug) {
      return NextResponse.json(
        { error: 'A valid slug could not be generated from the title.' },
        { status: 400 }
      );
    }

    if (parsed.projectId) {
      const projectExists = await ProjectModel.exists({ _id: parsed.projectId });
      if (!projectExists) {
        return NextResponse.json(
          { error: 'Referenced project was not found.' },
          { status: 404 }
        );
      }
    }

    const publishedAt =
      parsed.status === 'PUBLISHED'
        ? parsed.publishedAt
          ? new Date(parsed.publishedAt)
          : new Date()
        : parsed.publishedAt
        ? new Date(parsed.publishedAt)
        : null;

    const created = await PostModel.create({
      ...parsed,
      slug,
      projectId: parsed.projectId ?? null,
      seoTitle: parsed.seoTitle || parsed.title,
      seoDescription: parsed.seoDescription || parsed.excerpt,
      readingTime: calculateReadingTime(parsed.content),
      publishedAt,
    });

    await syncPostProjectRelation(created._id.toString(), parsed.projectId ?? null);
    revalidatePublicRoutes([created.slug]);

    return NextResponse.json(
      {
        post: {
          id: created._id.toString(),
          title: created.title,
          slug: created.slug,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/posts');
  }
}
