import { z } from 'zod';

export const siteConfigUpdateSchema = z.object({
  showProjectsSection: z.boolean(),
  showRecentPostsSection: z.boolean(),
  showSkillsSection: z.boolean(),
  showAchievementsSection: z.boolean(),
  showContactSection: z.boolean(),
  maxHomeProjects: z.coerce.number().int().min(1).max(24),
  maxHomePosts: z.coerce.number().int().min(1).max(24),
});

export type SiteConfigUpdateInput = z.infer<typeof siteConfigUpdateSchema>;
