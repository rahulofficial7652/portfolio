'use client';

import React, { useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bold,
  Code2,
  ExternalLink,
  Heading2,
  Heading3,
  ImageIcon,
  Link2,
  List,
  Quote,
  Save,
} from 'lucide-react';
import type { AdminPostDTO, AdminProjectOptionDTO } from '@/lib/admin-service';
import { calculateReadingTime, slugify } from '@/lib/content-utils';
import { useToast } from '@/hooks/use-toast';

const MarkdownRenderer = dynamic(
  () => import('@/components/markdown-renderer').then((mod) => mod.MarkdownRenderer),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-3 animate-pulse">
        <div className="h-6 w-2/3 rounded bg-muted" />
        <div className="h-4 w-full rounded bg-muted" />
        <div className="h-4 w-5/6 rounded bg-muted" />
      </div>
    ),
  }
);
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { TagInput } from './tag-input';

type PostEditorProps = {
  initialPost?: AdminPostDTO;
  projects: AdminProjectOptionDTO[];
  defaultProjectId?: string;
  defaultType?: 'BLOG' | 'PROJECT_CASE_STUDY';
};

export function PostEditor({
  initialPost,
  projects,
  defaultProjectId,
  defaultType = 'BLOG',
}: PostEditorProps) {
  const router = useRouter();
  const { toast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isEditing = Boolean(initialPost);

  const [title, setTitle] = useState(initialPost?.title ?? '');
  const [slug, setSlug] = useState(initialPost?.slug ?? '');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(initialPost));
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? '');
  const [content, setContent] = useState(initialPost?.content ?? '');
  const [coverImage, setCoverImage] = useState(initialPost?.coverImage ?? '');
  const [coverImageAlt, setCoverImageAlt] = useState(initialPost?.coverImageAlt ?? '');
  const [tags, setTags] = useState<string[]>(initialPost?.tags ?? []);
  const [type, setType] = useState<'BLOG' | 'PROJECT_CASE_STUDY'>(
    initialPost?.type ?? defaultType
  );
  const [projectId, setProjectId] = useState<string>(
    initialPost?.projectId ?? defaultProjectId ?? 'none'
  );
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>(
    initialPost?.status ?? 'DRAFT'
  );
  const [isVisibleOnHome, setIsVisibleOnHome] = useState(
    initialPost?.isVisibleOnHome ?? true
  );
  const [seoTitle, setSeoTitle] = useState(initialPost?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState(initialPost?.seoDescription ?? '');
  const [editorMode, setEditorMode] = useState<'write' | 'split' | 'preview'>('split');
  const [isSaving, setIsSaving] = useState(false);

  const estimatedReadingTime = useMemo(() => calculateReadingTime(content), [content]);

  function insertSnippet(snippet: string) {
    const textarea = textareaRef.current;
    if (!textarea) {
      setContent((prev) => `${prev}\n${snippet}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const nextContent = content.slice(0, start) + snippet + content.slice(end);
    setContent(nextContent);

    requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + snippet.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  }

  async function handleSave(targetStatus?: 'DRAFT' | 'PUBLISHED') {
    const finalStatus = targetStatus ?? status;
    setIsSaving(true);

    try {
      const payload = {
        title,
        slug,
        excerpt,
        content,
        coverImage,
        coverImageAlt,
        tags,
        type,
        projectId: projectId === 'none' ? null : projectId,
        status: finalStatus,
        isVisibleOnHome,
        seoTitle,
        seoDescription,
      };

      const endpoint = isEditing
        ? `/api/admin/posts/${initialPost?.id}`
        : '/api/admin/posts';
      const method = isEditing ? 'PATCH' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast({
          title: 'Save failed',
          description: data.error || 'Please check all required fields and try again.',
          variant: 'destructive',
        });
        return;
      }

      setStatus(finalStatus);
      toast({
        title: isEditing ? 'Post updated' : 'Post created',
        description:
          finalStatus === 'PUBLISHED'
            ? 'Published and live on the site.'
            : 'Saved as draft.',
      });

      if (!isEditing && data.post?.id) {
        router.replace(`/admin/posts/${data.post.id}`);
      }
      router.refresh();
    } catch {
      toast({
        title: 'Error',
        description: 'Network error while saving post.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/posts" aria-label="Back to posts">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="font-headline text-2xl font-bold tracking-tight sm:text-3xl">
              {isEditing ? 'Edit Post' : 'Write New Post'}
            </h1>
            <p className="text-xs text-muted-foreground">
              Estimated reading time: {estimatedReadingTime} min read
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEditing && status === 'PUBLISHED' && slug ? (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/blog/${slug}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" /> View Live
              </Link>
            </Button>
          ) : null}
          <Button
            variant="outline"
            onClick={() => handleSave('DRAFT')}
            disabled={isSaving}
          >
            Save Draft
          </Button>
          <Button onClick={() => handleSave('PUBLISHED')} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : status === 'PUBLISHED' ? 'Update Published' : 'Publish'}
          </Button>
        </div>
      </div>

      {/* Metadata Card */}
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-lg">Post Details &amp; Linking</CardTitle>
          <CardDescription>
            Configure title, slug, type, linked project, tags, and homepage visibility.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="post-title">Title</Label>
              <Input
                id="post-title"
                required
                value={title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setTitle(nextTitle);
                  if (!slugManuallyEdited) {
                    setSlug(slugify(nextTitle));
                  }
                }}
                placeholder="Designing a Multi-Tenant SaaS Architecture..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="post-slug">URL Slug (/blog/{slug || 'your-slug'})</Label>
              <Input
                id="post-slug"
                value={slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="multi-tenant-saas-architecture"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="post-excerpt">Excerpt</Label>
            <Textarea
              id="post-excerpt"
              rows={2}
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="A crisp 1-2 sentence summary shown on blog cards and OpenGraph previews..."
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Post Type</Label>
              <Select
                value={type}
                onValueChange={(val: 'BLOG' | 'PROJECT_CASE_STUDY') => setType(val)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BLOG">Engineering Blog</SelectItem>
                  <SelectItem value="PROJECT_CASE_STUDY">Project Case Study</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Associated Project (Optional)</Label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (Standalone)</SelectItem>
                  {projects.map((proj) => (
                    <SelectItem key={proj.id} value={proj.id}>
                      {proj.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(val: 'DRAFT' | 'PUBLISHED') => setStatus(val)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFT">DRAFT</SelectItem>
                  <SelectItem value="PUBLISHED">PUBLISHED</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="post-tags">Tags</Label>
              <TagInput
                id="post-tags"
                value={tags}
                onChange={setTags}
                placeholder="Java, System Design, MongoDB..."
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <Label htmlFor="post-home-visible" className="text-sm font-medium">
                  Show in Homepage Recent Posts
                </Label>
                <p className="text-xs text-muted-foreground">
                  Includes this post in the Recent Posts section when published.
                </p>
              </div>
              <Switch
                id="post-home-visible"
                checked={isVisibleOnHome}
                onCheckedChange={setIsVisibleOnHome}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="post-cover">Cover Image URL</Label>
              <Input
                id="post-cover"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://placehold.co/1200x630.png"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="post-cover-alt">Cover Image Alt Text</Label>
              <Input
                id="post-cover-alt"
                value={coverImageAlt}
                onChange={(e) => setCoverImageAlt(e.target.value)}
                placeholder="System architecture diagram"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Markdown Editor + Live Preview */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="font-headline text-lg">Markdown Content</CardTitle>
            <CardDescription>
              Supports headings, GFM tables, lists, callout blockquotes, images, and syntax-highlighted code blocks.
            </CardDescription>
          </div>
          <Tabs
            value={editorMode}
            onValueChange={(val) => setEditorMode(val as 'write' | 'split' | 'preview')}
          >
            <TabsList>
              <TabsTrigger value="write">Write</TabsTrigger>
              <TabsTrigger value="split">Split</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Quick Toolbar */}
          {editorMode !== 'preview' ? (
            <div className="flex flex-wrap gap-1.5 rounded-lg border border-border bg-muted/40 p-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => insertSnippet('\n## Section Heading\n')}
                title="Heading 2"
              >
                <Heading2 className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => insertSnippet('\n### Subsection\n')}
                title="Heading 3"
              >
                <Heading3 className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => insertSnippet('**bold text**')}
                title="Bold"
              >
                <Bold className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => insertSnippet('\n- First item\n- Second item\n')}
                title="Bullet List"
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  insertSnippet('\n> **Key Callout:** Highlight an important trade-off or metric.\n')
                }
                title="Callout Blockquote"
              >
                <Quote className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  insertSnippet('\n```typescript\n// Add your code snippet\n```\n')
                }
                title="Code Block"
              >
                <Code2 className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => insertSnippet('[link text](https://example.com)')}
                title="Link"
              >
                <Link2 className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  insertSnippet('\n![Image description](https://placehold.co/1200x630.png)\n')
                }
                title="Image"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>
            </div>
          ) : null}

          <div
            className={
              editorMode === 'split'
                ? 'grid gap-4 lg:grid-cols-2'
                : 'grid gap-4 grid-cols-1'
            }
          >
            {editorMode !== 'preview' ? (
              <Textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={22}
                placeholder="Write your engineering post or case study in Markdown..."
                className="min-h-[480px] font-mono text-sm leading-6"
              />
            ) : null}

            {editorMode !== 'write' ? (
              <div className="min-h-[480px] max-h-[680px] overflow-y-auto rounded-lg border border-border bg-card p-6">
                {content.trim() ? (
                  <MarkdownRenderer content={content} />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Live preview will appear here as you write...
                  </p>
                )}
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* SEO Fields */}
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-lg">SEO &amp; OpenGraph Metadata</CardTitle>
          <CardDescription>
            Optional overrides for search engine titles and social share descriptions.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="post-seo-title">SEO Title</Label>
            <Input
              id="post-seo-title"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder={title || 'Defaults to post title'}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="post-seo-description">SEO Description</Label>
            <Input
              id="post-seo-description"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder={excerpt || 'Defaults to post excerpt'}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
