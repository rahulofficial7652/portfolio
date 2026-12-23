import { connectDB, isMongoConfigured } from '@/lib/db';
import { calculateReadingTime } from '@/lib/content-utils';
import { DEFAULT_SITE_CONFIG, INITIAL_POSTS, INITIAL_PROJECTS } from '@/lib/seed-data';
import { PostModel, type PostType } from '@/models/Post';
import { ProjectModel } from '@/models/Project';
import { SiteConfigModel } from '@/models/SiteConfig';

export type SiteConfigDTO = {
  showProjectsSection: boolean;
  showRecentPostsSection: boolean;
  showSkillsSection: boolean;
  showAchievementsSection: boolean;
  showContactSection: boolean;
  maxHomeProjects: number;
  maxHomePosts: number;
};

export type PublicProjectDTO = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  techStack: string[];
  liveDemoUrl: string;
  githubUrl: string;
  coverImage: string;
  aiHint: string;
  isFeatured: boolean;
  displayOrder: number;
  linkedBlogSlug: string | null;
  linkedBlogTitle: string | null;
};

export type PublicPostSummaryDTO = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  coverImageAlt: string;
  tags: string[];
  readingTime: number;
  type: PostType;
  seoTitle: string;
  seoDescription: string;
  publishedAt: string | null;
  createdAt: string;
  linkedProject: {
    id: string;
    title: string;
    slug: string;
    liveDemoUrl: string;
    githubUrl: string;
  } | null;
};

export type PublicPostDTO = PublicPostSummaryDTO & {
  content: string;
};

/**
 * Seeds MongoDB exactly once when both Projects and Posts collections are empty
 * and SiteConfig.hasSeeded is false. Safe against concurrent requests.
 */
export async function ensureInitialSeed(): Promise<void> {
  if (!isMongoConfigured()) {
    return;
  }

  await connectDB();

  let config = await SiteConfigModel.findOne({ configKey: 'default' });
  if (!config) {
    config = await SiteConfigModel.findOneAndUpdate(
      { configKey: 'default' },
      { $setOnInsert: { ...DEFAULT_SITE_CONFIG, configKey: 'default', hasSeeded: false } },
      { new: true, upsert: true }
    );
  }

  if (config?.hasSeeded) {
    return;
  }

  // Atomically claim the seed lock so parallel cold starts do not double-insert.
  const claimed = await SiteConfigModel.findOneAndUpdate(
    { configKey: 'default', hasSeeded: false },
    { $set: { hasSeeded: true } },
    { new: true }
  );

  if (!claimed) {
    return;
  }

  const [existingProjectsCount, existingPostsCount] = await Promise.all([
    ProjectModel.countDocuments(),
    PostModel.countDocuments(),
  ]);

  if (existingProjectsCount > 0 || existingPostsCount > 0) {
    return;
  }

  const projectSlugToId = new Map<string, string>();

  for (const projectData of INITIAL_PROJECTS) {
    const created = await ProjectModel.create({
      title: projectData.title,
      slug: projectData.slug,
      shortDescription: projectData.shortDescription,
      techStack: projectData.techStack,
      liveDemoUrl: projectData.liveDemoUrl,
      githubUrl: projectData.githubUrl,
      coverImage: projectData.coverImage,
      aiHint: projectData.aiHint,
      isVisibleOnHome: projectData.isVisibleOnHome,
      isFeatured: projectData.isFeatured,
      displayOrder: projectData.displayOrder,
      status: projectData.status,
    });
    projectSlugToId.set(created.slug, created._id.toString());
  }

  for (const postData of INITIAL_POSTS) {
    const { linkedProjectSlug, ...docFields } = postData;
    const projectId = linkedProjectSlug ? projectSlugToId.get(linkedProjectSlug) ?? null : null;

    const createdPost = await PostModel.create({
      ...docFields,
      projectId,
      publishedAt: postData.publishedAt ? new Date(postData.publishedAt) : new Date(),
      readingTime: calculateReadingTime(postData.content),
    });

    if (projectId) {
      await ProjectModel.findByIdAndUpdate(projectId, {
        $set: { blogPostId: createdPost._id },
      });
    }
  }
}

