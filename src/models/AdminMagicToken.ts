import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IAdminMagicToken {
  tokenHash: string;
  email: string;
  used: boolean;
  expiresAt: Date;
  createdAt: Date;
}

export interface AdminMagicTokenDocument extends IAdminMagicToken, Document {}

const adminMagicTokenSchema = new Schema<AdminMagicTokenDocument>(
  {
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    used: {
      type: Boolean,
      default: false,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

// MongoDB TTL index automatically cleans up expired tokens
adminMagicTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AdminMagicTokenModel: Model<AdminMagicTokenDocument> =
  (mongoose.models.AdminMagicToken as Model<AdminMagicTokenDocument>) ||
  mongoose.model<AdminMagicTokenDocument>('AdminMagicToken', adminMagicTokenSchema);
