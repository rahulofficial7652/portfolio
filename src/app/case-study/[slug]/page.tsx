import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getArticleBySlug, listArticles } from '@/lib/articles';
import { ArrowLeft, Clock, Tags } from 'lucide-react';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  const articles = await listArticles({ includeDrafts: false, type: 'CASE_STUDY' });
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug, { includeDrafts: false });
  if (!article) {
    return {};
  }
  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    openGraph: {
      title: article.seoTitle || article.title,
      description: article.seoDescription || article.excerpt,
      images: article.coverImage ? [{ url: article.coverImage }] : [],
    },
  };
}

export default async function CaseStudyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug, { includeDrafts: false });

  if (!article) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-white">
      <article className="mx-auto max-w-6xl px-4 py-10 md:px-6 lg:px-8">
        <Link href="/case-study" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-primary">
          <ArrowLeft size={16} /> Back to case studies
        </Link>
        <header className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:p-10">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">Case Study</span>
            <span className="inline-flex items-center gap-2"><Clock size={15} /> {article.readingTime} min read</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-5xl">{article.title}</h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">{article.excerpt}</p>
          {article.coverImage ? (
            <figure className="mt-8 overflow-hidden rounded-2xl border border-slate-200">
              <Image src={article.coverImage} alt={article.coverImageAlt || article.title} width={1400} height={900} className="h-auto w-full object-cover" />
            </figure>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span key={tag} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-600">{tag}</span>
            ))}
          </div>
        </header>

        <section className="mx-auto mt-10 max-w-3xl space-y-6 text-[1.02rem] leading-8 text-slate-700">
          {article.content.map((block) => renderBlock(block))}
        </section>
      </article>
    </main>
  );
}

function renderBlock(block: { type: string; text?: string; items?: string[]; level?: 2 | 3; variant?: string; url?: string; alt?: string; caption?: string; }) {
  switch (block.type) {
    case 'heading':
      const HeadingTag = block.level === 3 ? 'h3' : 'h2';
      return <HeadingTag className="mt-8 scroll-mt-24 text-2xl font-semibold tracking-tight text-slate-900">{block.text}</HeadingTag>;
    case 'paragraph':
      return <p className="text-[1.02rem] leading-8 text-slate-700">{block.text}</p>;
    case 'bulletList':
      return <ul className="ml-6 list-disc space-y-2 text-slate-700">{block.items?.map((item) => <li key={item}>{item}</li>)}</ul>;
    case 'orderedList':
      return <ol className="ml-6 list-decimal space-y-2 text-slate-700">{block.items?.map((item) => <li key={item}>{item}</li>)}</ol>;
    case 'blockquote':
      return <blockquote className="rounded-2xl border-l-4 border-blue-500 bg-blue-50/70 p-5 text-slate-700">{block.text}</blockquote>;
    case 'codeBlock':
      return <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 text-sm text-slate-100"><code>{block.text}</code></pre>;
    case 'callout':
      return <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 text-slate-700">{block.text}</div>;
    case 'divider':
      return <hr className="my-4 border-slate-200" />;
    case 'image':
      return <figure className="my-6 overflow-hidden rounded-2xl border border-slate-200"><Image src={block.url || ''} alt={block.alt || ''} width={1200} height={700} className="h-auto w-full object-cover" /></figure>;
    default:
      return null;
  }
}
