import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ISiteConfig {
  configKey: string;
  showProjectsSection: boolean;
  showRecentPostsSection: boolean;
  showSkillsSection: boolean;
  showAchievementsSection: boolean;
  showContactSection: boolean;
  maxHomeProjects: number;
  maxHomePosts: number;
  hasSeeded: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SiteConfigDocument extends ISiteConfig, Document {}

const siteConfigSchema = new Schema<SiteConfigDocument>(
  {
    configKey: {
      type: String,
      default: 'default',
      unique: true,
      index: true,
    },
    showProjectsSection: {
      type: Boolean,
      default: true,
    },
    showRecentPostsSection: {
      type: Boolean,
      default: true,
    },
    showSkillsSection: {
      type: Boolean,
      default: true,
    },
    showAchievementsSection: {
      type: Boolean,
      default: true,
    },
    showContactSection: {
      type: Boolean,
      default: true,
    },
    maxHomeProjects: {
      type: Number,
      default: 6,
      min: 1,
      max: 24,
    },
    maxHomePosts: {
      type: Number,
      default: 3,
      min: 1,
      max: 24,
    },
    hasSeeded: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const SiteConfigModel: Model<SiteConfigDocument> =
  (mongoose.models.SiteConfig as Model<SiteConfigDocument>) ||
  mongoose.model<SiteConfigDocument>('SiteConfig', siteConfigSchema);
