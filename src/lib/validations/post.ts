import { z } from 'zod';
import { normalizeTags } from '@/lib/content-utils';
import { optionalObjectIdSchema, safeUrlSchema } from './common';

export const postTypeSchema = z.enum(['BLOG', 'PROJECT_CASE_STUDY']);
export const postStatusSchema = z.enum(['DRAFT', 'PUBLISHED']);

export const postCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  slug: z.string().trim().max(140).optional().default(''),
  excerpt: z.string().trim().min(1, 'Excerpt is required').max(600),
  content: z.string().min(1, 'Content is required'),
  coverImage: safeUrlSchema.optional().default(''),
  coverImageAlt: z.string().trim().max(200).optional().default(''),
  tags: z
    .array(z.string().trim().min(1).max(50))
    .default([])
    .transform(normalizeTags),
  type: postTypeSchema.default('BLOG'),
  projectId: optionalObjectIdSchema,
  status: postStatusSchema.default('DRAFT'),
  isVisibleOnHome: z.boolean().default(true),
  seoTitle: z.string().trim().max(180).optional().default(''),
  seoDescription: z.string().trim().max(320).optional().default(''),
  publishedAt: z.string().datetime().nullable().optional(),
});

export const postUpdateSchema = postCreateSchema.partial();

export type PostCreateInput = z.infer<typeof postCreateSchema>;
export type PostUpdateInput = z.infer<typeof postUpdateSchema>;
