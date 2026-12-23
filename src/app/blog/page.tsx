import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, Clock, FolderGit2, Layers3 } from 'lucide-react';
import Footer from '@/components/footer';
import Navbar from '@/components/sections/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { getPublishedPosts } from '@/lib/portfolio-service';
import type { PostType } from '@/models/Post';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Engineering Blog & Case Studies | Rahul',
  description:
    'Deep dives into backend systems, multi-tenant architecture, distributed pipelines, and full-stack engineering.',
  openGraph: {
    title: 'Engineering Blog & Case Studies | Rahul',
    description:
      'Deep dives into backend systems, multi-tenant architecture, distributed pipelines, and full-stack engineering.',
    type: 'website',
  },
};

type BlogPageProps = {
  searchParams: Promise<{ type?: string; tag?: string }>;
};

function buildFilterHref(type?: string, tag?: string) {
  const params = new URLSearchParams();
  if (type && (type === 'BLOG' || type === 'PROJECT_CASE_STUDY')) {
    params.set('type', type);
  }
  if (tag) {
    params.set('tag', tag);
  }
  const qs = params.toString();
  return qs ? `/blog?${qs}` : '/blog';
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const resolvedParams = await searchParams;
  const activeType: PostType | undefined =
    resolvedParams.type === 'BLOG' || resolvedParams.type === 'PROJECT_CASE_STUDY'
      ? resolvedParams.type
      : undefined;
  const activeTag = resolvedParams.tag?.trim() || undefined;

  const { posts, allTags } = await getPublishedPosts({
    type: activeType,
    tag: activeTag,
  });

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Header Hero */}
        <section className="border-b border-border bg-secondary/40 py-14 md:py-20">
          <div className="container mx-auto px-4 sm:px-6 text-center max-w-4xl">
            <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <Layers3 className="h-4 w-4" /> Engineering Blog &amp; Case Studies
            </div>
            <h1 className="font-headline text-3xl font-bold tracking-tight sm:text-5xl">
              Systems, Architecture &amp; Engineering Notes
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Detailed breakdowns of real production architectures, database trade-offs, security patterns, and backend lessons learned.
            </p>
          </div>
        </section>

        {/* Filters & Posts */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-8">
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
              {/* Type filter tabs */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Type:
                </span>
                <Button
                  size="sm"
                  variant={!activeType ? 'default' : 'outline'}
                  asChild
                >
                  <Link href={buildFilterHref(undefined, activeTag)}>All</Link>
                </Button>
                <Button
                  size="sm"
                  variant={activeType === 'BLOG' ? 'default' : 'outline'}
                  asChild
                >
                  <Link href={buildFilterHref('BLOG', activeTag)}>Blog</Link>
                </Button>
                <Button
                  size="sm"
                  variant={activeType === 'PROJECT_CASE_STUDY' ? 'default' : 'outline'}
                  asChild
                >
                  <Link href={buildFilterHref('PROJECT_CASE_STUDY', activeTag)}>Case Study</Link>
                </Button>
              </div>

              {/* Tag filters */}
              {allTags.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                  <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Tags:
                  </span>
                  <Link href={buildFilterHref(activeType, undefined)}>
                    <Badge variant={!activeTag ? 'default' : 'outline'} className="cursor-pointer">
                      All Tags
                    </Badge>
                  </Link>
                  {allTags.map((tag) => {
                    const isSelected = activeTag?.toLowerCase() === tag.toLowerCase();
                    return (
                      <Link
                        key={tag}
                        href={buildFilterHref(activeType, isSelected ? undefined : tag)}
                      >
                        <Badge
                          variant={isSelected ? 'default' : 'secondary'}
                          className="cursor-pointer"
                        >
                          {tag}
                        </Badge>
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {posts.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-16 text-center space-y-4">
                  <BookOpen className="mx-auto h-10 w-10 text-muted-foreground/60" />
                  <p className="text-muted-foreground">
                    No published posts matched your selected filters.
                  </p>
                  {(activeType || activeTag) && (
                    <Button variant="outline" asChild>
                      <Link href="/blog">Clear Filters</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <Card
                    key={post.id}
                    className="flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:shadow-xl bg-card"
                  >
                    {post.coverImage ? (
                      <Link href={`/blog/${post.slug}`} className="relative block h-44 w-full bg-muted">
                        <Image
                          src={post.coverImage}
                          alt={post.coverImageAlt || post.title}
                          fill
                          className="object-cover"
                        />
                      </Link>
                    ) : null}

                    <CardHeader className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <Badge variant={post.type === 'PROJECT_CASE_STUDY' ? 'default' : 'secondary'}>
                          {post.type === 'PROJECT_CASE_STUDY' ? 'Case Study' : 'Blog'}
                        </Badge>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {post.readingTime} min read
                        </span>
                      </div>

                      <CardTitle className="font-headline text-xl leading-snug">
                        <Link href={`/blog/${post.slug}`} className="hover:text-primary transition-colors">
                          {post.title}
                        </Link>
                      </CardTitle>
                      <CardDescription className="line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="flex-grow space-y-3">
                      {post.linkedProject ? (
                        <div className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                          <FolderGit2 className="h-3.5 w-3.5" />
                          {post.linkedProject.title}
                        </div>
                      ) : null}
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.slice(0, 4).map((tag) => (
                          <Link key={tag} href={buildFilterHref(activeType, tag)}>
                            <Badge variant="outline" className="text-xs hover:bg-muted">
                              {tag}
                            </Badge>
                          </Link>
                        ))}
                      </div>
                    </CardContent>

                    <CardFooter className="flex items-center justify-between border-t border-border/60 pt-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : 'Published'}
                      </span>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                      >
                        Read article <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