function getFallbackProjects(): PublicProjectDTO[] {
  return INITIAL_PROJECTS.filter((p) => p.status === 'PUBLISHED' && p.isVisibleOnHome)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((project, index) => {
      const linkedPost = project.linkedPostSlug
        ? INITIAL_POSTS.find(
            (post) => post.slug === project.linkedPostSlug && post.status === 'PUBLISHED'
          )
        : undefined;

      return {
        id: `seed-project-${index + 1}`,
        title: project.title,
        slug: project.slug,
        shortDescription: project.shortDescription,
        techStack: project.techStack,
        liveDemoUrl: project.liveDemoUrl,
        githubUrl: project.githubUrl,
        coverImage: project.coverImage,
        aiHint: project.aiHint,
        isFeatured: project.isFeatured,
        displayOrder: project.displayOrder,
        linkedBlogSlug: linkedPost?.slug ?? null,
        linkedBlogTitle: linkedPost?.title ?? null,
      };
    });
}

function getFallbackPostSummaries(): PublicPostSummaryDTO[] {
  return INITIAL_POSTS.filter((p) => p.status === 'PUBLISHED')
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .map((post, index) => {
      const linkedProject = post.linkedProjectSlug
        ? INITIAL_PROJECTS.find(
            (proj) => proj.slug === post.linkedProjectSlug && proj.status === 'PUBLISHED'
          )
        : undefined;

      return {
        id: `seed-post-${index + 1}`,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        coverImage: post.coverImage,
        coverImageAlt: post.coverImageAlt,
        tags: post.tags,
        readingTime: calculateReadingTime(post.content),
        type: post.type,
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
        publishedAt: post.publishedAt,
        createdAt: post.publishedAt,
        linkedProject: linkedProject
          ? {
              id: `seed-project-${linkedProject.slug}`,
              title: linkedProject.title,
              slug: linkedProject.slug,
              liveDemoUrl: linkedProject.liveDemoUrl,
              githubUrl: linkedProject.githubUrl,
            }
          : null,
      };
    });
}

function getFallbackPostBySlug(slug: string): PublicPostDTO | null {
  const index = INITIAL_POSTS.findIndex((p) => p.status === 'PUBLISHED' && p.slug === slug);
  if (index === -1) return null;
  const post = INITIAL_POSTS[index];
  const summary = getFallbackPostSummaries().find((item) => item.slug === slug);
  if (!summary) return null;
  return {
    ...summary,
    content: post.content,
  };
}

export async function getSiteConfig(): Promise<SiteConfigDTO> {
  if (!isMongoConfigured()) {
    return DEFAULT_SITE_CONFIG;
  }

  try {
    await ensureInitialSeed();
    const config = await SiteConfigModel.findOne({ configKey: 'default' }).lean();
    if (!config) {
      return DEFAULT_SITE_CONFIG;
    }

    return {
      showProjectsSection: config.showProjectsSection,
      showRecentPostsSection: config.showRecentPostsSection,
      showSkillsSection: config.showSkillsSection,
      showAchievementsSection: config.showAchievementsSection,
      showContactSection: config.showContactSection,
      maxHomeProjects: config.maxHomeProjects,
      maxHomePosts: config.maxHomePosts,
    };
  } catch (error) {
    console.warn('[portfolio-service] Falling back to default site config:', error);
    return DEFAULT_SITE_CONFIG;
  }
}

