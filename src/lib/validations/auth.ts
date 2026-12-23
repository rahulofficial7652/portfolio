import { z } from 'zod';

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email').max(200),
  password: z.string().min(1, 'Password is required').max(200),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
