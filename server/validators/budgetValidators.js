import { z } from 'zod';
import { EXPENSE_CATEGORIES } from '../constants/enums.js';

export const upsertBudgetSchema = z.object({
  category: z.enum(EXPENSE_CATEGORIES),
  limitAmount: z.coerce.number().min(1, 'Budget limit must be at least 1'),
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format'),
});

export const budgetQuerySchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format')
    .optional(),
});
