import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';
import { calculateReadingTime } from '@/lib/content-utils';

export type PostType = 'BLOG' | 'PROJECT_CASE_STUDY';
export type PostStatus = 'DRAFT' | 'PUBLISHED';

export interface IPost {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageAlt: string;
  tags: string[];
  readingTime: number;
  type: PostType;
  projectId?: Types.ObjectId | null;
  status: PostStatus;
  isVisibleOnHome: boolean;
  seoTitle: string;
  seoDescription: string;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PostDocument extends IPost, Document {}

const postSchema = new Schema<PostDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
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
    excerpt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    content: {
      type: String,
      required: true,
      default: '',
    },
    coverImage: {
      type: String,
      default: '',
      trim: true,
    },
    coverImageAlt: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    tags: {
      type: [String],
      default: [],
    },
    readingTime: {
      type: Number,
      default: 1,
      min: 1,
    },
    type: {
      type: String,
      enum: ['BLOG', 'PROJECT_CASE_STUDY'],
      default: 'BLOG',
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED'],
      default: 'DRAFT',
    },
    isVisibleOnHome: {
      type: Boolean,
      default: true,
    },
    seoTitle: {
      type: String,
      default: '',
      trim: true,
      maxlength: 180,
    },
    seoDescription: {
      type: String,
      default: '',
      trim: true,
      maxlength: 320,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

postSchema.pre('save', function (next) {
  if (this.isModified('content') || !this.readingTime) {
    this.readingTime = calculateReadingTime(this.content || '');
  }
  next();
});

postSchema.index({ status: 1, isVisibleOnHome: 1, publishedAt: -1 });
postSchema.index({ type: 1, status: 1, publishedAt: -1 });
postSchema.index({ tags: 1 });

export const PostModel: Model<PostDocument> =
  (mongoose.models.Post as Model<PostDocument>) ||
  mongoose.model<PostDocument>('Post', postSchema);