export async function getHomePageData(): Promise<{
  config: SiteConfigDTO;
  projects: PublicProjectDTO[];
  recentPosts: PublicPostSummaryDTO[];
  usingFallback: boolean;
}> {
  if (!isMongoConfigured()) {
    return {
      config: DEFAULT_SITE_CONFIG,
      projects: getFallbackProjects().slice(0, DEFAULT_SITE_CONFIG.maxHomeProjects),
      recentPosts: getFallbackPostSummaries().slice(0, DEFAULT_SITE_CONFIG.maxHomePosts),
      usingFallback: true,
    };
  }

  try {
    await ensureInitialSeed();
    const configDoc = await SiteConfigModel.findOne({ configKey: 'default' }).lean();
    const config: SiteConfigDTO = configDoc
      ? {
          showProjectsSection: configDoc.showProjectsSection,
          showRecentPostsSection: configDoc.showRecentPostsSection,
          showSkillsSection: configDoc.showSkillsSection,
          showAchievementsSection: configDoc.showAchievementsSection,
          showContactSection: configDoc.showContactSection,
          maxHomeProjects: configDoc.maxHomeProjects,
          maxHomePosts: configDoc.maxHomePosts,
        }
      : DEFAULT_SITE_CONFIG;

    const [projectDocs, postDocs] = await Promise.all([
      config.showProjectsSection
        ? ProjectModel.find({ status: 'PUBLISHED', isVisibleOnHome: true })
            .sort({ displayOrder: 1, createdAt: -1 })
            .limit(config.maxHomeProjects)
            .populate<{ blogPostId: { _id: unknown; slug: string; title: string; status: string } | null }>(
              'blogPostId',
              'slug title status'
            )
            .lean()
        : Promise.resolve([]),
      config.showRecentPostsSection
        ? PostModel.find({ status: 'PUBLISHED', isVisibleOnHome: true })
            .select('-content')
            .sort({ publishedAt: -1, createdAt: -1 })
            .limit(config.maxHomePosts)
            .populate<{
              projectId: {
                _id: unknown;
                title: string;
                slug: string;
                liveDemoUrl: string;
                githubUrl: string;
                status: string;
              } | null;
            }>('projectId', 'title slug liveDemoUrl githubUrl status')
            .lean()
        : Promise.resolve([]),
    ]);

    const projects: PublicProjectDTO[] = projectDocs.map((project) => {
      const linked =
        project.blogPostId && project.blogPostId.status === 'PUBLISHED' ? project.blogPostId : null;

      return {
        id: String(project._id),
        title: project.title,
        slug: project.slug,
        shortDescription: project.shortDescription,
        techStack: project.techStack ?? [],
        liveDemoUrl: project.liveDemoUrl ?? '',
        githubUrl: project.githubUrl ?? '',
        coverImage: project.coverImage ?? '',
        aiHint: project.aiHint ?? '',
        isFeatured: Boolean(project.isFeatured),
        displayOrder: project.displayOrder ?? 0,
        linkedBlogSlug: linked?.slug ?? null,
        linkedBlogTitle: linked?.title ?? null,
      };
    });

    const recentPosts: PublicPostSummaryDTO[] = postDocs.map((post) => {
      const proj = post.projectId && post.projectId.status === 'PUBLISHED' ? post.projectId : null;

      return {
        id: String(post._id),
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        coverImage: post.coverImage ?? '',
        coverImageAlt: post.coverImageAlt ?? '',
        tags: post.tags ?? [],
        readingTime: post.readingTime ?? 1,
        type: post.type,
        seoTitle: post.seoTitle || post.title,
        seoDescription: post.seoDescription || post.excerpt,
        publishedAt: post.publishedAt ? new Date(post.publishedAt).toISOString() : null,
        createdAt: new Date(post.createdAt).toISOString(),
        linkedProject: proj
          ? {
              id: String(proj._id),
              title: proj.title,
              slug: proj.slug,
              liveDemoUrl: proj.liveDemoUrl ?? '',
              githubUrl: proj.githubUrl ?? '',
            }
          : null,
      };
    });

    return { config, projects, recentPosts, usingFallback: false };
  } catch (error) {
    console.warn('[portfolio-service] Database unavailable, using fallback data:', error);
    return {
      config: DEFAULT_SITE_CONFIG,
      projects: getFallbackProjects().slice(0, DEFAULT_SITE_CONFIG.maxHomeProjects),
      recentPosts: getFallbackPostSummaries().slice(0, DEFAULT_SITE_CONFIG.maxHomePosts),
      usingFallback: true,
    };
  }
}

