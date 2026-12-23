import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type ExperienceKind = 'EXPERIENCE' | 'EDUCATION';

export interface ISkillCategory {
  name: string;
  skills: string[];
}

export interface IExperienceItem {
  title: string;
  issuer: string;
  date: string;
  description: string;
  kind: ExperienceKind;
}

export interface ISiteConfig {
  configKey: string;
  // Section toggles & limits
  showProjectsSection: boolean;
  showRecentPostsSection: boolean;
  showSkillsSection: boolean;
  showAchievementsSection: boolean;
  showContactSection: boolean;
  maxHomeProjects: number;
  maxHomePosts: number;
  // Profile, Hero, Resume & SEO
  siteTitle: string;
  siteDescription: string;
  copyrightName: string;
  profileName: string;
  roleTitle: string;
  heroBio: string;
  profileImage: string;
  resumeUrl: string;
  aboutParagraphs: string[];
  // Contact & Socials
  contactHeading: string;
  contactSubheading: string;
  contactEmail: string;
  githubUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  twitterUrl: string;
  // Skills & Experience / Education
  skillCategories: ISkillCategory[];
  experiences: IExperienceItem[];
  hasSeeded: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SiteConfigDocument extends ISiteConfig, Document {}

const skillCategorySchema = new Schema<ISkillCategory>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    skills: { type: [String], default: [] },
  },
  { _id: false }
);

const experienceItemSchema = new Schema<IExperienceItem>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    issuer: { type: String, required: true, trim: true, maxlength: 140 },
    date: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    kind: {
      type: String,
      enum: ['EXPERIENCE', 'EDUCATION'],
      default: 'EXPERIENCE',
    },
  },
  { _id: false }
);

const siteConfigSchema = new Schema<SiteConfigDocument>(
  {
    configKey: {
      type: String,
      default: 'default',
      unique: true,
      index: true,
    },
    showProjectsSection: { type: Boolean, default: true },
    showRecentPostsSection: { type: Boolean, default: true },
    showSkillsSection: { type: Boolean, default: true },
    showAchievementsSection: { type: Boolean, default: true },
    showContactSection: { type: Boolean, default: true },
    maxHomeProjects: { type: Number, default: 6, min: 1, max: 24 },
    maxHomePosts: { type: Number, default: 3, min: 1, max: 24 },

    siteTitle: { type: String, default: 'Rahul | Java Backend Developer', trim: true, maxlength: 120 },
    siteDescription: {
      type: String,
      default: 'Portfolio of Rahul — Java Backend Developer building scalable APIs, multi-tenant SaaS, and full-stack web applications.',
      trim: true,
      maxlength: 300,
    },
    copyrightName: { type: String, default: 'Rahul', trim: true, maxlength: 80 },
    profileName: { type: String, default: 'Rahul', trim: true, maxlength: 80 },
    roleTitle: { type: String, default: 'Java Backend Developer', trim: true, maxlength: 120 },
    heroBio: { type: String, default: '', trim: true, maxlength: 400 },
    profileImage: { type: String, default: '/image.jpg', trim: true, maxlength: 500 },
    resumeUrl: { type: String, default: '', trim: true, maxlength: 500 },
    aboutParagraphs: { type: [String], default: [] },

    contactHeading: { type: String, default: 'Get In Touch', trim: true, maxlength: 120 },
    contactSubheading: {
      type: String,
      default: 'Have a project in mind or just want to say hi? My inbox is always open.',
      trim: true,
      maxlength: 300,
    },
    contactEmail: { type: String, default: '', trim: true, maxlength: 200 },
    githubUrl: { type: String, default: '', trim: true, maxlength: 500 },
    linkedinUrl: { type: String, default: '', trim: true, maxlength: 500 },
    instagramUrl: { type: String, default: '', trim: true, maxlength: 500 },
    instagramHandle: { type: String, default: '', trim: true, maxlength: 120 },
    twitterUrl: { type: String, default: '', trim: true, maxlength: 500 },

    skillCategories: { type: [skillCategorySchema], default: [] },
    experiences: { type: [experienceItemSchema], default: [] },

    hasSeeded: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

export const SiteConfigModel: Model<SiteConfigDocument> =
  (mongoose.models.SiteConfig as Model<SiteConfigDocument>) ||
  mongoose.model<SiteConfigDocument>('SiteConfig', siteConfigSchema);
