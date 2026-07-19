import { promises as fs } from 'fs';
import path from 'path';
import { z } from 'zod';

export const articleTypeSchema = z.enum(['CASE_STUDY', 'ENGINEERING']);
export const articleStatusSchema = z.enum(['DRAFT', 'PUBLISHED']);

export type ArticleType = z.infer<typeof articleTypeSchema>;
export type ArticleStatus = z.infer<typeof articleStatusSchema>;

export type ArticleBlock = {
  id: string;
  type:
    | 'paragraph'
    | 'heading'
    | 'bulletList'
    | 'orderedList'
    | 'codeBlock'
    | 'blockquote'
    | 'callout'
    | 'image'
    | 'divider'
    | 'link';
  text?: string;
  level?: 2 | 3;
  items?: string[];
  variant?: 'default' | 'problem' | 'solution' | 'note' | 'warning' | 'trade-off' | 'before-after';
  url?: string;
  alt?: string;
  caption?: string;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: ArticleBlock[];
  coverImage: string;
  coverImageAlt: string;
  tags: string[];
  type: ArticleType;
  status: ArticleStatus;
  seoTitle: string;
  seoDescription: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  readingTime: number;
};

export const articleInputSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  slug: z.string().trim().min(1).max(120).optional().or(z.literal('')),
  excerpt: z.string().trim().min(1, 'Excerpt is required'),
  content: z.array(z.any()).default([]),
  coverImage: z.string().default(''),
  coverImageAlt: z.string().default(''),
  tags: z.array(z.string()).default([]),
  type: articleTypeSchema.default('ENGINEERING'),
  status: articleStatusSchema.default('DRAFT'),
  seoTitle: z.string().default(''),
  seoDescription: z.string().default(''),
  publishedAt: z.string().optional(),
});

const articlesPath = path.join(process.cwd(), 'src', 'data', 'articles.json');

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function estimateReadingTime(content: ArticleBlock[]) {
  const words = content.reduce((count, block) => {
    if (block.type === 'codeBlock' && block.text) {
      return count + block.text.split(/\s+/).length;
    }
    if (block.text) {
      return count + block.text.split(/\s+/).length;
    }
    if (block.items) {
      return count + block.items.join(' ').split(/\s+/).length;
    }
    return count;
  }, 0);

  return Math.max(3, Math.ceil(words / 200));
}

async function ensureStore() {
  const dir = path.dirname(articlesPath);
  await fs.mkdir(dir, { recursive: true });
  try {
    await fs.access(articlesPath);
  } catch {
    await fs.writeFile(articlesPath, '[]', 'utf8');
  }
}

async function readArticlesFromDisk(): Promise<Article[]> {
  await ensureStore();
  const file = await fs.readFile(articlesPath, 'utf8');
  const parsed = JSON.parse(file) as Article[];
  return parsed.sort((a, b) => Number(new Date(b.updatedAt)) - Number(new Date(a.updatedAt)));
}

async function writeArticlesToDisk(articles: Article[]) {
  await ensureStore();
  await fs.writeFile(articlesPath, JSON.stringify(articles, null, 2), 'utf8');
}

export async function listArticles(options: { includeDrafts?: boolean; type?: ArticleType } = {}) {
  const articles = await readArticlesFromDisk();
  return articles.filter((article) => {
    if (!options.includeDrafts && article.status !== 'PUBLISHED') {
      return false;
    }
    if (options.type && article.type !== options.type) {
      return false;
    }
    return true;
  });
}

export async function getArticleById(id: string) {
  const articles = await readArticlesFromDisk();
  return articles.find((article) => article.id === id) ?? null;
}

export async function getArticleBySlug(slug: string, options: { includeDrafts?: boolean } = {}) {
  const articles = await readArticlesFromDisk();
  const match = articles.find((article) => article.slug === slug);
  if (!match) {
    return null;
  }
  if (!options.includeDrafts && match.status !== 'PUBLISHED') {
    return null;
  }
  return match;
}

export async function createArticle(input: z.infer<typeof articleInputSchema>) {
  const articleList = await readArticlesFromDisk();
  const slug = input.slug?.trim() ? slugify(input.slug) : slugify(input.title);
  const existing = articleList.find((article) => article.slug === slug);
  if (existing) {
    throw new Error('A published article with this slug already exists.');
  }

  const article: Article = {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    slug,
    excerpt: input.excerpt.trim(),
    content: (input.content as ArticleBlock[]) ?? [],
    coverImage: input.coverImage?.trim() ?? '',
    coverImageAlt: input.coverImageAlt?.trim() ?? '',
    tags: input.tags.filter(Boolean).map((tag) => tag.trim()),
    type: input.type,
    status: input.status,
    seoTitle: input.seoTitle?.trim() || input.title.trim(),
    seoDescription: input.seoDescription?.trim() || input.excerpt.trim(),
    publishedAt: input.status === 'PUBLISHED' ? input.publishedAt || new Date().toISOString() : undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    readingTime: estimateReadingTime(input.content as ArticleBlock[]),
  };

  articleList.unshift(article);
  await writeArticlesToDisk(articleList);
  return article;
}

export async function updateArticle(id: string, input: z.infer<typeof articleInputSchema>) {
  const articleList = await readArticlesFromDisk();
  const current = articleList.find((article) => article.id === id);
  if (!current) {
    throw new Error('Article not found.');
  }

  const slug = input.slug?.trim() ? slugify(input.slug) : slugify(input.title);
  const conflicting = articleList.find((article) => article.id !== id && article.slug === slug);
  if (conflicting) {
    throw new Error('Another article already uses that slug.');
  }

  const nextArticle: Article = {
    ...current,
    title: input.title.trim(),
    slug,
    excerpt: input.excerpt.trim(),
    content: (input.content as ArticleBlock[]) ?? [],
    coverImage: input.coverImage?.trim() ?? '',
    coverImageAlt: input.coverImageAlt?.trim() ?? '',
    tags: input.tags.filter(Boolean).map((tag) => tag.trim()),
    type: input.type,
    status: input.status,
    seoTitle: input.seoTitle?.trim() || input.title.trim(),
    seoDescription: input.seoDescription?.trim() || input.excerpt.trim(),
    publishedAt: input.status === 'PUBLISHED' ? current.publishedAt || new Date().toISOString() : undefined,
    updatedAt: new Date().toISOString(),
    readingTime: estimateReadingTime(input.content as ArticleBlock[]),
  };

  const index = articleList.findIndex((article) => article.id === id);
  articleList[index] = nextArticle;
  await writeArticlesToDisk(articleList);
  return nextArticle;
}

export async function deleteArticle(id: string) {
  const articleList = await readArticlesFromDisk();
  const filtered = articleList.filter((article) => article.id !== id);
  if (filtered.length === articleList.length) {
    throw new Error('Article not found.');
  }
  await writeArticlesToDisk(filtered);
}

export async function changeArticleStatus(id: string, status: ArticleStatus) {
  const articleList = await readArticlesFromDisk();
  const current = articleList.find((article) => article.id === id);
  if (!current) {
    throw new Error('Article not found.');
  }
  const updated = {
    ...current,
    status,
    publishedAt: status === 'PUBLISHED' ? current.publishedAt || new Date().toISOString() : undefined,
    updatedAt: new Date().toISOString(),
  };
  const index = articleList.findIndex((article) => article.id === id);
  articleList[index] = updated;
  await writeArticlesToDisk(articleList);
  return updated;
}
