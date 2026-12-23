import { NextResponse } from 'next/server';
import { listAdminProjects, syncProjectBlogRelation } from '@/lib/admin-service';
import { handleApiError } from '@/lib/api-utils';
import { requireAdminForApi } from '@/lib/auth';
import { slugify } from '@/lib/content-utils';
import { connectDB } from '@/lib/db';
import { revalidatePublicRoutes } from '@/lib/revalidate';
import { projectCreateSchema } from '@/lib/validations/project';
import { PostModel } from '@/models/Post';
import { ProjectModel } from '@/models/Project';

export async function GET() {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    const projects = await listAdminProjects();
    return NextResponse.json({ projects }, { status: 200 });
  } catch (error) {
    return handleApiError(error, 'GET /api/admin/projects');
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();
    const body = await request.json();
    const parsed = projectCreateSchema.parse(body);

    const slug = slugify(parsed.slug || parsed.title);
    if (!slug) {
      return NextResponse.json(
        { error: 'A valid slug could not be generated from the title.' },
        { status: 400 }
      );
    }

    if (parsed.blogPostId) {
      const postExists = await PostModel.exists({ _id: parsed.blogPostId });
      if (!postExists) {
        return NextResponse.json(
          { error: 'Linked blog post was not found.' },
          { status: 404 }
        );
      }
    }

    const created = await ProjectModel.create({
      ...parsed,
      slug,
      blogPostId: parsed.blogPostId ?? null,
    });

    const affectedSlugs = await syncProjectBlogRelation(
      created._id.toString(),
      parsed.blogPostId ?? null
    );

    revalidatePublicRoutes(affectedSlugs);

    return NextResponse.json(
      {
        project: {
          id: created._id.toString(),
          title: created.title,
          slug: created.slug,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/projects');
  }
}
