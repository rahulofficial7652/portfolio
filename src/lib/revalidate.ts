import { revalidatePath } from 'next/cache';

/**
 * Revalidates public pages affected by admin CMS mutations so changes
 * take effect immediately on the public portfolio and blog.
 */
export function revalidatePublicRoutes(slugs: Array<string | null | undefined> = []): void {
  revalidatePath('/');
  revalidatePath('/blog');
  revalidatePath('/case-study');

  for (const slug of slugs) {
    if (slug && slug.trim()) {
      const cleanSlug = slug.trim();
      revalidatePath(`/blog/${cleanSlug}`);
      revalidatePath(`/case-study/${cleanSlug}`);
    }
  }
}
