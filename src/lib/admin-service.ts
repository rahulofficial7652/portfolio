import { connectDB, isMongoConfigured } from '@/lib/db';
import { calculateReadingTime } from '@/lib/content-utils';
import { ensureInitialSeed, type SiteConfigDTO } from '@/lib/portfolio-service';
import { DEFAULT_SITE_CONFIG } from '@/lib/seed-data';
import { PostModel, type PostStatus, type PostType } from '@/models/Post';
import { ProjectModel, type ProjectStatus } from '@/models/Project';
import { SiteConfigModel } from '@/models/SiteConfig';

export type AdminProjectDTO = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  techStack: string[];
  liveDemoUrl: string;
  githubUrl: string;
  coverImage: string;
  aiHint: string;
  blogPostId: string | null;
  linkedPostTitle: string | null;
  linkedPostSlug: string | null;
  linkedPostStatus: PostStatus | null;
  isVisibleOnHome: boolean;
  isFeatured: boolean;
  displayOrder: number;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
};

export type AdminPostDTO = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageAlt: string;
  tags: string[];
  readingTime: number;
  type: PostType;
  projectId: string | null;
  linkedProjectTitle: string | null;
  status: PostStatus;
  isVisibleOnHome: boolean;
  seoTitle: string;
  seoDescription: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminOverviewDTO = {
  dbConfigured: boolean;
  dbConnected: boolean;
  counts: {
    publishedProjects: number;
    draftProjects: number;
    publishedPosts: number;
    draftPosts: number;
    caseStudies: number;
    blogPosts: number;
  };
  recentProjects: AdminProjectDTO[];
  recentPosts: AdminPostDTO[];
};

export async function listAdminProjects(): Promise<AdminProjectDTO[]> {
  await connectDB();
  await ensureInitialSeed();

  const docs = await ProjectModel.find()
    .sort({ displayOrder: 1, createdAt: -1 })
    .populate<{ blogPostId: { _id: unknown; title: string; slug: string; status: PostStatus } | null }>(
      'blogPostId',
      'title slug status'
    )
    .lean();

  return docs.map((doc) => ({
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    shortDescription: doc.shortDescription,
    techStack: doc.techStack ?? [],
    liveDemoUrl: doc.liveDemoUrl ?? '',
    githubUrl: doc.githubUrl ?? '',
    coverImage: doc.coverImage ?? '',
    aiHint: doc.aiHint ?? '',
    blogPostId: doc.blogPostId ? String(doc.blogPostId._id) : null,
    linkedPostTitle: doc.blogPostId?.title ?? null,
    linkedPostSlug: doc.blogPostId?.slug ?? null,
    linkedPostStatus: doc.blogPostId?.status ?? null,
    isVisibleOnHome: Boolean(doc.isVisibleOnHome),
    isFeatured: Boolean(doc.isFeatured),
    displayOrder: doc.displayOrder ?? 0,
    status: doc.status,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  }));
}

export async function listAdminPosts(filters?: {
  type?: PostType;
  status?: PostStatus;
}): Promise<AdminPostDTO[]> {
  await connectDB();
  await ensureInitialSeed();

  const query: Record<string, unknown> = {};
  if (filters?.type) query.type = filters.type;
  if (filters?.status) query.status = filters.status;

  const docs = await PostModel.find(query)
    .sort({ updatedAt: -1 })
    .populate<{ projectId: { _id: unknown; title: string } | null }>('projectId', 'title')
    .lean();

  return docs.map((doc) => ({
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt,
    content: doc.content,
    coverImage: doc.coverImage ?? '',
    coverImageAlt: doc.coverImageAlt ?? '',
    tags: doc.tags ?? [],
    readingTime: doc.readingTime ?? calculateReadingTime(doc.content),
    type: doc.type,
    projectId: doc.projectId ? String(doc.projectId._id) : null,
    linkedProjectTitle: doc.projectId?.title ?? null,
    status: doc.status,
    isVisibleOnHome: Boolean(doc.isVisibleOnHome),
    seoTitle: doc.seoTitle ?? '',
    seoDescription: doc.seoDescription ?? '',
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  }));
}

