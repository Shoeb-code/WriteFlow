import { z } from 'zod';
import { ALL_SUPPORTED_WORK_TYPES, normalizeIndianPhone } from '../utils/constants.js';

/**
 * Strips HTML angle brackets and control characters from user-submitted plain text.
 */
export function sanitizePlainText(input = '') {
  return String(input)
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim();
}

export const createReviewSchema = z.object({
  clientName: z
    .string({ required_error: 'Full name is required' })
    .transform(sanitizePlainText)
    .refine((val) => val.length >= 2, { message: 'Name must be at least 2 characters' })
    .refine((val) => val.length <= 80, { message: 'Name cannot exceed 80 characters' }),
  phoneNumber: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .refine((val) => Boolean(normalizeIndianPhone(val)), {
      message: 'Please enter a valid 10-digit Indian mobile number',
    }),
  workCategory: z.enum(ALL_SUPPORTED_WORK_TYPES, {
    errorMap: () => ({ message: 'Please select a valid work category' }),
  }),
  rating: z.coerce
    .number({ invalid_type_error: 'Rating must be a number between 1 and 5' })
    .int('Rating must be a whole number')
    .min(1, 'Rating must be at least 1 star')
    .max(5, 'Rating cannot exceed 5 stars'),
  title: z
    .string({ required_error: 'Review title is required' })
    .transform(sanitizePlainText)
    .refine((val) => val.length >= 3, { message: 'Title must be at least 3 characters' })
    .refine((val) => val.length <= 120, { message: 'Title cannot exceed 120 characters' }),
  comment: z
    .string({ required_error: 'Written review is required' })
    .transform(sanitizePlainText)
    .refine((val) => val.length >= 10, {
      message: 'Please write at least 10 characters in your review',
    })
    .refine((val) => val.length <= 500, {
      message: 'Review cannot exceed 500 characters',
    }),
});
