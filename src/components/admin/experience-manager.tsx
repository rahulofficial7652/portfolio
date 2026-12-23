'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, GraduationCap, Plus, Save, Trash2 } from 'lucide-react';
import type { SiteConfigDTO } from '@/lib/portfolio-service';
import type { ExperienceKind, IExperienceItem, ISkillCategory } from '@/models/SiteConfig';
import { useToast } from '@/hooks/use-toast';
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
import { Textarea } from '@/components/ui/textarea';
import { TagInput } from './tag-input';

type ExperienceManagerProps = {
  initialConfig: SiteConfigDTO;
};

export function ExperienceManager({ initialConfig }: ExperienceManagerProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [skillCategories, setSkillCategories] = useState<ISkillCategory[]>(
    initialConfig.skillCategories
  );
  const [experiences, setExperiences] = useState<IExperienceItem[]>(
    initialConfig.experiences
  );
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsSaving(true);

    try {
      const cleanedSkills = skillCategories.filter((c) => c.name.trim().length > 0);
      const cleanedExperiences = experiences.filter(
        (e) => e.title.trim().length > 0 && e.issuer.trim().length > 0
      );

      const response = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillCategories: cleanedSkills,
          experiences: cleanedExperiences,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast({
          title: 'Save failed',
          description: data.error || 'Could not save skills and education.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Skills & Education updated',
        description: 'Changes are now live on your portfolio homepage.',
      });
      router.refresh();
    } catch {
      toast({
        title: 'Error',
        description: 'Network error while saving.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 bg-clip-text text-transparent">
          Skills, Experience &amp; Education
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your technical skill categories and add work experience, training, or degrees.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Skills Categories */}
        <Card className="border-amber-500/20">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="font-headline text-xl">Technical Skill Categories</CardTitle>
              <CardDescription>Group skills like Backend, Database, Cloud, and Frontend.</CardDescription>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                setSkillCategories((prev) => [...prev, { name: '', skills: [] }])
              }
            >
              <Plus className="mr-1.5 h-4 w-4" /> Add Category
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {skillCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6 border border-dashed rounded-lg">
                No skill categories yet. Click &ldquo;Add Category&rdquo; to start.
              </p>
            ) : (
              skillCategories.map((category, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-border bg-muted/30 p-4 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-1 space-y-1">
                      <Label>Category Name</Label>
                      <Input
                        value={category.name}
                        onChange={(e) =>
                          setSkillCategories((prev) =>
                            prev.map((c, idx) =>
                              idx === index ? { ...c, name: e.target.value } : c
                            )
                          )
                        }
                        placeholder="Backend Skills"
                      />
                    </div>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="mt-5 text-destructive hover:text-destructive"
                      onClick={() =>
                        setSkillCategories((prev) => prev.filter((_, idx) => idx !== index))
                      }
                      aria-label="Remove skill category"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-1">
                    <Label>Skills</Label>
                    <TagInput
                      value={category.skills}
                      onChange={(nextSkills) =>
                        setSkillCategories((prev) =>
                          prev.map((c, idx) =>
                            idx === index ? { ...c, skills: nextSkills } : c
                          )
                        )
                      }
                      placeholder="Java, Spring Boot, REST APIs..."
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Experience & Education */}
        <Card className="border-orange-500/20">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="font-headline text-xl">Experience &amp; Education</CardTitle>
              <CardDescription>Displayed in chronological order on your portfolio timeline.</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setExperiences((prev) => [
                    ...prev,
                    { title: '', issuer: '', date: '', description: '', kind: 'EXPERIENCE' },
                  ])
                }
              >
                <Briefcase className="mr-1.5 h-4 w-4" /> Add Experience
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setExperiences((prev) => [
                    ...prev,
                    { title: '', issuer: '', date: '', description: '', kind: 'EDUCATION' },
                  ])
                }
              >
                <GraduationCap className="mr-1.5 h-4 w-4" /> Add Education
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {experiences.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6 border border-dashed rounded-lg">
                No entries yet. Add your work experience or education above.
              </p>
            ) : (
              experiences.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-border bg-muted/30 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      {item.kind === 'EDUCATION' ? (
                        <GraduationCap className="h-4 w-4 text-amber-400" />
                      ) : (
                        <Briefcase className="h-4 w-4 text-indigo-400" />
                      )}
                      Entry #{index + 1}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() =>
                        setExperiences((prev) => prev.filter((_, idx) => idx !== index))
                      }
                    >
                      <Trash2 className="mr-1 h-4 w-4" /> Remove
                    </Button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-1 sm:col-span-2">
                      <Label>Title / Degree</Label>
                      <Input
                        required
                        value={item.title}
                        onChange={(e) =>
                          setExperiences((prev) =>
                            prev.map((entry, idx) =>
                              idx === index ? { ...entry, title: e.target.value } : entry
                            )
                          )
                        }
                        placeholder="Bachelor of Arts (BA)"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Type</Label>
                      <Select
                        value={item.kind}
                        onValueChange={(val: ExperienceKind) =>
                          setExperiences((prev) =>
                            prev.map((entry, idx) =>
                              idx === index ? { ...entry, kind: val } : entry
                            )
                          )
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="EXPERIENCE">Experience</SelectItem>
                          <SelectItem value="EDUCATION">Education</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label>Date</Label>
                      <Input
                        required
                        value={item.date}
                        onChange={(e) =>
                          setExperiences((prev) =>
                            prev.map((entry, idx) =>
                              idx === index ? { ...entry, date: e.target.value } : entry
                            )
                          )
                        }
                        placeholder="2023 - Present"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label>Organization / University</Label>
                    <Input
                      required
                      value={item.issuer}
                      onChange={(e) =>
                        setExperiences((prev) =>
                          prev.map((entry, idx) =>
                            idx === index ? { ...entry, issuer: e.target.value } : entry
                          )
                        )
                      }
                      placeholder="University or Company Name"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label>Description</Label>
                    <Textarea
                      required
                      rows={2}
                      value={item.description}
                      onChange={(e) =>
                        setExperiences((prev) =>
                          prev.map((entry, idx) =>
                            idx === index ? { ...entry, description: e.target.value } : entry
                          )
                        )
                      }
                      placeholder="Brief summary of responsibilities, learnings, or achievements..."
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSaving}
            className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white hover:opacity-90"
          >
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Skills & Education'}
          </Button>
        </div>
      </form>
    </div>
  );
}