export async function getAdminPostById(id: string): Promise<AdminPostDTO | null> {
  await connectDB();
  const doc = await PostModel.findById(id)
    .populate<{ projectId: { _id: unknown; title: string } | null }>('projectId', 'title')
    .lean();

  if (!doc) return null;

  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt,
    content: doc.content,
    coverImage: doc.coverImage ?? '',
    coverImageAlt: doc.coverImageAlt ?? '',
    tags: doc.tags ?? [],
    readingTime: doc.readingTime ?? calculateReadingTime(doc.content),
    type: doc.type,
    projectId: doc.projectId ? String(doc.projectId._id) : null,
    linkedProjectTitle: doc.projectId?.title ?? null,
    status: doc.status,
    isVisibleOnHome: Boolean(doc.isVisibleOnHome),
    seoTitle: doc.seoTitle ?? '',
    seoDescription: doc.seoDescription ?? '',
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export async function getAdminSiteConfig(): Promise<SiteConfigDTO> {
  await connectDB();
  await ensureInitialSeed();
  const doc = await SiteConfigModel.findOneAndUpdate(
    { configKey: 'default' },
    { $setOnInsert: { ...DEFAULT_SITE_CONFIG, configKey: 'default' } },
    { new: true, upsert: true }
  ).lean();

  return {
    showProjectsSection: doc.showProjectsSection,
    showRecentPostsSection: doc.showRecentPostsSection,
    showSkillsSection: doc.showSkillsSection,
    showAchievementsSection: doc.showAchievementsSection,
    showContactSection: doc.showContactSection,
    maxHomeProjects: doc.maxHomeProjects,
    maxHomePosts: doc.maxHomePosts,
  };
}

export async function getAdminOverviewData(): Promise<AdminOverviewDTO> {
  if (!isMongoConfigured()) {
    return {
      dbConfigured: false,
      dbConnected: false,
      counts: {
        publishedProjects: 0,
        draftProjects: 0,
        publishedPosts: 0,
        draftPosts: 0,
        caseStudies: 0,
        blogPosts: 0,
      },
      recentProjects: [],
      recentPosts: [],
    };
  }

  try {
    await connectDB();
    await ensureInitialSeed();

    const [
      publishedProjects,
      draftProjects,
      publishedPosts,
      draftPosts,
      caseStudies,
      blogPosts,
      projects,
      posts,
    ] = await Promise.all([
      ProjectModel.countDocuments({ status: 'PUBLISHED' }),
      ProjectModel.countDocuments({ status: 'DRAFT' }),
      PostModel.countDocuments({ status: 'PUBLISHED' }),
      PostModel.countDocuments({ status: 'DRAFT' }),
      PostModel.countDocuments({ type: 'PROJECT_CASE_STUDY' }),
      PostModel.countDocuments({ type: 'BLOG' }),
      listAdminProjects(),
      listAdminPosts(),
    ]);

    return {
      dbConfigured: true,
      dbConnected: true,
      counts: {
        publishedProjects,
        draftProjects,
        publishedPosts,
        draftPosts,
        caseStudies,
        blogPosts,
      },
      recentProjects: projects.slice(0, 5),
      recentPosts: posts.slice(0, 5),
    };
  } catch (error) {
    console.error('[admin-service] Failed loading overview:', error);
    return {
      dbConfigured: true,
      dbConnected: false,
      counts: {
        publishedProjects: 0,
        draftProjects: 0,
        publishedPosts: 0,
        draftPosts: 0,
        caseStudies: 0,
        blogPosts: 0,
      },
      recentProjects: [],
      recentPosts: [],
    };
  }
}

/**
 * Synchronizes bidirectional relation from a Project to its linked Post.
 */
export async function syncProjectBlogRelation(
  projectId: string,
  nextBlogPostId: string | null
): Promise<string[]> {
  const affectedSlugs: string[] = [];

  // Unlink any posts previously pointing to this project (except the next one)
  const previouslyLinkedPosts = await PostModel.find({ projectId }).select('_id slug').lean();
  for (const prev of previouslyLinkedPosts) {
    if (String(prev._id) !== nextBlogPostId) {
      affectedSlugs.push(prev.slug);
      await PostModel.updateOne({ _id: prev._id }, { $set: { projectId: null } });
    }
  }

  if (nextBlogPostId) {
    // Clear any other project that previously pointed to this post
    await ProjectModel.updateMany(
      { _id: { $ne: projectId }, blogPostId: nextBlogPostId },
      { $set: { blogPostId: null } }
    );

    const linkedPost = await PostModel.findByIdAndUpdate(
      nextBlogPostId,
      { $set: { projectId } },
      { new: true }
    )
      .select('slug')
      .lean();

    if (linkedPost?.slug) {
      affectedSlugs.push(linkedPost.slug);
    }
  }

  return affectedSlugs;
}

/**
 * Synchronizes bidirectional relation from a Post to its linked Project.
 */
export async function syncPostProjectRelation(
  postId: string,
  nextProjectId: string | null
): Promise<void> {
  await ProjectModel.updateMany(
    { _id: { $ne: nextProjectId }, blogPostId: postId },
    { $set: { blogPostId: null } }
  );

  if (nextProjectId) {
    // Also clear stale projectId on any other post previously attached to that project
    await PostModel.updateMany(
      { _id: { $ne: postId }, projectId: nextProjectId },
      { $set: { projectId: null } }
    );
    await ProjectModel.findByIdAndUpdate(nextProjectId, { $set: { blogPostId: postId } });
  }
}
