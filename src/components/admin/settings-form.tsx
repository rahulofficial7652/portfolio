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
import { Switch } from '@/components/ui/switch';

type SettingsFormProps = {
  initialConfig: SiteConfigDTO;
};

type SectionTogglesState = Pick<
  SiteConfigDTO,
  | 'showProjectsSection'
  | 'showRecentPostsSection'
  | 'showSkillsSection'
  | 'showAchievementsSection'
  | 'showContactSection'
  | 'maxHomeProjects'
  | 'maxHomePosts'
>;

const SECTION_TOGGLES: Array<{
  key: keyof Pick<
    SectionTogglesState,
    | 'showProjectsSection'
    | 'showRecentPostsSection'
    | 'showSkillsSection'
    | 'showAchievementsSection'
    | 'showContactSection'
  >;
  label: string;
  description: string;
}> = [
  {
    key: 'showProjectsSection',
    label: 'Projects Section',
    description: 'Display selected visible projects on the main portfolio page.',
  },
  {
    key: 'showRecentPostsSection',
    label: 'Recent Posts & Case Studies Section',
    description: 'Display the Recent Engineering Posts section on the homepage.',
  },
  {
    key: 'showSkillsSection',
    label: 'Technical Skills Section',
    description: 'Show the categorized technical skills grid.',
  },
  {
    key: 'showAchievementsSection',
    label: 'Experience & Education Section',
    description: 'Show the experience and education timeline.',
  },
  {
    key: 'showContactSection',
    label: 'Contact Section',
    description: 'Show the contact details and inquiry form.',
  },
];

export function SettingsForm({ initialConfig }: SettingsFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [config, setConfig] = useState<SectionTogglesState>({
    showProjectsSection: initialConfig.showProjectsSection,
    showRecentPostsSection: initialConfig.showRecentPostsSection,
    showSkillsSection: initialConfig.showSkillsSection,
    showAchievementsSection: initialConfig.showAchievementsSection,
    showContactSection: initialConfig.showContactSection,
    maxHomeProjects: initialConfig.maxHomeProjects,
    maxHomePosts: initialConfig.maxHomePosts,
  });
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast({
          title: 'Failed to save settings',
          description: data.error || 'Could not update site configuration.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Homepage settings updated',
        description: 'Changes are now live on the public homepage.',
      });
      router.refresh();
    } catch {
      toast({
        title: 'Error',
        description: 'Network error while updating settings.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
          Homepage Controls
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Control which sections render on your public portfolio and how many items appear.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="border-cyan-500/20">
          <CardHeader>
            <CardTitle className="font-headline text-xl">Section Visibility</CardTitle>
            <CardDescription>Toggle individual homepage sections on or off instantly.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {SECTION_TOGGLES.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="space-y-0.5">
                  <Label htmlFor={`setting-${item.key}`} className="text-base font-medium">
                    {item.label}
                  </Label>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
                <Switch
                  id={`setting-${item.key}`}
                  checked={config[item.key]}
                  onCheckedChange={(checked) =>
                    setConfig((prev) => ({ ...prev, [item.key]: checked }))
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-xl">Display Limits</CardTitle>
            <CardDescription>
              Maximum number of published items rendered on the homepage.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="max-home-projects">Max Homepage Projects</Label>
              <Input
                id="max-home-projects"
                type="number"
                min={1}
                max={24}
                value={config.maxHomeProjects}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    maxHomeProjects: Math.max(1, Math.min(24, Number(e.target.value) || 1)),
                  }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max-home-posts">Max Homepage Recent Posts</Label>
              <Input
                id="max-home-posts"
                type="number"
                min={1}
                max={24}
                value={config.maxHomePosts}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    maxHomePosts: Math.max(1, Math.min(24, Number(e.target.value) || 1)),
                  }))
                }
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSaving}
            className="bg-gradient-to-r from-indigo-600 to-cyan-600 text-white hover:opacity-90"
          >
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}
