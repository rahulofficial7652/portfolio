import type { IExperienceItem, ISkillCategory } from '@/models/SiteConfig';

export type DefaultSiteConfig = {
  showProjectsSection: boolean;
  showRecentPostsSection: boolean;
  showSkillsSection: boolean;
  showAchievementsSection: boolean;
  showContactSection: boolean;
  maxHomeProjects: number;
  maxHomePosts: number;
  siteTitle: string;
  siteDescription: string;
  copyrightName: string;
  profileName: string;
  roleTitle: string;
  heroBio: string;
  profileImage: string;
  resumeUrl: string;
  aboutParagraphs: string[];
  contactHeading: string;
  contactSubheading: string;
  contactEmail: string;
  githubUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  twitterUrl: string;
  skillCategories: ISkillCategory[];
  experiences: IExperienceItem[];
};

/**
 * Clean default site configuration initialized from your existing portfolio details.
 * No dummy projects or dummy blog posts are seeded; add real content via the Admin Panel.
 */
export const DEFAULT_SITE_CONFIG: DefaultSiteConfig = {
  showProjectsSection: true,
  showRecentPostsSection: true,
  showSkillsSection: true,
  showAchievementsSection: true,
  showContactSection: true,
  maxHomeProjects: 6,
  maxHomePosts: 3,

  siteTitle: 'Rahul | Java Backend Developer',
  siteDescription:
    'Portfolio of Rahul — Java Backend Developer building scalable backend systems, APIs, multi-tenant SaaS, and full-stack web apps.',
  copyrightName: 'Rahul',
  profileName: 'Rahul',
  roleTitle: 'Java Backend Developer',
  heroBio:
    'Building clean, scalable backend systems and high-performance APIs. Passionate about system design and clean code.',
  profileImage: '/image.jpg',
  resumeUrl:
    'https://drive.google.com/file/d/1OffKjRUHyZfJIhzkno9BJnJTVEw2u6cR/view?usp=sharing',
  aboutParagraphs: [
    'Hi, I am a backend developer who loves building the logic and systems that keep apps running smoothly. I mostly work with Java and Spring Boot, and I enjoy solving problems around multi-tenant setups and secure backend workflows.',
    'Lately, I have been working on a Multi-Tenant ID Card SaaS platform (handling secure data isolation for vendors and admins) and an e-commerce platform. I use Next.js when handling the full-stack side of things.',
    'I am comfortable designing REST APIs, working with PostgreSQL, MySQL, and MongoDB, and deploying serverless pieces using AWS S3 and Lambda for bulk file processing.',
    'Right now, I am sharpening my Data Structures & Algorithms (DSA) skills and learning deeper System Design concepts to build even more scalable software.',
  ],

  contactHeading: 'Get In Touch',
  contactSubheading:
    'Have a project in mind or just want to say hi? My inbox is always open.',
  contactEmail: 'rahulofficial7652@gmail.com',
  githubUrl: 'https://github.com/rahulofficial7652',
  linkedinUrl: 'https://www.linkedin.com/in/rahul-rahul-807435370',
  instagramUrl: 'https://www.instagram.com/rahulofficial7652',
  instagramHandle: 'instagram.com/rahulofficial7652',
  twitterUrl: '',

  skillCategories: [
    { name: 'Backend Skills', skills: ['Java', 'Spring Boot', 'REST APIs'] },
    { name: 'Database', skills: ['PostgreSQL', 'MongoDB', 'MySQL'] },
    { name: 'Cloud & Tools', skills: ['AWS Lambda', 'AWS S3', 'Git'] },
    { name: 'Frontend', skills: ['Next.js', 'React', 'Tailwind CSS', 'Shadcn UI', 'TypeScript'] },
  ],

  experiences: [
    {
      title: 'Full Stack Web Development',
      issuer: 'AccioJob',
      date: '2025 - Present',
      description:
        'Intensive development program focused on full-stack engineering, building end-to-end applications, and integrating scalable frontends with robust database solutions.',
      kind: 'EXPERIENCE',
    },
    {
      title: 'Advanced Java Backend Architecture',
      issuer: 'AccioJob',
      date: '2025 - Present',
      description:
        'Deep-diving into Java enterprise development, core Data Structures & Algorithms (DSA), and object-oriented systems for secure REST APIs and multi-tenant architectures.',
      kind: 'EXPERIENCE',
    },
    {
      title: 'Bachelor of Arts (BA)',
      issuer: 'Mahatma Gandhi Kashi Vidyapeeth University',
      date: '2023',
      description:
        'Developed strong analytical thinking, structured communication, and problem-solving skills.',
      kind: 'EDUCATION',
    },
  ],
};
