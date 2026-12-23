import { z } from 'zod';
import { isSafeHttpOrRelativeUrl } from '@/lib/content-utils';

export const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const optionalObjectIdSchema = z
  .union([z.string().trim().regex(objectIdRegex, 'Invalid ID format'), z.literal(''), z.null()])
  .optional()
  .transform((val) => {
    if (!val) return null;
    return val;
  });

export const safeUrlSchema = z
  .string()
  .trim()
  .max(500, 'URL is too long')
  .refine((val) => isSafeHttpOrRelativeUrl(val), {
    message: 'URL must be a relative path or an http/https URL',
  });
