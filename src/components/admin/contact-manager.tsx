'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import type { SiteConfigDTO } from '@/lib/portfolio-service';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type ContactManagerProps = {
  initialConfig: SiteConfigDTO;
};

export function ContactManager({ initialConfig }: ContactManagerProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [contactHeading, setContactHeading] = useState(initialConfig.contactHeading);
  const [contactSubheading, setContactSubheading] = useState(initialConfig.contactSubheading);
  const [contactEmail, setContactEmail] = useState(initialConfig.contactEmail);
  const [githubUrl, setGithubUrl] = useState(initialConfig.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(initialConfig.linkedinUrl);
  const [instagramUrl, setInstagramUrl] = useState(initialConfig.instagramUrl);
  const [instagramHandle, setInstagramHandle] = useState(initialConfig.instagramHandle);
  const [twitterUrl, setTwitterUrl] = useState(initialConfig.twitterUrl);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactHeading,
          contactSubheading,
          contactEmail,
          githubUrl,
          linkedinUrl,
          instagramUrl,
          instagramHandle,
          twitterUrl,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast({
          title: 'Save failed',
          description: data.error || 'Could not update contact information.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Contact & Social links updated',
        description: 'Contact section, Footer, and email destination are updated.',
      });
      router.refresh();
    } catch {
      toast({
        title: 'Error',
        description: 'Network error while saving contact info.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight bg-gradient-to-r from-rose-400 via-pink-400 to-fuchsia-400 bg-clip-text text-transparent">
          Contact &amp; Social Links
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update the Contact section, Footer icons, and where contact form emails are delivered.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="border-rose-500/20">
          <CardHeader>
            <CardTitle className="font-headline text-xl">Contact Section Text</CardTitle>
            <CardDescription>Displayed at the top of the Get In Touch card.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="contact-heading">Heading</Label>
              <Input
                id="contact-heading"
                value={contactHeading}
                onChange={(e) => setContactHeading(e.target.value)}
                placeholder="Get In Touch"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-subheading">Subheading</Label>
              <Textarea
                id="contact-subheading"
                rows={2}
                value={contactSubheading}
                onChange={(e) => setContactSubheading(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-email">Primary Email (also receives contact form emails)</Label>
              <Input
                id="contact-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-pink-500/20">
          <CardHeader>
            <CardTitle className="font-headline text-xl">Social Profiles</CardTitle>
            <CardDescription>Leave any URL blank to hide it cleanly from the public site.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="github-url">GitHub URL</Label>
              <Input
                id="github-url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="linkedin-url">LinkedIn URL</Label>
              <Input
                id="linkedin-url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://www.linkedin.com/in/username"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="instagram-url">Instagram URL</Label>
                <Input
                  id="instagram-url"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  placeholder="https://www.instagram.com/username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="instagram-handle">Instagram Display Text</Label>
                <Input
                  id="instagram-handle"
                  value={instagramHandle}
                  onChange={(e) => setInstagramHandle(e.target.value)}
                  placeholder="instagram.com/username"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="twitter-url">Twitter / X URL (Optional)</Label>
              <Input
                id="twitter-url"
                value={twitterUrl}
                onChange={(e) => setTwitterUrl(e.target.value)}
                placeholder="https://x.com/username"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSaving}
            className="bg-gradient-to-r from-rose-600 via-pink-600 to-fuchsia-600 text-white hover:opacity-90"
          >
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Contact Info'}
          </Button>
        </div>
      </form>
    </div>
  );
}
