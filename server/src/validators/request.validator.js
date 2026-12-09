import { z } from 'zod';
import {
  ALL_SUPPORTED_WORK_TYPES,
  normalizeIndianPhone,
  REQUEST_STATUSES,
  WORK_FORMATS,
} from '../utils/constants.js';

const optionalPositiveInt = (maxVal, label) =>
  z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : val),
    z.coerce
      .number({ invalid_type_error: `${label} must be a number` })
      .int(`${label} must be a whole number`)
      .min(1, `${label} must be at least 1`)
      .max(maxVal, `${label} cannot exceed ${maxVal}`)
      .optional()
  );

export const createWorkRequestSchema = z
  .object({
    // Contact Information
    name: z
      .string({ required_error: 'Full name is required' })
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name cannot exceed 100 characters'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address')
      .max(254, 'Email address cannot exceed 254 characters')
      .optional()
      .default(''),
    phone: z
      .string({ required_error: 'Phone number is required' })
      .trim()
      .refine((val) => Boolean(normalizeIndianPhone(val)), {
        message: 'Please enter a valid 10-digit Indian mobile number',
      }),
    whatsappNumber: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine((val) => !val || Boolean(normalizeIndianPhone(val)), {
        message: 'Please enter a valid 10-digit Indian WhatsApp number',
      }),
    preferredContactMethod: z
      .string()
      .trim()
      .max(60, 'Preferred contact method cannot exceed 60 characters')
      .optional()
      .default('Call or WhatsApp'),
    bestTimeToContact: z
      .string()
      .trim()
      .max(80, 'Best time to contact cannot exceed 80 characters')
      .optional()
      .default('Anytime'),

    // Type of Work & Details
    workType: z.enum(ALL_SUPPORTED_WORK_TYPES, {
      errorMap: () => ({ message: 'Please select a valid type of work' }),
    }),
    customWorkType: z
      .string()
      .trim()
      .max(150, 'Work description cannot exceed 150 characters')
      .optional()
      .default(''),
    subject: z
      .string()
      .trim()
      .max(150, 'Subject name cannot exceed 150 characters')
      .optional()
      .default(''),
    course: z
      .string()
      .trim()
      .max(150, 'Course / Class cannot exceed 150 characters')
      .optional()
      .default(''),
    institution: z
      .string()
      .trim()
      .max(200, 'College / University / School cannot exceed 200 characters')
      .optional()
      .default(''),
    semester: z
      .string()
      .trim()
      .max(80, 'Semester / Year cannot exceed 80 characters')
      .optional()
      .default(''),
    topic: z
      .string()
      .trim()
      .max(200, 'Topic / Title cannot exceed 200 characters')
      .optional()
      .default(''),
    title: z
      .string()
      .trim()
      .max(200, 'Title cannot exceed 200 characters')
      .optional()
      .default(''),

    numberOfPages: optionalPositiveInt(2000, 'Number of pages'),
    pages: optionalPositiveInt(2000, 'Number of pages'),
    wordCount: optionalPositiveInt(500000, 'Word count'),
    numberOfSubjects: optionalPositiveInt(50, 'Number of subjects'),
    numberOfExperiments: optionalPositiveInt(200, 'Number of experiments'),
    notebookType: z
      .string()
      .trim()
      .max(100, 'Notebook type cannot exceed 100 characters')
      .optional()
      .default(''),

    workFormat: z.enum(WORK_FORMATS).optional().default('Typed'),
    language: z
      .string()
      .trim()
      .max(60, 'Language preference cannot exceed 60 characters')
      .optional()
      .default('English'),

    description: z
      .string({ required_error: 'Detailed description is required' })
      .trim()
      .min(10, 'Please describe your work requirements (at least 10 characters)')
      .max(10000, 'Description cannot exceed 10,000 characters'),
    additionalInstructions: z
      .string()
      .trim()
      .max(3000, 'Special instructions cannot exceed 3,000 characters')
      .optional()
      .default(''),

    // Deadline
    preferredCompletionDate: z
      .string()
      .trim()
      .optional()
      .default(''),
    preferredDeliveryDate: z
      .string()
      .trim()
      .optional()
      .default(''),
    deadlineNotes: z
      .string()
      .trim()
      .max(1000, 'Deadline note cannot exceed 1,000 characters')
      .optional()
      .default(''),

    // Pricing Preference
    pricingPlan: z
      .string()
      .trim()
      .min(1, 'Please select a valid pricing preference')
      .max(80, 'Pricing plan cannot exceed 80 characters')
      .optional()
      .default('Standard'),

    submissionKey: z
      .string()
      .trim()
      .max(100)
      .optional()
      .default(''),
    otpVerificationToken: z
      .string()
      .trim()
      .max(200)
      .optional()
      .default(''),
    emailVerificationToken: z
      .string()
      .trim()
      .max(200)
      .optional()
      .default(''),
  })
  .superRefine((data, ctx) => {
    if (data.workType === 'Other' && !data.customWorkType.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['customWorkType'],
        message: 'Please describe the type of work when selecting Other',
      });
    }

    const rawDate = (data.preferredCompletionDate || data.preferredDeliveryDate || '').trim();
    if (!rawDate || Number.isNaN(Date.parse(rawDate))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['preferredCompletionDate'],
        message: 'Please select a valid preferred completion date',
      });
    } else {
      const parsed = new Date(rawDate);
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      if (parsed < todayStart) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['preferredCompletionDate'],
          message: 'Preferred completion date cannot be in the past',
        });
      }
    }

    const resolvedPages = data.numberOfPages || data.pages;
    if (!resolvedPages && !data.wordCount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['numberOfPages'],
        message: 'Please enter the total number of pages',
      });
    }
  });

