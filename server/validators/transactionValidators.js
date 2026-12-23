import { z } from 'zod';
import {
  ALL_CATEGORIES,
  PAYMENT_METHODS,
  TRANSACTION_TYPES,
} from '../constants/enums.js';

export const createTransactionSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  type: z.enum(TRANSACTION_TYPES),
  category: z.enum(ALL_CATEGORIES),
  paymentMethod: z.enum(PAYMENT_METHODS),
  date: z.coerce.date({ invalid_type_error: 'Please enter a valid date' }),
  notes: z.string().trim().max(500).optional().default(''),
  isRecurring: z.boolean().optional().default(false),
});

export const updateTransactionSchema = createTransactionSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const transactionQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(10),
  type: z.enum([...TRANSACTION_TYPES, 'all', '']).optional(),
  category: z.string().trim().optional(),
  paymentMethod: z.string().trim().optional(),
  startDate: z.string().trim().optional(),
  endDate: z.string().trim().optional(),
  search: z.string().trim().optional(),
  sortBy: z.enum(['date', 'amount', 'title', 'category', 'createdAt']).optional().default('date'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});
