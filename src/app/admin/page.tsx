import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  FilePenLine,
  FileText,
  FolderKanban,
  GraduationCap,
  Mail,
  Plus,
  Settings,
  UserCircle2,
} from 'lucide-react';
import { AdminGuard } from '@/components/admin/admin-guard';
import { AdminLoginScreen } from '@/components/admin/login-screen';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getAdminOverviewData } from '@/lib/admin-service';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const session = await requireAdmin();
  if (!session) {
    return <AdminLoginScreen />;
  }

  const overview = await getAdminOverviewData();

  const stats = [
    {
      label: 'Published Projects',
      value: overview.counts.publishedProjects,
      sub: `${overview.counts.draftProjects} draft(s)`,
      icon: FolderKanban,
      cardClass: 'border-indigo-500/25 bg-gradient-to-br from-indigo-500/10 via-card to-card',
      iconClass: 'bg-indigo-500/15 text-indigo-400',
    },
    {
      label: 'Published Posts',
      value: overview.counts.publishedPosts,
      sub: `${overview.counts.draftPosts} draft(s)`,
      icon: FileText,
      cardClass: 'border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-card to-card',
      iconClass: 'bg-emerald-500/15 text-emerald-400',
    },
    {
      label: 'Case Studies',
      value: overview.counts.caseStudies,
      sub: 'Project deep dives',
      icon: BookOpenCheck,
      cardClass: 'border-violet-500/25 bg-gradient-to-br from-violet-500/10 via-card to-card',
      iconClass: 'bg-violet-500/15 text-violet-400',
    },
    {
      label: 'Engineering Blogs',
      value: overview.counts.blogPosts,
      sub: 'Standalone articles',
      icon: FilePenLine,
      cardClass: 'border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-card to-card',
      iconClass: 'bg-amber-500/15 text-amber-400',
    },
  ];

  const quickLinks = [
    {
      href: '/admin/profile',
      title: 'Profile & Resume',
      desc: 'Update Hero text, About Me, profile photo & Resume URL',
      icon: UserCircle2,
      color: 'from-sky-500/15 to-indigo-500/5 border-sky-500/25 text-sky-400',
    },
    {
      href: '/admin/experience',
      title: 'Skills & Education',
      desc: 'Manage skill categories, experience & education timeline',
      icon: GraduationCap,
      color: 'from-amber-500/15 to-orange-500/5 border-amber-500/25 text-amber-400',
    },
    {
      href: '/admin/contact',
      title: 'Contact & Socials',
      desc: 'Edit email, GitHub, LinkedIn, Instagram & Twitter links',
      icon: Mail,
      color: 'from-rose-500/15 to-pink-500/5 border-rose-500/25 text-rose-400',
    },
    {
      href: '/admin/settings',
      title: 'Homepage Controls',
      desc: 'Show/hide sections & configure display limits',
      icon: Settings,
      color: 'from-cyan-500/15 to-emerald-500/5 border-cyan-500/25 text-cyan-400',
    },
  ];

  return (
    <AdminGuard adminEmail={session.email}>
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Gradient Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-xl shadow-indigo-500/15 sm:p-8">
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-100">
                Welcome back
              </p>
              <h1 className="mt-1 font-headline text-2xl font-bold sm:text-3xl">
                Portfolio Control Center
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-indigo-100/90">
                Manage your projects, blogs, resume link, skills, education, and contact info from one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button asChild className="bg-white text-indigo-700 hover:bg-indigo-50 font-semibold shadow">
                <Link href="/admin/projects">
                  <FolderKanban className="mr-2 h-4 w-4" /> Manage Projects
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-white/40 bg-white/10 text-white hover:bg-white/20 backdrop-blur"
              >
                <Link href="/admin/posts/new">
                  <Plus className="mr-2 h-4 w-4" /> Write Post
                </Link>
              </Button>
            </div>
          </div>
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-cyan-400/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-fuchsia-300/20 blur-3xl" />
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
                  ? 'Set MONGODB_URI in your .env file to enable full CMS persistence.'
                  : 'Check your MONGODB_URI credentials and network access settings.'}
              </CardDescription>
            </CardHeader>
          </Card>
        ) : null}

        {/* Color-Coded Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className={stat.cardClass}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription className="font-medium">{stat.label}</CardDescription>
                  <div className={`rounded-xl p-2.5 ${stat.iconClass}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="font-headline text-3xl font-bold">{stat.value}</div>
                  <p className="mt-1 text-xs text-muted-foreground">{stat.sub}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Site Management Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group">
                <Card
                  className={`h-full bg-gradient-to-br transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${item.color}`}
                >
                  <CardHeader className="space-y-2 pb-3">
                    <Icon className="h-6 w-6" />
                    <CardTitle className="font-headline text-base text-foreground group-hover:underline">
                      {item.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Recent Lists */}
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
                <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  No projects yet. Add your real projects from Projects Manager!
                </div>
              ) : (
                overview.recentProjects.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{project.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        Order #{project.displayOrder} ·{' '}
                        {project.isVisibleOnHome ? 'Home Visible' : 'Hidden on Home'}
                      </p>
                    </div>
                    <Badge
                      variant={project.status === 'PUBLISHED' ? 'default' : 'secondary'}
                      className={
                        project.status === 'PUBLISHED'
                          ? 'bg-emerald-600 hover:bg-emerald-600 text-white'
                          : 'bg-amber-500/15 text-amber-500'
                      }
                    >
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
                <CardTitle className="font-headline text-xl">Recent Posts &amp; Case Studies</CardTitle>
                <CardDescription>Latest drafts and published articles</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/posts">
                  View all <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {overview.recentPosts.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  No posts yet. Start writing your first blog or case study!
                </div>
              ) : (
                overview.recentPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/admin/posts/${post.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{post.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {post.type === 'PROJECT_CASE_STUDY' ? 'Case Study' : 'Blog'} ·{' '}
                        {post.readingTime} min read
                      </p>
                    </div>
                    <Badge
                      variant={post.status === 'PUBLISHED' ? 'default' : 'secondary'}
                      className={
                        post.status === 'PUBLISHED'
                          ? 'bg-emerald-600 hover:bg-emerald-600 text-white'
                          : 'bg-amber-500/15 text-amber-500'
                      }
                    >
                      {post.status}
                    </Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminGuard>
  );
}