// Keep alias export if anything imports createRequestSchema
export const createRequestSchema = createWorkRequestSchema;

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

export const updateDeliveryDateSchema = z
  .object({
    assignedCompletionDate: z.string().trim().optional(),
    assignedDeliveryDate: z.string().trim().optional(),
    note: z.string().trim().max(500).optional().default(''),
  })
  .superRefine((data, ctx) => {
    const raw = data.assignedCompletionDate || data.assignedDeliveryDate || '';
    if (!raw || Number.isNaN(Date.parse(raw))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['assignedCompletionDate'],
        message: 'Please provide a valid completion date',
      });
    }
  });

export const updatePricingSchema = z.object({
  finalAmount: z.coerce
    .number({ invalid_type_error: 'Final amount must be a valid number' })
    .min(0, 'Final amount cannot be negative')
    .max(1000000, 'Final amount cannot exceed ₹10,00,000'),
  pricePerPage: z.coerce
    .number({ invalid_type_error: 'Price per page must be a valid number' })
    .min(0, 'Price per page cannot be negative')
    .max(50000, 'Price per page cannot exceed ₹50,000')
    .optional(),
  plan: z.string().trim().min(1).max(80).optional(),
  note: z.string().trim().max(500).optional().default(''),
});

export const updateAdminNotesSchema = z.object({
  adminNotes: z
    .string()
    .trim()
    .max(5000, 'Admin notes cannot exceed 5,000 characters')
    .optional()
    .default(''),
});

export const rejectRequestSchema = z.object({
  reason: z
    .string({ required_error: 'Rejection reason is required' })
    .trim()
    .min(5, 'Please provide a clear rejection reason (at least 5 characters)')
    .max(1000, 'Rejection reason cannot exceed 1,000 characters'),
});

export const sendEmailOtpSchema = z.object({
  email: z
    .string({ required_error: 'Email address is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address')
    .max(254, 'Email address cannot exceed 254 characters'),
});

export const verifyEmailOtpSchema = z.object({
  email: z
    .string({ required_error: 'Email address is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address')
    .max(254, 'Email address cannot exceed 254 characters'),
  otp: z
    .string({ required_error: 'Verification code is required' })
    .trim()
    .regex(/^\d{6}$/, 'Please enter the 6-digit verification code'),
});

export const sendMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .max(5000, 'Message cannot exceed 5,000 characters')
    .optional()
    .default(''),
});
