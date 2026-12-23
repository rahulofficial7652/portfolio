import { z } from 'zod';
import { normalizeTags } from '@/lib/content-utils';
import { optionalObjectIdSchema, safeUrlSchema } from './common';

export const projectStatusSchema = z.enum(['DRAFT', 'PUBLISHED']);

export const projectCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(160),
  slug: z.string().trim().max(140).optional().default(''),
  shortDescription: z.string().trim().min(1, 'Short description is required').max(1000),
  techStack: z
    .array(z.string().trim().min(1).max(60))
    .default([])
    .transform(normalizeTags),
  liveDemoUrl: safeUrlSchema.optional().default(''),
  githubUrl: safeUrlSchema.optional().default(''),
  coverImage: safeUrlSchema.optional().default(''),
  aiHint: z.string().trim().max(160).optional().default(''),
  blogPostId: optionalObjectIdSchema,
  isVisibleOnHome: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(-1000).max(10000).default(0),
  status: projectStatusSchema.default('DRAFT'),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