export async function getPublishedPosts(filters?: {
  type?: PostType;
  tag?: string;
}): Promise<{ posts: PublicPostSummaryDTO[]; allTags: string[]; usingFallback: boolean }> {
  if (!isMongoConfigured()) {
    const all = getFallbackPostSummaries();
    const allTags = Array.from(new Set(all.flatMap((p) => p.tags))).sort();
    const filtered = all.filter((post) => {
      if (filters?.type && post.type !== filters.type) return false;
      if (
        filters?.tag &&
        !post.tags.some((t) => t.toLowerCase() === filters.tag?.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
    return { posts: filtered, allTags, usingFallback: true };
  }

  try {
    await ensureInitialSeed();
    const query: Record<string, unknown> = { status: 'PUBLISHED' };
    if (filters?.type) {
      query.type = filters.type;
    }
    if (filters?.tag) {
      query.tags = { $in: [new RegExp(`^${escapeRegExp(filters.tag)}$`, 'i')] };
    }

    const [postDocs, tagAggregation] = await Promise.all([
      PostModel.find(query)
        .select('-content')
        .sort({ publishedAt: -1, createdAt: -1 })
        .populate<{
          projectId: {
            _id: unknown;
            title: string;
            slug: string;
            liveDemoUrl: string;
            githubUrl: string;
            status: string;
          } | null;
        }>('projectId', 'title slug liveDemoUrl githubUrl status')
        .lean(),
      PostModel.distinct('tags', { status: 'PUBLISHED' }),
    ]);

    const posts: PublicPostSummaryDTO[] = postDocs.map((post) => {
      const proj = post.projectId && post.projectId.status === 'PUBLISHED' ? post.projectId : null;
      return {
        id: String(post._id),
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        coverImage: post.coverImage ?? '',
        coverImageAlt: post.coverImageAlt ?? '',
        tags: post.tags ?? [],
        readingTime: post.readingTime ?? 1,
        type: post.type,
        seoTitle: post.seoTitle || post.title,
        seoDescription: post.seoDescription || post.excerpt,
        publishedAt: post.publishedAt ? new Date(post.publishedAt).toISOString() : null,
        createdAt: new Date(post.createdAt).toISOString(),
        linkedProject: proj
          ? {
              id: String(proj._id),
              title: proj.title,
              slug: proj.slug,
              liveDemoUrl: proj.liveDemoUrl ?? '',
              githubUrl: proj.githubUrl ?? '',
            }
          : null,
      };
    });

    const allTags = (tagAggregation as string[]).filter(Boolean).sort();
    return { posts, allTags, usingFallback: false };
  } catch (error) {
    console.warn('[portfolio-service] Failed loading published posts, using fallback:', error);
    const all = getFallbackPostSummaries();
    return {
      posts: all,
      allTags: Array.from(new Set(all.flatMap((p) => p.tags))).sort(),
      usingFallback: true,
    };
  }
}

export async function getPublishedPostBySlug(slug: string): Promise<PublicPostDTO | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;

  if (!isMongoConfigured()) {
    return getFallbackPostBySlug(cleanSlug);
  }

  try {
    await ensureInitialSeed();
    const post = await PostModel.findOne({ slug: cleanSlug, status: 'PUBLISHED' })
      .populate<{
        projectId: {
          _id: unknown;
          title: string;
          slug: string;
          liveDemoUrl: string;
          githubUrl: string;
          status: string;
        } | null;
      }>('projectId', 'title slug liveDemoUrl githubUrl status')
      .lean();

    if (!post) {
      return null;
    }

    const proj = post.projectId && post.projectId.status === 'PUBLISHED' ? post.projectId : null;

    return {
      id: String(post._id),
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: post.coverImage ?? '',
      coverImageAlt: post.coverImageAlt ?? '',
      tags: post.tags ?? [],
      readingTime: post.readingTime ?? calculateReadingTime(post.content),
      type: post.type,
      seoTitle: post.seoTitle || post.title,
      seoDescription: post.seoDescription || post.excerpt,
      publishedAt: post.publishedAt ? new Date(post.publishedAt).toISOString() : null,
      createdAt: new Date(post.createdAt).toISOString(),
      linkedProject: proj
        ? {
            id: String(proj._id),
            title: proj.title,
            slug: proj.slug,
            liveDemoUrl: proj.liveDemoUrl ?? '',
            githubUrl: proj.githubUrl ?? '',
          }
        : null,
    };
  } catch (error) {
    console.warn('[portfolio-service] Failed loading post by slug, checking fallback:', error);
    return getFallbackPostBySlug(cleanSlug);
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
