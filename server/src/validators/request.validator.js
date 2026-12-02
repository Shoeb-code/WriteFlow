import { z } from 'zod';
import { PRICING_PLAN_NAMES, REQUEST_STATUSES, WRITING_CATEGORIES } from '../utils/constants.js';

export const createRequestSchema = z.object({
  title: z
    .string({ required_error: 'Request title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  category: z.enum(WRITING_CATEGORIES, {
    errorMap: () => ({ message: 'Please select a valid writing category' }),
  }),
  description: z
    .string({ required_error: 'Detailed description is required' })
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(10000, 'Description cannot exceed 10,000 characters'),
  wordCount: z.coerce
    .number({ invalid_type_error: 'Word count must be a number' })
    .int('Word count must be a whole number')
    .min(50, 'Word count must be at least 50 words')
    .max(500000, 'Word count cannot exceed 500,000 words'),
  pages: z.coerce
    .number({ invalid_type_error: 'Pages must be a number' })
    .int('Pages must be a whole number')
    .min(1, 'Pages must be at least 1')
    .max(2000, 'Pages cannot exceed 2,000')
    .optional(),
  pricingPlan: z
    .enum(PRICING_PLAN_NAMES, {
      errorMap: () => ({ message: 'Please select a valid pricing plan' }),
    })
    .optional()
    .default('Standard'),
  preferredDeliveryDate: z
    .string({ required_error: 'Preferred delivery date is required' })
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: 'Please provide a valid preferred delivery date',
    }),
  additionalInstructions: z
    .string()
    .trim()
    .max(3000, 'Additional instructions cannot exceed 3,000 characters')
    .optional()
    .default(''),
});

export const updateStatusSchema = z.object({
  status: z.enum(REQUEST_STATUSES, {
    errorMap: () => ({ message: 'Invalid request status' }),
  }),
  note: z.string().trim().max(1000, 'Note cannot exceed 1,000 characters').optional().default(''),
  rejectionReason: z
    .string()
    .trim()
    .max(1000, 'Rejection reason cannot exceed 1,000 characters')
    .optional()
    .default(''),
});

export const updateDeliveryDateSchema = z.object({
  assignedDeliveryDate: z
    .string({ required_error: 'Delivery date is required' })
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: 'Please provide a valid delivery date',
    }),
  note: z.string().trim().max(500).optional().default(''),
});

export const rejectRequestSchema = z.object({
  reason: z
    .string({ required_error: 'Rejection reason is required' })
    .trim()
    .min(5, 'Please provide a clear rejection reason (at least 5 characters)')
    .max(1000, 'Rejection reason cannot exceed 1,000 characters'),
});

export const sendMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .max(5000, 'Message cannot exceed 5,000 characters')
    .optional()
    .default(''),
});
