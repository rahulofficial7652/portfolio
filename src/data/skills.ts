import type { LucideIcon } from 'lucide-react';
import {
  Code,
  Server,
  Database,
  GitMerge,
  Wind,
  Cloud,
  
} from 'lucide-react';

export type SkillCategory = {
  name: string;
  skills: Skill[];
};

export type Skill = {
  name: string;
  icon: LucideIcon;
};

export const skills: SkillCategory[] = [
  {
    name: 'Backend Skills',
    skills: [
      { name: 'Java', icon: Code },
      { name: 'Spring Boot', icon: Server },
      { name: 'REST APIs', icon: Server },
    ],
  },
  {
    name: 'Database',
    skills: [
      { name: 'PostgreSQL', icon: Database },   
      { name: 'MongoDB', icon: Database },
      { name: 'My SQL', icon: Database },


    ],
  },
  {
    name: 'Cloud and tools',
    skills: [
      { name: 'AWS Lambda', icon: Wind },
      { name: 'AWS S3', icon: Cloud },
      { name: 'Git', icon: GitMerge },
    ],
  },
  {
    name: 'Frontend',
    skills: [
      { name: 'Next.js', icon: Code },
      { name: 'React', icon: Code },
      { name: 'Tailwind CSS', icon: Wind },
      { name: 'Shadcn UI', icon: Wind },
      { name: 'TypeScript', icon: Code },
    ],
  },
];