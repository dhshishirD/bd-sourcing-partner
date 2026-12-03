import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid work email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  next: z.string().optional(),
});

export const registerSchema = z.object({
  role: z.enum(['buyer', 'factory'], {
    message: 'Please select whether you are registering as a Buyer or a Factory.',
  }),
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  companyName: z.string().trim().min(2, 'Company or factory name is required.').max(160),
  country: z.string().trim().min(2, 'Country is required.').max(80),
  phone: z.string().trim().min(6, 'Phone or WhatsApp number is required.').max(40),
  email: z.string().trim().email('Please enter a valid work email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
