import { z } from 'zod';
import { CURRENCIES, THEMES } from '../constants/enums.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
  currency: z.enum(CURRENCIES).optional().default('INR'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    currency: z.enum(CURRENCIES).optional(),
    monthlyBudget: z.coerce.number().min(0, 'Monthly budget cannot be negative').optional(),
    theme: z.enum(THEMES).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one profile field to update',
  });
