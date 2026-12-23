import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  FolderKanban,
  Plus,
  Settings,
} from 'lucide-react';
import { AdminGuard } from '@/components/admin/admin-guard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getAdminOverviewData } from '@/lib/admin-service';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const session = await requireAdmin();
  if (!session) {
    redirect('/admin/login');
  }

  const overview = await getAdminOverviewData();

  return (
    <AdminGuard>
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Dashboard Overview</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage portfolio projects, engineering blog posts, case studies, and homepage sections.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/admin/projects">
                <FolderKanban className="mr-2 h-4 w-4" /> Manage Projects
              </Link>
            </Button>
            <Button asChild>
              <Link href="/admin/posts/new">
                <Plus className="mr-2 h-4 w-4" /> Write Post
              </Link>
            </Button>
          </div>
        </div>

        {!overview.dbConfigured || !overview.dbConnected ? (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg text-destructive">
                <AlertTriangle className="h-5 w-5" />
                {!overview.dbConfigured
                  ? 'MongoDB URI is not configured'
                  : 'Unable to connect to MongoDB'}
              </CardTitle>
              <CardDescription className="text-foreground/80">
                {!overview.dbConfigured
                  ? 'Set MONGODB_URI in your .env.local file to enable full CMS persistence and admin edits.'
                  : 'Check your MONGODB_URI credentials and network access settings, then reload this page.'}
              </CardDescription>
            </CardHeader>
          </Card>
        ) : null}

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Published Projects</CardDescription>
              <CardTitle className="font-headline text-3xl">
                {overview.counts.publishedProjects}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {overview.counts.draftProjects} draft project(s)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Published Posts</CardDescription>
              <CardTitle className="font-headline text-3xl">
                {overview.counts.publishedPosts}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {overview.counts.draftPosts} draft post(s)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Case Studies</CardDescription>
              <CardTitle className="font-headline text-3xl">
                {overview.counts.caseStudies}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Linked architectural deep dives</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Engineering Blogs</CardDescription>
              <CardTitle className="font-headline text-3xl">
                {overview.counts.blogPosts}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Standalone engineering articles</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Sections */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-headline text-xl">Recent Projects</CardTitle>
                <CardDescription>Sorted by homepage display order</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/projects">
                  View all <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {overview.recentProjects.length === 0 ? (
                <p className="text-sm text-muted-foreground">No projects found yet.</p>
              ) : (
                overview.recentProjects.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{project.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        Order #{project.displayOrder} ·{' '}
                        {project.isVisibleOnHome ? 'Home Visible' : 'Hidden on Home'}
                      </p>
                    </div>
                    <Badge variant={project.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                      {project.status}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-headline text-xl">
                  Recent Posts &amp; Case Studies
                </CardTitle>
                <CardDescription>Latest updated drafts and published articles</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/posts">
                  View all <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {overview.recentPosts.length === 0 ? (
                <p className="text-sm text-muted-foreground">No posts found yet.</p>
              ) : (
                overview.recentPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/admin/posts/${post.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{post.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {post.type === 'PROJECT_CASE_STUDY' ? 'Case Study' : 'Blog'} ·{' '}
                        {post.readingTime} min read
                      </p>
                    </div>
                    <Badge variant={post.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                      {post.status}
                    </Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="font-headline text-lg">Homepage Section Controls</CardTitle>
                <CardDescription>
                  Show/hide homepage sections or adjust max featured projects and recent posts.
                </CardDescription>
              </div>
            </div>
            <Button asChild variant="outline">
              <Link href="/admin/settings">Configure Homepage</Link>
            </Button>
          </CardHeader>
        </Card>
      </div>
    </AdminGuard>
  );
}
