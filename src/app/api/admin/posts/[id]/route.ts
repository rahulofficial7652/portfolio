import { NextResponse } from 'next/server';
import { getAdminPostById, syncPostProjectRelation } from '@/lib/admin-service';
import { handleApiError, isValidObjectId } from '@/lib/api-utils';
import { requireAdminForApi } from '@/lib/auth';
import { calculateReadingTime, slugify } from '@/lib/content-utils';
import { connectDB } from '@/lib/db';
import { revalidatePublicRoutes } from '@/lib/revalidate';
import { postUpdateSchema } from '@/lib/validations/post';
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
      return NextResponse.json({ error: 'Invalid post ID.' }, { status: 400 });
    }

    const post = await getAdminPostById(id);
    if (!post) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    }

    return NextResponse.json({ post }, { status: 200 });
  } catch (error) {
    return handleApiError(error, 'GET /api/admin/posts/[id]');
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid post ID.' }, { status: 400 });
    }

    await connectDB();
    const existing = await PostModel.findById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    }

    const oldSlug = existing.slug;
    const body = await request.json();
    const parsed = postUpdateSchema.parse(body);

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

    if (parsed.content !== undefined) {
      updateFields.readingTime = calculateReadingTime(parsed.content);
    }

    if (parsed.status === 'PUBLISHED' && !existing.publishedAt && !parsed.publishedAt) {
      updateFields.publishedAt = new Date();
    } else if (parsed.publishedAt !== undefined) {
      updateFields.publishedAt = parsed.publishedAt ? new Date(parsed.publishedAt) : null;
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

    const updated = await PostModel.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    }

    if (parsed.projectId !== undefined) {
      await syncPostProjectRelation(id, parsed.projectId ?? null);
    }

    revalidatePublicRoutes([oldSlug, updated.slug]);

    return NextResponse.json(
      {
        post: {
          id: updated._id.toString(),
          title: updated.title,
          slug: updated.slug,
          status: updated.status,
          isVisibleOnHome: updated.isVisibleOnHome,
          readingTime: updated.readingTime,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error, 'PATCH /api/admin/posts/[id]');
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAdminForApi();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid post ID.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await PostModel.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
    }

    await ProjectModel.updateMany({ blogPostId: id }, { $set: { blogPostId: null } });
    revalidatePublicRoutes([deleted.slug]);

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleApiError(error, 'DELETE /api/admin/posts/[id]');
  }
}
