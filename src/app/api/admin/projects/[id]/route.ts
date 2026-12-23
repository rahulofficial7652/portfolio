import { NextResponse } from 'next/server';
import { syncProjectBlogRelation } from '@/lib/admin-service';
import { handleApiError, isValidObjectId } from '@/lib/api-utils';
import { requireAdminForApi } from '@/lib/auth';
import { slugify } from '@/lib/content-utils';
import { connectDB } from '@/lib/db';
import { revalidatePublicRoutes } from '@/lib/revalidate';
import { projectUpdateSchema } from '@/lib/validations/project';
import { PostModel } from '@/models/Post';
import { ProjectModel } from '@/models/Project';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
    }

    await connectDB();
    const project = await ProjectModel.findById(id).lean();
    if (!project) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    return NextResponse.json(
      {
        project: {
          ...project,
          id: String(project._id),
          blogPostId: project.blogPostId ? String(project.blogPostId) : null,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'GET /api/admin/projects/[id]');
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
    }

    await connectDB();
    const existing = await ProjectModel.findById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    const body = await request.json();
    const parsed = projectUpdateSchema.parse(body);

    const updateFields: Record<string, unknown> = { ...parsed };

    if (parsed.slug !== undefined || parsed.title !== undefined) {
      const nextSlugSource =
        parsed.slug !== undefined && parsed.slug.trim() !== ''
          ? parsed.slug
          : parsed.slug === ''
          ? parsed.title ?? existing.title
          : existing.slug;
      const computedSlug = slugify(nextSlugSource);
      if (!computedSlug) {
        return NextResponse.json(
          { error: 'A valid slug could not be generated.' },
          { status: 400 }
        );
      }
      updateFields.slug = computedSlug;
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

    const updated = await ProjectModel.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    const affectedSlugs: string[] = [];
    if (parsed.blogPostId !== undefined) {
      const syncedSlugs = await syncProjectBlogRelation(id, parsed.blogPostId ?? null);
      affectedSlugs.push(...syncedSlugs);
    } else if (updated.blogPostId) {
      const linked = await PostModel.findById(updated.blogPostId).select('slug').lean();
      if (linked?.slug) affectedSlugs.push(linked.slug);
    }

    revalidatePublicRoutes(affectedSlugs);

    return NextResponse.json(
      {
        project: {
          id: updated._id.toString(),
          title: updated.title,
          slug: updated.slug,
          status: updated.status,
          isVisibleOnHome: updated.isVisibleOnHome,
          isFeatured: updated.isFeatured,
          displayOrder: updated.displayOrder,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'PATCH /api/admin/projects/[id]');
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await ProjectModel.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    const linkedPosts = await PostModel.find({ projectId: id }).select('_id slug').lean();
    if (linkedPosts.length > 0) {
      await PostModel.updateMany({ projectId: id }, { $set: { projectId: null } });
    }

    revalidatePublicRoutes(linkedPosts.map((p) => p.slug));

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleApiError(error, 'DELETE /api/admin/projects/[id]');
  }
}
