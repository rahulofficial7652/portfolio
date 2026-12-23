'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  ExternalLink,
  Link2,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import type { AdminPostOptionDTO, AdminProjectDTO } from '@/lib/admin-service';
import { slugify } from '@/lib/content-utils';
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
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { TagInput } from './tag-input';

type ProjectsManagerProps = {
  initialProjects: AdminProjectDTO[];
  availablePosts: AdminPostOptionDTO[];
};

type ProjectFormState = {
  id?: string;
  title: string;
  slug: string;
  shortDescription: string;
  techStack: string[];
  liveDemoUrl: string;
  githubUrl: string;
  coverImage: string;
  aiHint: string;
  blogPostId: string;
  isVisibleOnHome: boolean;
  isFeatured: boolean;
  displayOrder: number;
  status: 'DRAFT' | 'PUBLISHED';
};

const EMPTY_FORM: ProjectFormState = {
  title: '',
  slug: '',
  shortDescription: '',
  techStack: [],
  liveDemoUrl: '',
  githubUrl: '',
  coverImage: '',
  aiHint: '',
  blogPostId: 'none',
  isVisibleOnHome: true,
  isFeatured: false,
  displayOrder: 0,
  status: 'PUBLISHED',
};

export function ProjectsManager({ initialProjects, availablePosts }: ProjectsManagerProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [projects, setProjects] = useState<AdminProjectDTO[]>(initialProjects);
  const [formOpen, setFormOpen] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [formState, setFormState] = useState<ProjectFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const [linkDialogProject, setLinkDialogProject] = useState<AdminProjectDTO | null>(null);
  const [selectedLinkPostId, setSelectedLinkPostId] = useState<string>('none');
  const [deleteTarget, setDeleteTarget] = useState<AdminProjectDTO | null>(null);
  const [orderEdits, setOrderEdits] = useState<Record<string, string>>({});

  async function refreshProjects() {
    const res = await fetch('/api/admin/projects', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setProjects(data.projects ?? []);
    }
    router.refresh();
  }

  function openCreateDialog() {
    const nextOrder =
      projects.length > 0 ? Math.max(...projects.map((p) => p.displayOrder)) + 1 : 1;
    setFormState({ ...EMPTY_FORM, displayOrder: nextOrder });
    setSlugManuallyEdited(false);
    setFormOpen(true);
  }

  function openEditDialog(project: AdminProjectDTO) {
    setFormState({
      id: project.id,
      title: project.title,
      slug: project.slug,
      shortDescription: project.shortDescription,
      techStack: project.techStack,
      liveDemoUrl: project.liveDemoUrl,
      githubUrl: project.githubUrl,
      coverImage: project.coverImage,
      aiHint: project.aiHint,
      blogPostId: project.blogPostId ?? 'none',
      isVisibleOnHome: project.isVisibleOnHome,
      isFeatured: project.isFeatured,
      displayOrder: project.displayOrder,
      status: project.status,
    });
    setSlugManuallyEdited(true);
    setFormOpen(true);
  }

  function openLinkDialog(project: AdminProjectDTO) {
    setLinkDialogProject(project);
    setSelectedLinkPostId(project.blogPostId ?? 'none');
  }

  async function handleFormSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsSaving(true);

    try {
      const payload = {
        title: formState.title,
        slug: formState.slug,
        shortDescription: formState.shortDescription,
        techStack: formState.techStack,
        liveDemoUrl: formState.liveDemoUrl,
        githubUrl: formState.githubUrl,
        coverImage: formState.coverImage,
        aiHint: formState.aiHint,
        blogPostId: formState.blogPostId === 'none' ? null : formState.blogPostId,
        isVisibleOnHome: formState.isVisibleOnHome,
        isFeatured: formState.isFeatured,
        displayOrder: Number(formState.displayOrder) || 0,
        status: formState.status,
      };

      const isEditing = Boolean(formState.id);
      const endpoint = isEditing
        ? `/api/admin/projects/${formState.id}`
        : '/api/admin/projects';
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
          description: data.error || 'Could not save project.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: isEditing ? 'Project updated' : 'Project created',
        description: `"${formState.title}" has been saved.`,
      });
      setFormOpen(false);
      await refreshProjects();
    } catch {
      toast({
        title: 'Error',
        description: 'Network error while saving project.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function patchProject(
    id: string,
    patch: Record<string, unknown>,
    successMessage?: string
  ) {
    try {
      const response = await fetch(`/api/admin/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast({
          title: 'Update failed',
          description: data.error || 'Could not update project.',
          variant: 'destructive',
        });
        return false;
      }

      if (successMessage) {
        toast({ title: 'Updated', description: successMessage });
      }
      await refreshProjects();
      return true;
    } catch {
      toast({
        title: 'Update failed',
        description: 'Network error while updating project.',
        variant: 'destructive',
      });
      return false;
    }
  }

  async function handleSaveLink() {
    if (!linkDialogProject) return;
    setIsSaving(true);
    const ok = await patchProject(
      linkDialogProject.id,
      { blogPostId: selectedLinkPostId === 'none' ? null : selectedLinkPostId },
      'Linked case study / post updated.'
    );
    setIsSaving(false);
    if (ok) {
      setLinkDialogProject(null);
    }
  }

  async function handleDeleteProject() {
    if (!deleteTarget) return;
    setIsSaving(true);
    try {
      const response = await fetch(`/api/admin/projects/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast({
          title: 'Delete failed',
          description: data.error || 'Could not delete project.',
          variant: 'destructive',
        });
        return;
      }
      toast({
        title: 'Project deleted',
        description: `"${deleteTarget.title}" was deleted.`,
      });
      setDeleteTarget(null);
      await refreshProjects();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Projects Manager</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, reorder, publish, and link projects to engineering case studies.
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 h-4 w-4" /> New Project
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-xl">All Projects ({projects.length})</CardTitle>
          <CardDescription>
            Adjust display order, homepage visibility, featured badges, and linked posts inline.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {projects.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-10 text-center">
              <p className="text-sm text-muted-foreground">No projects created yet.</p>
              <Button className="mt-4" onClick={openCreateDialog}>
                <Plus className="mr-2 h-4 w-4" /> Add your first project
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead className="w-[100px]">Order</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Home</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead>Linked Blog / Case Study</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => {
                  const orderValue =
                    orderEdits[project.id] ?? String(project.displayOrder);
                  return (
                    <TableRow key={project.id}>
                      <TableCell>
                        <div className="max-w-xs space-y-1">
                          <div className="font-medium leading-tight">{project.title}</div>
                          <div className="truncate text-xs text-muted-foreground">
                            /{project.slug}
                          </div>
                          <div className="flex flex-wrap gap-1 pt-1">
                            {project.techStack.slice(0, 4).map((tech) => (
                              <Badge key={tech} variant="outline" className="text-[11px]">
                                {tech}
                              </Badge>
                            ))}
                            {project.techStack.length > 4 ? (
                              <Badge variant="outline" className="text-[11px]">
                                +{project.techStack.length - 4}
                              </Badge>
                            ) : null}
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            value={orderValue}
                            onChange={(e) =>
                              setOrderEdits((prev) => ({
                                ...prev,
                                [project.id]: e.target.value,
                              }))
                            }
                            onBlur={() => {
                              const parsed = Number(orderValue);
                              if (!Number.isNaN(parsed) && parsed !== project.displayOrder) {
                                void patchProject(project.id, { displayOrder: parsed });
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const parsed = Number(orderValue);
                                if (!Number.isNaN(parsed) && parsed !== project.displayOrder) {
                                  void patchProject(project.id, { displayOrder: parsed });
                                }
                              }
                            }}
                            className="h-8 w-16 text-center"
                            aria-label={`Display order for ${project.title}`}
                          />
                        </div>
                      </TableCell>

                      <TableCell>
                        <Button
                          size="sm"
                          variant={project.status === 'PUBLISHED' ? 'default' : 'secondary'}
                          className="h-7 px-2.5 text-xs"
                          onClick={() =>
                            patchProject(project.id, {
                              status: project.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED',
                            })
                          }
                        >
                          {project.status}
                        </Button>
                      </TableCell>

                      <TableCell>
                        <Switch
                          checked={project.isVisibleOnHome}
                          onCheckedChange={(checked) =>
                            patchProject(project.id, { isVisibleOnHome: checked })
                          }
                          aria-label={`Toggle homepage visibility for ${project.title}`}
                        />
                      </TableCell>

                      <TableCell>
                        <button
                          type="button"
                          onClick={() =>
                            patchProject(project.id, { isFeatured: !project.isFeatured })
                          }
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                            project.isFeatured
                              ? 'bg-amber-500/15 text-amber-500'
                              : 'bg-muted text-muted-foreground hover:text-foreground'
                          }`}
                          aria-label={`Toggle featured for ${project.title}`}
                        >
                          <Star className={`h-3.5 w-3.5 ${project.isFeatured ? 'fill-current' : ''}`} />
                          {project.isFeatured ? 'Featured' : 'Standard'}
                        </button>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-1.5">
                          {project.linkedPostTitle ? (
                            <div className="flex items-center gap-1.5 text-xs">
                              <Badge
                                variant={
                                  project.linkedPostStatus === 'PUBLISHED'
                                    ? 'secondary'
                                    : 'outline'
                                }
                                className="max-w-[170px] truncate"
                              >
                                {project.linkedPostTitle}
                              </Badge>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">Not linked</span>
                          )}
                          <div className="flex flex-wrap gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2 text-xs"
                              onClick={() => openLinkDialog(project)}
                            >
                              <Link2 className="mr-1 h-3 w-3" />
                              {project.blogPostId ? 'Change Link' : 'Write / Link Blog'}
                            </Button>
                            {project.blogPostId ? (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-xs"
                                asChild
                              >
                                <Link href={`/admin/posts/${project.blogPostId}`}>
                                  <BookOpen className="mr-1 h-3 w-3" /> Edit Post
                                </Link>
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {project.liveDemoUrl ? (
                            <Button size="icon" variant="ghost" asChild title="Live Demo">
                              <a
                                href={project.liveDemoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          ) : null}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEditDialog(project)}
                            aria-label={`Edit ${project.title}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget(project)}
                            aria-label={`Delete ${project.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Project Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline text-xl">
              {formState.id ? 'Edit Project' : 'Create New Project'}
            </DialogTitle>
            <DialogDescription>
              Configure project details, URLs, display ordering, and optional case study link.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="project-title">Title</Label>
                <Input
                  id="project-title"
                  required
                  value={formState.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setFormState((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: slugManuallyEdited ? prev.slug : slugify(nextTitle),
                    }));
                  }}
                  placeholder="Cardexa — Multi-Tenant SaaS"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="project-slug">Slug</Label>
                <Input
                  id="project-slug"
                  value={formState.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setFormState((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                  }}
                  placeholder="cardexa-multi-tenant-saas"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-description">Short Description</Label>
              <Textarea
                id="project-description"
                required
                rows={3}
                value={formState.shortDescription}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, shortDescription: e.target.value }))
                }
                placeholder="Concise summary shown on project cards..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-tech">Tech Stack</Label>
              <TagInput
                id="project-tech"
                value={formState.techStack}
                onChange={(next) => setFormState((prev) => ({ ...prev, techStack: next }))}
                placeholder="Next.js, Spring Boot, PostgreSQL..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="project-demo">Live Demo URL</Label>
                <Input
                  id="project-demo"
                  value={formState.liveDemoUrl}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, liveDemoUrl: e.target.value }))
                  }
                  placeholder="https://example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project-github">GitHub URL</Label>
                <Input
                  id="project-github"
                  value={formState.githubUrl}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, githubUrl: e.target.value }))
                  }
                  placeholder="https://github.com/..."
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="project-image">Cover Image URL</Label>
                <Input
                  id="project-image"
                  value={formState.coverImage}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, coverImage: e.target.value }))
                  }
                  placeholder="https://placehold.co/600x400.png"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project-ai-hint">Image Alt / AI Hint</Label>
                <Input
                  id="project-ai-hint"
                  value={formState.aiHint}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, aiHint: e.target.value }))
                  }
                  placeholder="dashboard preview"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="project-order">Display Order</Label>
                <Input
                  id="project-order"
                  type="number"
                  value={formState.displayOrder}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      displayOrder: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formState.status}
                  onValueChange={(val: 'DRAFT' | 'PUBLISHED') =>
                    setFormState((prev) => ({ ...prev, status: val }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PUBLISHED">PUBLISHED</SelectItem>
                    <SelectItem value="DRAFT">DRAFT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Linked Post / Case Study</Label>
                <Select
                  value={formState.blogPostId}
                  onValueChange={(val) =>
                    setFormState((prev) => ({ ...prev, blogPostId: val }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {availablePosts.map((post) => (
                      <SelectItem key={post.id} value={post.id}>
                        {post.title} ({post.status})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <Switch
                  id="project-visible"
                  checked={formState.isVisibleOnHome}
                  onCheckedChange={(checked) =>
                    setFormState((prev) => ({ ...prev, isVisibleOnHome: checked }))
                  }
                />
                <Label htmlFor="project-visible">Visible on Homepage</Label>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  id="project-featured"
                  checked={formState.isFeatured}
                  onCheckedChange={(checked) =>
                    setFormState((prev) => ({ ...prev, isFeatured: checked }))
                  }
                />
                <Label htmlFor="project-featured">Featured Project</Label>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : formState.id ? 'Save Changes' : 'Create Project'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Link / Write Project Blog Dialog */}
      <Dialog
        open={Boolean(linkDialogProject)}
        onOpenChange={(open) => {
          if (!open) setLinkDialogProject(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-headline">Write or Link Project Blog</DialogTitle>
            <DialogDescription>
              Connect &ldquo;{linkDialogProject?.title}&rdquo; to an existing post or start a new
              dedicated project case study.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Link Existing Post</Label>
              <Select value={selectedLinkPostId} onValueChange={setSelectedLinkPostId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a post..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No linked post (Unlink)</SelectItem>
                  {availablePosts.map((post) => (
                    <SelectItem key={post.id} value={post.id}>
                      {post.title} — {post.status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {linkDialogProject ? (
              <div className="rounded-lg border border-dashed border-border p-3">
                <p className="text-xs text-muted-foreground mb-2">
                  Or create a brand-new case study pre-linked to this project:
                </p>
                <Button variant="secondary" size="sm" asChild className="w-full">
                  <Link
                    href={`/admin/posts/new?projectId=${linkDialogProject.id}&type=PROJECT_CASE_STUDY`}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Write New Case Study for This Project
                  </Link>
                </Button>
              </div>
            ) : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setLinkDialogProject(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveLink} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Link'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &ldquo;{deleteTarget?.title}&rdquo;? Linked blog
              posts will remain intact as standalone posts.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteProject} disabled={isSaving}>
              {isSaving ? 'Deleting...' : 'Delete Project'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
