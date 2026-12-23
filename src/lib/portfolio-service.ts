import { connectDB, isMongoConfigured } from '@/lib/db';
import { calculateReadingTime } from '@/lib/content-utils';
import { DEFAULT_SITE_CONFIG, type DefaultSiteConfig } from '@/lib/seed-data';
import { PostModel, type PostType } from '@/models/Post';
import { ProjectModel } from '@/models/Project';
import { SiteConfigModel } from '@/models/SiteConfig';

export type SiteConfigDTO = DefaultSiteConfig;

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

type HomePageData = {
  config: SiteConfigDTO;
  projects: PublicProjectDTO[];
  recentPosts: PublicPostSummaryDTO[];
};

const CACHE_TTL_MS = 60_000;

declare global {
  // eslint-disable-next-line no-var
  var _siteConfigEnsured: boolean | undefined;
  // eslint-disable-next-line no-var
  var _siteConfigCache: { value: SiteConfigDTO; expiresAt: number } | undefined;
  // eslint-disable-next-line no-var
  var _homeDataCache: { value: HomePageData; expiresAt: number } | undefined;
  // eslint-disable-next-line no-var
  var _postsListCache:
    | Map<string, { value: { posts: PublicPostSummaryDTO[]; allTags: string[] }; expiresAt: number }>
    | undefined;
}

export function invalidateSiteConfigCache(): void {
  globalThis._siteConfigCache = undefined;
  globalThis._homeDataCache = undefined;
  globalThis._postsListCache?.clear();
}

export function mapSiteConfigDoc(doc: Partial<SiteConfigDTO> | null | undefined): SiteConfigDTO {
  if (!doc) {
    return DEFAULT_SITE_CONFIG;
  }

  return {
    showProjectsSection: doc.showProjectsSection ?? DEFAULT_SITE_CONFIG.showProjectsSection,
    showRecentPostsSection: doc.showRecentPostsSection ?? DEFAULT_SITE_CONFIG.showRecentPostsSection,
    showSkillsSection: doc.showSkillsSection ?? DEFAULT_SITE_CONFIG.showSkillsSection,
    showAchievementsSection: doc.showAchievementsSection ?? DEFAULT_SITE_CONFIG.showAchievementsSection,
    showContactSection: doc.showContactSection ?? DEFAULT_SITE_CONFIG.showContactSection,
    maxHomeProjects: doc.maxHomeProjects ?? DEFAULT_SITE_CONFIG.maxHomeProjects,
    maxHomePosts: doc.maxHomePosts ?? DEFAULT_SITE_CONFIG.maxHomePosts,

    siteTitle: doc.siteTitle ?? DEFAULT_SITE_CONFIG.siteTitle,
    siteDescription: doc.siteDescription ?? DEFAULT_SITE_CONFIG.siteDescription,
    copyrightName: doc.copyrightName ?? DEFAULT_SITE_CONFIG.copyrightName,
    profileName: doc.profileName ?? DEFAULT_SITE_CONFIG.profileName,
    roleTitle: doc.roleTitle ?? DEFAULT_SITE_CONFIG.roleTitle,
    heroBio: doc.heroBio ?? DEFAULT_SITE_CONFIG.heroBio,
    profileImage: doc.profileImage ?? DEFAULT_SITE_CONFIG.profileImage,
    resumeUrl: doc.resumeUrl ?? DEFAULT_SITE_CONFIG.resumeUrl,
    aboutParagraphs: Array.isArray(doc.aboutParagraphs)
      ? doc.aboutParagraphs
      : DEFAULT_SITE_CONFIG.aboutParagraphs,

    contactHeading: doc.contactHeading ?? DEFAULT_SITE_CONFIG.contactHeading,
    contactSubheading: doc.contactSubheading ?? DEFAULT_SITE_CONFIG.contactSubheading,
    contactEmail: doc.contactEmail ?? DEFAULT_SITE_CONFIG.contactEmail,
    githubUrl: doc.githubUrl ?? DEFAULT_SITE_CONFIG.githubUrl,
    linkedinUrl: doc.linkedinUrl ?? DEFAULT_SITE_CONFIG.linkedinUrl,
    instagramUrl: doc.instagramUrl ?? DEFAULT_SITE_CONFIG.instagramUrl,
    instagramHandle: doc.instagramHandle ?? DEFAULT_SITE_CONFIG.instagramHandle,
    twitterUrl: doc.twitterUrl ?? DEFAULT_SITE_CONFIG.twitterUrl,

    skillCategories: Array.isArray(doc.skillCategories)
      ? doc.skillCategories.map((c) => ({ name: c.name, skills: c.skills ?? [] }))
      : DEFAULT_SITE_CONFIG.skillCategories,
    experiences: Array.isArray(doc.experiences)
      ? doc.experiences.map((e) => ({
          title: e.title,
          issuer: e.issuer,
          date: e.date,
          description: e.description,
          kind: e.kind === 'EDUCATION' ? 'EDUCATION' : 'EXPERIENCE',
        }))
      : DEFAULT_SITE_CONFIG.experiences,
  };
}

