import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function toPlanSlug(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const comparisonSchema = z
  .object({
    enhancedStructuring: z.enum(['Included', 'Optional', 'Not Included']).optional(),
    priorityReview: z.boolean().optional(),
    dedicatedCoordination: z.boolean().optional(),
  })
  .optional();

export const createPricingPlanSchema = z.object({
  name: z
    .string({ required_error: 'Plan name is required' })
    .trim()
    .min(2, 'Plan name must be at least 2 characters')
    .max(80, 'Plan name cannot exceed 80 characters'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(80, 'Slug cannot exceed 80 characters')
    .optional(),
  pricePerPage: z.coerce
    .number({ invalid_type_error: 'Price per page must be a valid number' })
    .min(0, 'Price per page cannot be negative')
    .max(100000, 'Price per page cannot exceed ₹1,00,000'),
  shortDescription: z.string().trim().max(240).optional().default(''),
  description: z.string().trim().max(1000).optional().default(''),
  features: z.array(z.string().trim().min(1).max(160)).max(25).optional().default([]),
  turnaroundLabel: z.string().trim().max(120).optional().default('Delivery confirmed by admin'),
  ctaLabel: z.string().trim().max(60).optional().default(''),
  badge: z.string().trim().max(60).nullable().optional().default(null),
  isPopular: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  displayOrder: z.coerce.number().int().min(0).max(500).optional(),
  comparison: comparisonSchema,
});

export const updatePricingPlanSchema = createPricingPlanSchema.partial().refine(
  (data) => {
    if (data.slug !== undefined && data.slug !== '') {
      return slugRegex.test(data.slug);
    }
    return true;
  },
  {
    message: 'Slug must use lowercase letters, numbers, and hyphens only',
    path: ['slug'],
  }
);

const timelineItemSchema = z
  .object({
    id: z.string().trim().min(1).max(80).optional(),
    rangeLabel: z.string().trim().min(1, 'Range label is required').max(80),
    minPages: z.coerce.number().int().min(1, 'Min pages must be at least 1').max(5000),
    maxPages: z
      .union([z.coerce.number().int().min(1).max(100000), z.null(), z.literal('')])
      .optional()
      .transform((val) => (val === '' || val === undefined ? null : val)),
    estimateText: z.string().trim().min(1, 'Estimated delivery text is required').max(100),
    minDays: z
      .union([z.coerce.number().int().min(0).max(365), z.null(), z.literal('')])
      .optional()
      .transform((val) => (val === '' || val === undefined ? null : val)),
    maxDays: z
      .union([z.coerce.number().int().min(0).max(365), z.null(), z.literal('')])
      .optional()
      .transform((val) => (val === '' || val === undefined ? null : val)),
    isActive: z.boolean().optional().default(true),
    displayOrder: z.coerce.number().int().min(0).max(500).optional().default(0),
  })
  .superRefine((item, ctx) => {
    if (item.maxPages !== null && item.maxPages < item.minPages) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['maxPages'],
        message: `Max pages (${item.maxPages}) cannot be less than min pages (${item.minPages})`,
      });
    }
    if (item.minDays !== null && item.maxDays !== null && item.maxDays < item.minDays) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['maxDays'],
        message: 'Max days cannot be less than min days',
      });
    }
  });

const guidelineCardSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  title: z.string().trim().min(2, 'Card title is required').max(120),
  description: z.string().trim().min(2, 'Card description is required').max(500),
});

const faqItemSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  question: z.string().trim().min(4, 'FAQ question must be at least 4 characters').max(240),
  answer: z.string().trim().min(4, 'FAQ answer must be at least 4 characters').max(2000),
  isActive: z.boolean().optional().default(true),
  displayOrder: z.coerce.number().int().min(0).max(500).optional().default(0),
});

export const updatePricingContentSchema = z
  .object({
    hero: z
      .object({
        eyebrow: z.string().trim().max(80).optional(),
        headline: z.string().trim().min(4, 'Hero headline is required').max(200),
        description: z.string().trim().min(4, 'Hero description is required').max(600),
        estimateNote: z.string().trim().max(300).optional().default(''),
        samplePagesCount: z.coerce.number().int().min(1).max(500).optional().default(10),
        trustPoints: z
          .array(
            z.object({
              label: z.string().trim().min(1).max(80),
            })
          )
          .max(6)
          .optional(),
      })
      .optional(),
    deliveryTimeline: z.array(timelineItemSchema).max(20).optional(),
    pricingInformation: z
      .object({
        calculatorHelperText: z.string().trim().max(400).optional().default(''),
        estimateNoticeTitle: z.string().trim().max(120).optional().default('Estimate Notice'),
        estimateNoticeBody: z.string().trim().max(500).optional().default(''),
        guidelineCards: z.array(guidelineCardSchema).max(12).optional(),
      })
      .optional(),
    faqs: z.array(faqItemSchema).max(40).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryTimeline) {
      validateTimelineOverlaps(data.deliveryTimeline, ctx);
    }
  });

export const savePricingDraftSchema = z
  .object({
    plans: z
      .array(
        createPricingPlanSchema.extend({
          _id: z.string().optional(),
        })
      )
      .max(20)
      .optional(),
    content: updatePricingContentSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.content?.deliveryTimeline) {
      validateTimelineOverlaps(data.content.deliveryTimeline, ctx);
    }
  });

export function validateTimelineOverlaps(rows = [], ctx = null) {
  const active = rows
    .filter((row) => row.isActive !== false)
    .map((row, idx) => ({ ...row, originalIndex: idx }))
    .sort((a, b) => a.minPages - b.minPages);

  for (let i = 0; i < active.length; i += 1) {
    const current = active[i];
    if (current.maxPages !== null && current.maxPages !== undefined && current.maxPages < current.minPages) {
      const msg = `Invalid page range "${current.rangeLabel}": max pages cannot be less than min pages`;
      if (ctx) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['deliveryTimeline'], message: msg });
        return msg;
      }
      return msg;
    }

    if (i > 0) {
      const prev = active[i - 1];
      const prevEnd = prev.maxPages === null || prev.maxPages === undefined ? Infinity : prev.maxPages;
      if (current.minPages <= prevEnd) {
        const msg = `Overlapping delivery page ranges: "${prev.rangeLabel}" overlaps with "${current.rangeLabel}"`;
        if (ctx) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['deliveryTimeline'], message: msg });
          return msg;
        }
        return msg;
      }
    }
  }

  return null;
}
