'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { AdminPostDTO } from '@/lib/admin-service';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type PostsManagerProps = {
  initialPosts: AdminPostDTO[];
};

export function PostsManager({ initialPosts }: PostsManagerProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [posts, setPosts] = useState<AdminPostDTO[]>(initialPosts);
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'BLOG' | 'PROJECT_CASE_STUDY'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AdminPostDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (typeFilter !== 'ALL' && post.type !== typeFilter) return false;
      if (statusFilter !== 'ALL' && post.status !== statusFilter) return false;
      if (query) {
        const haystack = `${post.title} ${post.slug} ${post.tags.join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [posts, typeFilter, statusFilter, searchQuery]);

  async function refreshPosts() {
    const res = await fetch('/api/admin/posts', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setPosts(data.posts ?? []);
    }
    router.refresh();
  }

  async function patchPost(id: string, patch: Record<string, unknown>, message?: string) {
    try {
      const response = await fetch(`/api/admin/posts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast({
          title: 'Update failed',
          description: data.error || 'Could not update post.',
          variant: 'destructive',
        });
        return;
      }
      if (message) {
        toast({ title: 'Updated', description: message });
      }
      await refreshPosts();
    } catch {
      toast({
        title: 'Error',
        description: 'Network error while updating post.',
        variant: 'destructive',
      });
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/posts/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast({
          title: 'Delete failed',
          description: data.error || 'Could not delete post.',
          variant: 'destructive',
        });
        return;
      }
      toast({
        title: 'Post deleted',
        description: `"${deleteTarget.title}" was deleted.`,
      });
      setDeleteTarget(null);
      await refreshPosts();
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Blog &amp; Case Studies
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Write engineering blog posts and project case studies with live Markdown preview.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/posts/new">
            <Plus className="mr-2 h-4 w-4" /> New Post
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Tabs
            value={typeFilter}
            onValueChange={(val) =>
              setTypeFilter(val as 'ALL' | 'BLOG' | 'PROJECT_CASE_STUDY')
            }
          >
            <TabsList>
              <TabsTrigger value="ALL">All Types</TabsTrigger>
              <TabsTrigger value="BLOG">Blog</TabsTrigger>
              <TabsTrigger value="PROJECT_CASE_STUDY">Case Study</TabsTrigger>
            </TabsList>
          </Tabs>

          <Tabs
            value={statusFilter}
            onValueChange={(val) =>
              setStatusFilter(val as 'ALL' | 'PUBLISHED' | 'DRAFT')
            }
          >
            <TabsList>
              <TabsTrigger value="ALL">All Status</TabsTrigger>
              <TabsTrigger value="PUBLISHED">Published</TabsTrigger>
              <TabsTrigger value="DRAFT">Draft</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search title, slug, tags..."
            className="pl-9"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-xl">
            Posts ({filteredPosts.length})
          </CardTitle>
          <CardDescription>
            Toggle homepage visibility or publish/unpublish posts directly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredPosts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-10 text-center">
              <p className="text-sm text-muted-foreground">No posts match the current filters.</p>
              <Button className="mt-4" asChild>
                <Link href="/admin/posts/new">
                  <Plus className="mr-2 h-4 w-4" /> Write a post
                </Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Home</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPosts.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell>
                      <div className="max-w-sm space-y-1">
                        <Link
                          href={`/admin/posts/${post.id}`}
                          className="font-medium hover:text-primary hover:underline"
                        >
                          {post.title}
                        </Link>
                        <div className="truncate text-xs text-muted-foreground">
                          /blog/{post.slug} · {post.readingTime} min read
                        </div>
                        {post.linkedProjectTitle ? (
                          <div className="text-xs text-primary">
                            Linked project: {post.linkedProjectTitle}
                          </div>
                        ) : null}
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline">
                        {post.type === 'PROJECT_CASE_STUDY' ? 'Case Study' : 'Blog'}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <Button
                        size="sm"
                        variant={post.status === 'PUBLISHED' ? 'default' : 'secondary'}
                        className="h-7 px-2.5 text-xs"
                        onClick={() =>
                          patchPost(
                            post.id,
                            {
                              status: post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED',
                            },
                            post.status === 'PUBLISHED' ? 'Moved to drafts.' : 'Post published.'
                          )
                        }
                      >
                        {post.status}
                      </Button>
                    </TableCell>

                    <TableCell>
                      <Switch
                        checked={post.isVisibleOnHome}
                        onCheckedChange={(checked) =>
                          patchPost(post.id, { isVisibleOnHome: checked })
                        }
                        aria-label={`Toggle homepage visibility for ${post.title}`}
                      />
                    </TableCell>

                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(post.updatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        {post.status === 'PUBLISHED' ? (
                          <Button size="icon" variant="ghost" asChild title="View Public Post">
                            <Link
                              href={`/blog/${post.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          </Button>
                        ) : null}
                        <Button size="icon" variant="ghost" asChild aria-label={`Edit ${post.title}`}>
                          <Link href={`/admin/posts/${post.id}`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(post)}
                          aria-label={`Delete ${post.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Post</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete &ldquo;{deleteTarget?.title}&rdquo;?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete Post'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
