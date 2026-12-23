import { redirect } from 'next/navigation';

type CaseStudyRedirectProps = {
  params: Promise<{ slug: string }>;
};

export default async function CaseStudySlugRedirect({ params }: CaseStudyRedirectProps) {
  const { slug } = await params;
  redirect(`/blog/${encodeURIComponent(slug)}`);
}
