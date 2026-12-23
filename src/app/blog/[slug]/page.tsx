import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, ExternalLink, FolderGit2, Github } from 'lucide-react';
import Footer from '@/components/footer';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import Navbar from '@/components/sections/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getPublishedPostBySlug } from '@/lib/portfolio-service';

export const dynamic = 'force-dynamic';

type BlogPostDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: BlogPostDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    return {
      title: 'Post Not Found | Rahul',
    };
  }

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;

  return {
    title: `${title} | Rahul`,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime: post.publishedAt ?? undefined,
      tags: post.tags,
      images: post.coverImage ? [{ url: post.coverImage, alt: post.coverImageAlt || title }] : [],
    },
    twitter: {
      card: post.coverImage ? 'summary_large_image' : 'summary',
      title,
      description,
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

export default async function BlogPostDetailPage({ params }: BlogPostDetailPageProps) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const hasProjectDemo = Boolean(
    post.linkedProject?.liveDemoUrl && post.linkedProject.liveDemoUrl !== '#'
  );
  const hasProjectGithub = Boolean(
    post.linkedProject?.githubUrl && post.linkedProject.githubUrl !== '#'
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 md:py-14">
          <Link
            href="/blog"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all articles
          </Link>

          <header className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
            <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <Badge variant={post.type === 'PROJECT_CASE_STUDY' ? 'default' : 'secondary'}>
                {post.type === 'PROJECT_CASE_STUDY' ? 'Project Case Study' : 'Engineering Blog'}
              </Badge>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" /> {post.readingTime} min read
              </span>
              {post.publishedAt ? (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {new Date(post.publishedAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              ) : null}
            </div>

            <h1 className="font-headline text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {post.title}
            </h1>

            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>

            {post.coverImage ? (
              <figure className="mt-8 overflow-hidden rounded-xl border border-border bg-muted">
                <Image
                  src={post.coverImage}
                  alt={post.coverImageAlt || post.title}
                  width={1200}
                  height={630}
                  className="h-auto w-full object-cover"
                  priority
                />
              </figure>
            ) : null}

            {post.tags.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Link key={tag} href={`/blog?tag=${encodeURIComponent(tag)}`}>
                    <Badge variant="outline" className="hover:bg-muted">
                      {tag}
                    </Badge>
                  </Link>
                ))}
              </div>
            ) : null}
          </header>

          {/* Sanitized, Syntax-Highlighted Markdown Body */}
          <section className="mt-10">
            <MarkdownRenderer content={post.content} />
          </section>

          {/* Associated Project Link Card */}
          {post.linkedProject ? (
            <Card className="mt-12 border-primary/20 bg-primary/5">
              <CardHeader>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                  <FolderGit2 className="h-4 w-4" /> Associated Project
                </div>
                <CardTitle className="font-headline text-2xl">
                  {post.linkedProject.title}
                </CardTitle>
                <CardDescription>
                  Explore this project in the portfolio showcase or check out the live build.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Button asChild variant="outline">
                  <Link href="/#projects">View in Projects Section</Link>
                </Button>
                {hasProjectDemo ? (
                  <Button asChild>
                    <a
                      href={post.linkedProject.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="mr-2 h-4 w-4" /> Live Demo
                    </a>
                  </Button>
                ) : null}
                {hasProjectGithub ? (
                  <Button asChild variant="secondary">
                    <a
                      href={post.linkedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github className="mr-2 h-4 w-4" /> GitHub Repo
                    </a>
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          ) : null}
        </article>
      </main>

      <Footer />
    </div>
  );
}