/**
 * Ensures the singleton SiteConfig document exists in MongoDB.
 * Runs at most once per server process lifecycle to avoid extra write round-trips.
 */
export async function ensureSiteConfigInitialized(): Promise<void> {
  if (!isMongoConfigured() || globalThis._siteConfigEnsured) {
    return;
  }

  await connectDB();
  await SiteConfigModel.findOneAndUpdate(
    { configKey: 'default' },
    { $setOnInsert: { ...DEFAULT_SITE_CONFIG, configKey: 'default', hasSeeded: true } },
    { new: true, upsert: true }
  );
  globalThis._siteConfigEnsured = true;
}

export async function getSiteConfig(): Promise<SiteConfigDTO> {
  if (!isMongoConfigured()) {
    return DEFAULT_SITE_CONFIG;
  }

  const cached = globalThis._siteConfigCache;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  try {
    await ensureSiteConfigInitialized();
    const config = await SiteConfigModel.findOne({ configKey: 'default' }).lean();
    const mapped = mapSiteConfigDoc(config);
    globalThis._siteConfigCache = {
      value: mapped,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
    return mapped;
  } catch (error) {
    console.warn('[portfolio-service] Falling back to default site config:', error);
    return DEFAULT_SITE_CONFIG;
  }
}

export async function getHomePageData(): Promise<HomePageData> {
  if (!isMongoConfigured()) {
    return {
      config: DEFAULT_SITE_CONFIG,
      projects: [],
      recentPosts: [],
    };
  }

  const cached = globalThis._homeDataCache;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  try {
    await ensureSiteConfigInitialized();
    const config = await getSiteConfig();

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

    const result: HomePageData = { config, projects, recentPosts };
    globalThis._homeDataCache = {
      value: result,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
    return result;
  } catch (error) {
    console.warn('[portfolio-service] Database unavailable:', error);
    return { config: DEFAULT_SITE_CONFIG, projects: [], recentPosts: [] };
  }
}

export async function getPublishedPosts(filters?: {
  type?: PostType;
  tag?: string;
}): Promise<{ posts: PublicPostSummaryDTO[]; allTags: string[] }> {
  if (!isMongoConfigured()) {
    return { posts: [], allTags: [] };
  }

  const cacheKey = `${filters?.type ?? 'ALL'}::${filters?.tag?.toLowerCase() ?? 'ALL'}`;
  const listCache = globalThis._postsListCache ?? new Map();
  globalThis._postsListCache = listCache;

  const cached = listCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  try {
    await ensureSiteConfigInitialized();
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
    const value = { posts, allTags };
    listCache.set(cacheKey, { value, expiresAt: Date.now() + CACHE_TTL_MS });
    return value;
  } catch (error) {
    console.warn('[portfolio-service] Failed loading published posts:', error);
    return { posts: [], allTags: [] };
  }
}

export async function getPublishedPostBySlug(slug: string): Promise<PublicPostDTO | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug || !isMongoConfigured()) return null;

  try {
    await ensureSiteConfigInitialized();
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
    console.warn('[portfolio-service] Failed loading post by slug:', error);
    return null;
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
