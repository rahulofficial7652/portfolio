'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import type { SiteConfigDTO } from '@/lib/portfolio-service';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type ProfileManagerProps = {
  initialConfig: SiteConfigDTO;
};

export function ProfileManager({ initialConfig }: ProfileManagerProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [profileName, setProfileName] = useState(initialConfig.profileName);
  const [roleTitle, setRoleTitle] = useState(initialConfig.roleTitle);
  const [heroBio, setHeroBio] = useState(initialConfig.heroBio);
  const [profileImage, setProfileImage] = useState(initialConfig.profileImage);
  const [resumeUrl, setResumeUrl] = useState(initialConfig.resumeUrl);
  const [aboutParagraphs, setAboutParagraphs] = useState<string[]>(
    initialConfig.aboutParagraphs.length > 0 ? initialConfig.aboutParagraphs : ['']
  );
  const [siteTitle, setSiteTitle] = useState(initialConfig.siteTitle);
  const [siteDescription, setSiteDescription] = useState(initialConfig.siteDescription);
  const [copyrightName, setCopyrightName] = useState(initialConfig.copyrightName);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileName,
          roleTitle,
          heroBio,
          profileImage,
          resumeUrl,
          aboutParagraphs: aboutParagraphs.map((p) => p.trim()).filter(Boolean),
          siteTitle,
          siteDescription,
          copyrightName,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast({
          title: 'Save failed',
          description: data.error || 'Could not update profile & resume.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Profile & Resume updated',
        description: 'Your public Hero, About, Resume link, and SEO metadata are now live.',
      });
      router.refresh();
    } catch {
      toast({
        title: 'Error',
        description: 'Network error while saving profile.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
          Profile, About &amp; Resume
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your Hero section, profile photo, downloadable Resume link, About Me bio, and SEO settings.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="border-sky-500/20">
          <CardHeader>
            <CardTitle className="font-headline text-xl">Hero &amp; Resume Link</CardTitle>
            <CardDescription>Displayed at the top of your portfolio homepage.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Display Name</Label>
                <Input
                  id="profile-name"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Rahul"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role-title">Role / Headline</Label>
                <Input
                  id="role-title"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="Java Backend Developer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hero-bio">Hero Tagline</Label>
              <Textarea
                id="hero-bio"
                rows={2}
                value={heroBio}
                onChange={(e) => setHeroBio(e.target.value)}
                placeholder="Building clean, scalable backend systems and high-performance APIs..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-image">Profile Image URL</Label>
                <Input
                  id="profile-image"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  placeholder="/image.jpg or https://..."
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="resume-url">Resume URL</Label>
                  {resumeUrl ? (
                    <a
                      href={resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:underline"
                    >
                      Test Link <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                </div>
                <Input
                  id="resume-url"
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/d/..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-indigo-500/20">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-headline text-xl">About Me Paragraphs</CardTitle>
              <CardDescription>Each box renders as a paragraph in the About section.</CardDescription>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setAboutParagraphs((prev) => [...prev, ''])}
            >
              <Plus className="mr-1.5 h-4 w-4" /> Add Paragraph
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {aboutParagraphs.map((paragraph, index) => (
              <div key={index} className="flex gap-2">
                <Textarea
                  rows={3}
                  value={paragraph}
                  onChange={(e) =>
                    setAboutParagraphs((prev) =>
                      prev.map((item, idx) => (idx === index ? e.target.value : item))
                    )
                  }
                  placeholder={`Paragraph ${index + 1}...`}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="shrink-0 text-destructive hover:text-destructive"
                  onClick={() =>
                    setAboutParagraphs((prev) => prev.filter((_, idx) => idx !== index))
                  }
                  aria-label="Remove paragraph"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-violet-500/20">
          <CardHeader>
            <CardTitle className="font-headline text-xl">SEO &amp; Footer Branding</CardTitle>
            <CardDescription>Controls browser tab title, search description, and footer copyright.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="site-title">Site Title</Label>
                <Input
                  id="site-title"
                  value={siteTitle}
                  onChange={(e) => setSiteTitle(e.target.value)}
                  placeholder="Rahul | Java Backend Developer"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="copyright-name">Copyright Name</Label>
                <Input
                  id="copyright-name"
                  value={copyrightName}
                  onChange={(e) => setCopyrightName(e.target.value)}
                  placeholder="Rahul"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="site-description">Site Meta Description</Label>
              <Textarea
                id="site-description"
                rows={2}
                value={siteDescription}
                onChange={(e) => setSiteDescription(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSaving}
            className="bg-gradient-to-r from-sky-600 via-indigo-600 to-violet-600 text-white hover:opacity-90"
          >
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Profile & Resume'}
          </Button>
        </div>
      </form>
    </div>
  );
}
