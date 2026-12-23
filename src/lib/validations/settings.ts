import { z } from 'zod';
import { normalizeTags } from '@/lib/content-utils';
import { safeUrlSchema } from './common';

export const skillCategorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(80),
  skills: z
    .array(z.string().trim().min(1).max(60))
    .default([])
    .transform(normalizeTags),
});

export const experienceItemSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(140),
  issuer: z.string().trim().min(1, 'Organization / Issuer is required').max(140),
  date: z.string().trim().min(1, 'Date range is required').max(60),
  description: z.string().trim().min(1, 'Description is required').max(1000),
  kind: z.enum(['EXPERIENCE', 'EDUCATION']).default('EXPERIENCE'),
});

export const siteConfigUpdateSchema = z
  .object({
    showProjectsSection: z.boolean(),
    showRecentPostsSection: z.boolean(),
    showSkillsSection: z.boolean(),
    showAchievementsSection: z.boolean(),
    showContactSection: z.boolean(),
    maxHomeProjects: z.coerce.number().int().min(1).max(24),
    maxHomePosts: z.coerce.number().int().min(1).max(24),

    siteTitle: z.string().trim().max(120),
    siteDescription: z.string().trim().max(300),
    copyrightName: z.string().trim().max(80),
    profileName: z.string().trim().min(1, 'Name is required').max(80),
    roleTitle: z.string().trim().max(120),
    heroBio: z.string().trim().max(400),
    profileImage: safeUrlSchema,
    resumeUrl: safeUrlSchema,
    aboutParagraphs: z.array(z.string().trim().min(1).max(1200)).max(12),

    contactHeading: z.string().trim().max(120),
    contactSubheading: z.string().trim().max(300),
    contactEmail: z
      .union([z.string().trim().email('Invalid email address').max(200), z.literal('')]),
    githubUrl: safeUrlSchema,
    linkedinUrl: safeUrlSchema,
    instagramUrl: safeUrlSchema,
    instagramHandle: z.string().trim().max(120),
    twitterUrl: safeUrlSchema,

    skillCategories: z.array(skillCategorySchema).max(20),
    experiences: z.array(experienceItemSchema).max(40),
  })
  .partial();

export type SiteConfigUpdateInput = z.infer<typeof siteConfigUpdateSchema>;
