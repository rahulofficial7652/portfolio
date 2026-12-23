import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export type ProjectStatus = 'DRAFT' | 'PUBLISHED';

export interface IProject {
  title: string;
  slug: string;
  shortDescription: string;
  techStack: string[];
  liveDemoUrl: string;
  githubUrl: string;
  coverImage: string;
  aiHint: string;
  blogPostId?: Types.ObjectId | null;
  isVisibleOnHome: boolean;
  isFeatured: boolean;
  displayOrder: number;
  status: ProjectStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectDocument extends IProject, Document {}

const projectSchema = new Schema<ProjectDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      trim: true,
      maxlength: 140,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    techStack: {
      type: [String],
      default: [],
    },
    liveDemoUrl: {
      type: String,
      default: '',
      trim: true,
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
    },
    coverImage: {
      type: String,
      default: '',
      trim: true,
    },
    aiHint: {
      type: String,
      default: '',
      trim: true,
      maxlength: 160,
    },
    blogPostId: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      default: null,
    },
    isVisibleOnHome: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED'],
      default: 'DRAFT',
    },
  },
  {
    timestamps: true,
  }
);

projectSchema.index({ status: 1, isVisibleOnHome: 1, displayOrder: 1 });

export const ProjectModel: Model<ProjectDocument> =
  (mongoose.models.Project as Model<ProjectDocument>) ||
  mongoose.model<ProjectDocument>('Project', projectSchema);
