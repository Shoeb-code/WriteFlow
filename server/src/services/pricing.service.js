import mongoose from 'mongoose';
import PricingPlan from '../models/PricingPlan.model.js';
import PricingContent from '../models/PricingContent.model.js';
import Request from '../models/Request.model.js';
import ApiError from '../utils/ApiError.js';
import { WORDS_PER_PAGE } from '../utils/constants.js';
import { toPlanSlug, validateTimelineOverlaps } from '../validators/pricing.validator.js';

const DEFAULT_PLANS = [
  {
    name: 'Basic',
    slug: 'basic',
    pricePerPage: 8,
    shortDescription: 'An affordable option for straightforward writing requirements.',
    description:
      'Designed for everyday academic assignments, notes, and clean formatting with direct admin coordination.',
    features: [
      'Basic writing assistance',
      'Standard formatting',
      'Clear document structure',
      'Client-admin communication',
      'Request status tracking',
      'Delivery date assignment',
    ],
    turnaroundLabel: 'Standard queue · Delivery confirmed by admin',
    ctaLabel: 'Choose Basic',
    badge: null,
    isPopular: false,
    isActive: true,
    displayOrder: 0,
    comparison: {
      enhancedStructuring: 'Optional',
      priorityReview: false,
      dedicatedCoordination: false,
    },
  },
  {
    name: 'Standard',
    slug: 'standard',
    pricePerPage: 12,
    shortDescription: 'Balanced writing support for more detailed requirements.',
    description:
      'Our most popular tier featuring structured outlining, enhanced formatting, and priority admin review.',
    features: [
      'All Basic features',
      'More detailed content structuring',
      'Enhanced formatting',
      'Additional requirement clarification',
      'Priority request review',
      'Progress tracking',
      'Direct communication with admin',
    ],
    turnaroundLabel: 'Priority review · Delivery confirmed by admin',
    ctaLabel: 'Choose Standard',
    badge: 'Popular choice',
    isPopular: true,
    isActive: true,
    displayOrder: 1,
    comparison: {
      enhancedStructuring: 'Included',
      priorityReview: true,
      dedicatedCoordination: false,
    },
  },
  {
    name: 'Premium',
    slug: 'premium',
    pricePerPage: 15,
    shortDescription: 'For complex and detailed writing requirements.',
    description:
      'Built for intensive research, specialized technical documentation, and dedicated end-to-end coordination.',
    features: [
      'All Standard features',
      'Advanced content structuring',
      'Detailed formatting requirements',
      'Dedicated request coordination',
      'Priority handling',
      'Delivery updates',
      'Dedicated communication support',
    ],
    turnaroundLabel: 'Dedicated coordination · Priority handling',
    ctaLabel: 'Choose Premium',
    badge: null,
    isPopular: false,
    isActive: true,
    displayOrder: 2,
    comparison: {
      enhancedStructuring: 'Included',
      priorityReview: true,
      dedicatedCoordination: true,
    },
  },
];

const DEFAULT_CONTENT = {
  hero: {
    eyebrow: 'Per-Page Plans & Calculator',
    headline: 'Simple, Transparent Pricing for Every Writing Need.',
    description:
      'Choose the right writing plan based on your requirements and budget. Our per-page pricing makes it easier to plan your project without complicated pricing structures.',
    estimateNote:
      'All estimates include clear admin communication and confirmed delivery timelines before work begins.',
    samplePagesCount: 10,
    trustPoints: [
      { label: 'Clear Per-Page Rates' },
      { label: 'No Hidden Charges' },
      { label: 'Admin Confirmed Delivery' },
    ],
  },
  deliveryTimeline: [
    {
      id: 'tl-1-5',
      rangeLabel: '1–5 pages',
      minPages: 1,
      maxPages: 5,
      estimateText: '1–2 days',
      minDays: 1,
      maxDays: 2,
      isActive: true,
      displayOrder: 0,
    },
    {
      id: 'tl-6-10',
      rangeLabel: '6–10 pages',
      minPages: 6,
      maxPages: 10,
      estimateText: '2–3 days',
      minDays: 2,
      maxDays: 3,
      isActive: true,
      displayOrder: 1,
    },
    {
      id: 'tl-11-20',
      rangeLabel: '11–20 pages',
      minPages: 11,
      maxPages: 20,
      estimateText: '3–5 days',
      minDays: 3,
      maxDays: 5,
      isActive: true,
      displayOrder: 2,
    },
    {
      id: 'tl-21-30',
      rangeLabel: '21–30 pages',
      minPages: 21,
      maxPages: 30,
      estimateText: '5–7 days',
      minDays: 5,
      maxDays: 7,
      isActive: true,
      displayOrder: 3,
    },
    {
      id: 'tl-30-plus',
      rangeLabel: '30+ pages',
      minPages: 31,
      maxPages: null,
      estimateText: 'Confirmed by admin',
      minDays: null,
      maxDays: null,
      isActive: true,
      displayOrder: 4,
    },
  ],
  pricingInformation: {
    calculatorHelperText:
      'All page counts map to ~250 words per page. Select a plan and enter your page count to see an instant estimate.',
    estimateNoticeTitle: 'Estimate Notice',
    estimateNoticeBody:
      'The displayed calculator amount is an estimate. The final payable amount must be confirmed by the admin.',
    guidelineCards: [
      {
        id: 'info-page-def',
        title: 'Page Definition',
        description: `One page is initially defined as approximately ${WORDS_PER_PAGE} words, and this threshold remains configurable by the admin.`,
      },
      {
        id: 'info-transparency',
        title: 'Pricing Transparency',
        description:
          'The calculator shows an estimated amount based on the selected plan and page count so you can plan clearly before submitting.',
      },
      {
        id: 'info-additional',
        title: 'Additional Requirements',
        description:
          'Special formatting, extensive research, or unusually complex requirements may need a separate quotation after review.',
      },
      {
        id: 'info-delivery',
        title: 'Delivery Date',
        description:
          'You provide a preferred delivery date when submitting your request, and the admin confirms the actual assigned delivery date.',
      },
      {
        id: 'info-revisions',
        title: 'Revisions',
        description:
          'Any applicable revision terms are clearly communicated and confirmed in your request thread before a request is accepted.',
      },
      {
        id: 'info-payment',
        title: 'Payment',
        description:
          'Payment instructions are provided only once a request is reviewed and confirmed when the payment flow is active for your order.',
      },
    ],
  },
  faqs: [
    {
      id: 'faq-1',
      question: 'How does per-page pricing work?',
      answer:
        'WriteFlow estimates project cost by multiplying your requested number of pages by the per-page rate of your chosen plan.',
      isActive: true,
      displayOrder: 0,
    },
    {
      id: 'faq-2',
      question: 'What is included in the Basic plan?',
      answer:
        'The Basic plan includes basic writing assistance, standard formatting, clear document structure, direct client-admin communication, request status tracking, and admin-assigned delivery dates.',
      isActive: true,
      displayOrder: 1,
    },
    {
      id: 'faq-3',
      question: 'What is the difference between Standard and Premium?',
      answer:
        'Standard adds more detailed content structuring, enhanced formatting, additional requirement clarification, and priority request review. Premium builds on Standard with advanced content structuring, detailed formatting requirements, dedicated request coordination, and priority handling.',
      isActive: true,
      displayOrder: 2,
    },
    {
      id: 'faq-4',
      question: 'How is the total price calculated?',
      answer:
        'The calculator computes Estimated Total = Number of Pages × Selected Plan Rate. Special complexity or extensive research requirements are reviewed by the admin before confirming the final payable amount.',
      isActive: true,
      displayOrder: 3,
    },
    {
      id: 'faq-5',
      question: 'What is considered one page?',
      answer: `One page is initially counted as approximately ${WORDS_PER_PAGE} words, and this page definition can be configured by the admin as needed.`,
      isActive: true,
      displayOrder: 4,
    },
    {
      id: 'faq-6',
      question: 'How long will my request take to complete?',
      answer:
        'Illustrative estimates range from 1–2 days for 1–5 pages up to 5–7 days for 21–30 pages, while 30+ page requests are scheduled individually. Exact turnaround depends on page count, category, complexity, and workload.',
      isActive: true,
      displayOrder: 5,
    },
    {
      id: 'faq-7',
      question: 'Is the calculator estimate final before admin review?',
      answer:
        'No. The calculator provides a transparent estimate to help you plan. Your final payable price and delivery date are confirmed by the admin after reviewing your submitted requirements.',
      isActive: true,
      displayOrder: 6,
    },
  ],
};

function normalizePlanFields(plan) {
  return {
    name: plan.name,
    slug: plan.slug,
    pricePerPage: plan.pricePerPage,
    shortDescription: plan.shortDescription || '',
    description: plan.description || '',
    features: Array.isArray(plan.features) ? plan.features : [],
    turnaroundLabel: plan.turnaroundLabel || 'Delivery confirmed by admin',
    ctaLabel: plan.ctaLabel || `Choose ${plan.name}`,
    badge: plan.badge || (plan.isPopular ? 'Popular choice' : null),
    isPopular: Boolean(plan.isPopular),
    isActive: plan.isActive !== false,
    displayOrder: Number(plan.displayOrder ?? 0),
    comparison: {
      enhancedStructuring: plan.comparison?.enhancedStructuring || 'Included',
      priorityReview: Boolean(plan.comparison?.priorityReview),
      dedicatedCoordination: Boolean(plan.comparison?.dedicatedCoordination),
    },
  };
}

function makeItemId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function sanitizeContentPayload(existingContent, patch) {
  const next = {
    hero: existingContent.hero ? { ...existingContent.hero.toObject?.() || existingContent.hero } : { ...DEFAULT_CONTENT.hero },
    deliveryTimeline: Array.isArray(existingContent.deliveryTimeline)
      ? existingContent.deliveryTimeline.map((item) => ({ ...(item.toObject?.() || item) }))
      : [],
    pricingInformation: existingContent.pricingInformation
      ? { ...(existingContent.pricingInformation.toObject?.() || existingContent.pricingInformation) }
      : { ...DEFAULT_CONTENT.pricingInformation },
    faqs: Array.isArray(existingContent.faqs)
      ? existingContent.faqs.map((item) => ({ ...(item.toObject?.() || item) }))
      : [],
  };

  if (patch.hero) {
    next.hero = {
      ...next.hero,
      ...patch.hero,
      trustPoints: Array.isArray(patch.hero.trustPoints)
        ? patch.hero.trustPoints
        : next.hero.trustPoints,
    };
  }

  if (patch.deliveryTimeline) {
    next.deliveryTimeline = patch.deliveryTimeline.map((row, idx) => ({
      id: row.id || makeItemId('tl'),
      rangeLabel: row.rangeLabel.trim(),
      minPages: Number(row.minPages),
      maxPages: row.maxPages === null || row.maxPages === undefined || row.maxPages === '' ? null : Number(row.maxPages),
      estimateText: row.estimateText.trim(),
      minDays: row.minDays === null || row.minDays === undefined || row.minDays === '' ? null : Number(row.minDays),
      maxDays: row.maxDays === null || row.maxDays === undefined || row.maxDays === '' ? null : Number(row.maxDays),
      isActive: row.isActive !== false,
      displayOrder: row.displayOrder ?? idx,
    }));
    const overlapErr = validateTimelineOverlaps(next.deliveryTimeline);
    if (overlapErr) {
      throw new ApiError(400, overlapErr);
    }
  }

  if (patch.pricingInformation) {
    next.pricingInformation = {
      ...next.pricingInformation,
      ...patch.pricingInformation,
      guidelineCards: Array.isArray(patch.pricingInformation.guidelineCards)
        ? patch.pricingInformation.guidelineCards.map((card) => ({
            id: card.id || makeItemId('info'),
            title: card.title.trim(),
            description: card.description.trim(),
          }))
        : next.pricingInformation.guidelineCards,
    };
  }

  if (patch.faqs) {
    next.faqs = patch.faqs.map((faq, idx) => ({
      id: faq.id || makeItemId('faq'),
      question: faq.question.trim(),
      answer: faq.answer.trim(),
      isActive: faq.isActive !== false,
      displayOrder: faq.displayOrder ?? idx,
    }));
  }

  return next;
}

export async function ensureDefaultPricing() {
  const [publishedPlansCount, draftPlansCount, publishedContent, draftContent] = await Promise.all([
    PricingPlan.countDocuments({ stage: 'published' }),
    PricingPlan.countDocuments({ stage: 'draft' }),
    PricingContent.findOne({ stage: 'published' }),
    PricingContent.findOne({ stage: 'draft' }),
  ]);

  if (publishedPlansCount === 0) {
    await PricingPlan.insertMany(
      DEFAULT_PLANS.map((plan) => ({
        ...plan,
        stage: 'published',
      }))
    );
  }

  if (draftPlansCount === 0) {
    const published = await PricingPlan.find({ stage: 'published' }).sort({ displayOrder: 1 }).lean();
    const source = published.length > 0 ? published : DEFAULT_PLANS;
    await PricingPlan.insertMany(
      source.map((plan) => ({
        ...normalizePlanFields(plan),
        stage: 'draft',
      }))
    );
  }

  if (!publishedContent) {
    await PricingContent.create({
      stage: 'published',
      ...DEFAULT_CONTENT,
      hasUnpublishedChanges: false,
      lastPublishedAt: new Date(),
      auditHistory: [
        {
          action: 'SEED',
          summary: 'Initialized default published pricing plans and content',
          actorName: 'System',
          timestamp: new Date(),
        },
      ],
    });
  }

  if (!draftContent) {
    const latestPublished = await PricingContent.findOne({ stage: 'published' }).lean();
    await PricingContent.create({
      stage: 'draft',
      hero: latestPublished?.hero || DEFAULT_CONTENT.hero,
      deliveryTimeline: latestPublished?.deliveryTimeline || DEFAULT_CONTENT.deliveryTimeline,
      pricingInformation: latestPublished?.pricingInformation || DEFAULT_CONTENT.pricingInformation,
      faqs: latestPublished?.faqs || DEFAULT_CONTENT.faqs,
      hasUnpublishedChanges: false,
      lastPublishedAt: latestPublished?.lastPublishedAt || new Date(),
      auditHistory: latestPublished?.auditHistory || [],
    });
  }
}

export async function getPublicPricing({ previewDraft = false } = {}) {
  await ensureDefaultPricing();
  const stage = previewDraft ? 'draft' : 'published';

  const [plans, contentDoc] = await Promise.all([
    PricingPlan.find({ stage, isActive: true }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
    PricingContent.findOne({ stage }).lean(),
  ]);

  const activeTimeline = (contentDoc?.deliveryTimeline || [])
    .filter((row) => row.isActive !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  const activeFaqs = (contentDoc?.faqs || [])
    .filter((faq) => faq.isActive !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  return {
    plans,
    content: {
      hero: contentDoc?.hero || DEFAULT_CONTENT.hero,
      deliveryTimeline: activeTimeline,
      pricingInformation: contentDoc?.pricingInformation || DEFAULT_CONTENT.pricingInformation,
      faqs: activeFaqs,
      lastPublishedAt: contentDoc?.lastPublishedAt || null,
      updatedAt: contentDoc?.updatedAt || null,
    },
    isDraftPreview: previewDraft,
  };
}

export async function getAdminPricingOverview() {
  await ensureDefaultPricing();

  const [draftPlans, publishedPlans, draftContent, publishedContent, requestUsage] =
    await Promise.all([
      PricingPlan.find({ stage: 'draft' }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
      PricingPlan.find({ stage: 'published' }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
      PricingContent.findOne({ stage: 'draft' }).lean(),
      PricingContent.findOne({ stage: 'published' }).lean(),
      Request.aggregate([
        {
          $group: {
            _id: {
              plan: '$pricingPlan',
              slug: '$pricing.planSlug',
            },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

  const activePlans = draftPlans.filter((p) => p.isActive !== false);
  const prices = activePlans.map((p) => Number(p.pricePerPage) || 0);

  const countByKey = new Map();
  requestUsage.forEach((row) => {
    if (row._id?.plan) {
      countByKey.set(String(row._id.plan).toLowerCase(), (countByKey.get(String(row._id.plan).toLowerCase()) || 0) + row.count);
    }
    if (row._id?.slug) {
      countByKey.set(String(row._id.slug).toLowerCase(), (countByKey.get(String(row._id.slug).toLowerCase()) || 0) + row.count);
    }
  });

  const enrichWithUsage = (plan) => ({
    ...plan,
    referencedRequestsCount:
      Math.max(
        countByKey.get(String(plan.name).toLowerCase()) || 0,
        countByKey.get(String(plan.slug).toLowerCase()) || 0
      ),
  });

  return {
    draft: {
      plans: draftPlans.map(enrichWithUsage),
      content: draftContent,
    },
    published: {
      plans: publishedPlans.map(enrichWithUsage),
      content: publishedContent,
    },
    summary: {
      totalPlans: draftPlans.length,
      totalActivePlans: activePlans.length,
      publishedActivePlans: publishedPlans.filter((p) => p.isActive !== false).length,
      lowestPricePerPage: prices.length > 0 ? Math.min(...prices) : 0,
      highestPricePerPage: prices.length > 0 ? Math.max(...prices) : 0,
      hasUnpublishedChanges: Boolean(draftContent?.hasUnpublishedChanges),
      lastUpdatedAt: draftContent?.updatedAt || null,
      lastPublishedAt: publishedContent?.lastPublishedAt || null,
    },
    auditHistory: [...(draftContent?.auditHistory || [])].reverse().slice(0, 20),
  };
}

async function markDraftDirty(adminUser, action, summary) {
  const actor = {
    id: adminUser?._id || null,
    name: adminUser?.name || 'Admin',
    email: adminUser?.email || '',
  };

  await PricingContent.findOneAndUpdate(
    { stage: 'draft' },
    {
      $set: {
        hasUnpublishedChanges: true,
        lastUpdatedBy: actor,
      },
      $push: {
        auditHistory: {
          $each: [
            {
              action,
              summary,
              actorName: actor.name,
              actorEmail: actor.email,
              timestamp: new Date(),
            },
          ],
          $slice: -30,
        },
      },
    }
  );
}

async function findDraftPlanByIdOrSlug(planId) {
  const orQuery = [{ slug: String(planId).toLowerCase() }];
  if (mongoose.Types.ObjectId.isValid(planId)) {
    orQuery.unshift({ _id: planId });
  }
  const plan = await PricingPlan.findOne({ stage: 'draft', $or: orQuery });
  if (!plan) {
    throw new ApiError(404, 'Pricing plan not found in draft.');
  }
  return plan;
}

export async function createDraftPlan(payload, adminUser) {
  await ensureDefaultPricing();

  const resolvedSlug = toPlanSlug(payload.slug || payload.name);
  if (!resolvedSlug) {
    throw new ApiError(400, 'Could not derive a valid plan slug from the plan name.');
  }

  const existing = await PricingPlan.findOne({ stage: 'draft', slug: resolvedSlug });
  if (existing) {
    throw new ApiError(409, `A plan with slug "${resolvedSlug}" already exists.`);
  }

  const maxOrderDoc = await PricingPlan.findOne({ stage: 'draft' }).sort({ displayOrder: -1 }).lean();
  const nextOrder = payload.displayOrder ?? ((maxOrderDoc?.displayOrder ?? -1) + 1);

  if (payload.isPopular) {
    await PricingPlan.updateMany({ stage: 'draft' }, { $set: { isPopular: false } });
  }

  const created = await PricingPlan.create({
    ...normalizePlanFields({
      ...payload,
      slug: resolvedSlug,
      displayOrder: nextOrder,
    }),
    stage: 'draft',
    updatedBy: adminUser?._id || null,
  });

  await markDraftDirty(adminUser, 'PLAN_CREATED', `Created draft plan "${created.name}" (₹${created.pricePerPage}/page)`);

  return created;
}

export async function updateDraftPlan(planId, payload, adminUser) {
  await ensureDefaultPricing();
  const plan = await findDraftPlanByIdOrSlug(planId);

  if (payload.slug !== undefined) {
    const nextSlug = toPlanSlug(payload.slug);
    if (!nextSlug) {
      throw new ApiError(400, 'Invalid plan slug.');
    }
    if (nextSlug !== plan.slug) {
      const duplicate = await PricingPlan.findOne({
        stage: 'draft',
        slug: nextSlug,
        _id: { $ne: plan._id },
      });
      if (duplicate) {
        throw new ApiError(409, `Another plan already uses slug "${nextSlug}".`);
      }
      plan.slug = nextSlug;
    }
  }

  if (payload.isActive === false && plan.isActive !== false) {
    const otherActiveCount = await PricingPlan.countDocuments({
      stage: 'draft',
      isActive: true,
      _id: { $ne: plan._id },
    });
    if (otherActiveCount === 0) {
      throw new ApiError(400, 'At least one pricing plan must remain active.');
    }
  }

  if (payload.isPopular === true) {
    await PricingPlan.updateMany(
      { stage: 'draft', _id: { $ne: plan._id } },
      { $set: { isPopular: false, badge: null } }
    );
  }

  if (payload.name !== undefined) plan.name = payload.name;
  if (payload.pricePerPage !== undefined) plan.pricePerPage = Number(payload.pricePerPage);
  if (payload.shortDescription !== undefined) plan.shortDescription = payload.shortDescription;
  if (payload.description !== undefined) plan.description = payload.description;
  if (payload.features !== undefined) plan.features = payload.features;
  if (payload.turnaroundLabel !== undefined) plan.turnaroundLabel = payload.turnaroundLabel;
  if (payload.ctaLabel !== undefined) plan.ctaLabel = payload.ctaLabel;
  if (payload.badge !== undefined) plan.badge = payload.badge;
  if (payload.isPopular !== undefined) {
    plan.isPopular = payload.isPopular;
    if (payload.isPopular && !plan.badge) {
      plan.badge = 'Popular choice';
    }
    if (!payload.isPopular && plan.badge === 'Popular choice' && payload.badge === undefined) {
      plan.badge = null;
    }
  }
  if (payload.isActive !== undefined) plan.isActive = payload.isActive;
  if (payload.displayOrder !== undefined) plan.displayOrder = payload.displayOrder;
  if (payload.comparison !== undefined) {
    plan.comparison = {
      ...(plan.comparison?.toObject?.() || plan.comparison || {}),
      ...payload.comparison,
    };
  }
  plan.updatedBy = adminUser?._id || null;

  await plan.save();
  await markDraftDirty(adminUser, 'PLAN_UPDATED', `Updated draft plan "${plan.name}" (₹${plan.pricePerPage}/page)`);

  return plan;
}

export async function deleteDraftPlan(planId, adminUser) {
  await ensureDefaultPricing();
  const plan = await findDraftPlanByIdOrSlug(planId);

  const publishedCounterpart = await PricingPlan.findOne({ stage: 'published', slug: plan.slug }).lean();

  const referencedCount = await Request.countDocuments({
    $or: [
      { pricingPlan: plan.name },
      { 'pricing.plan': plan.name },
      { 'pricing.planSlug': plan.slug },
      ...(publishedCounterpart ? [{ 'pricing.planId': publishedCounterpart._id }] : []),
    ],
  });

  if (referencedCount > 0) {
    throw new ApiError(
      409,
      `Cannot delete "${plan.name}" because ${referencedCount} existing client request(s) reference this plan. Deactivate it instead to hide it from new submissions while keeping historical records intact.`
    );
  }

  const remainingActiveCount = await PricingPlan.countDocuments({
    stage: 'draft',
    isActive: true,
    _id: { $ne: plan._id },
  });

  if (remainingActiveCount === 0) {
    throw new ApiError(400, 'At least one active pricing plan must remain configured.');
  }

  await PricingPlan.deleteOne({ _id: plan._id });
  await markDraftDirty(adminUser, 'PLAN_DELETED', `Deleted draft plan "${plan.name}"`);

  return { deletedPlanId: plan._id, deletedName: plan.name };
}

export async function updateDraftContent(payload, adminUser) {
  await ensureDefaultPricing();
  const draftDoc = await PricingContent.findOne({ stage: 'draft' });
  const sanitized = sanitizeContentPayload(draftDoc, payload);

  draftDoc.hero = sanitized.hero;
  draftDoc.deliveryTimeline = sanitized.deliveryTimeline;
  draftDoc.pricingInformation = sanitized.pricingInformation;
  draftDoc.faqs = sanitized.faqs;
  draftDoc.hasUnpublishedChanges = true;
  draftDoc.lastUpdatedBy = {
    id: adminUser?._id || null,
    name: adminUser?.name || 'Admin',
    email: adminUser?.email || '',
  };
  draftDoc.auditHistory.push({
    action: 'CONTENT_UPDATED',
    summary: 'Updated draft pricing content / timelines / FAQs',
    actorName: adminUser?.name || 'Admin',
    actorEmail: adminUser?.email || '',
    timestamp: new Date(),
  });
  if (draftDoc.auditHistory.length > 30) {
    draftDoc.auditHistory = draftDoc.auditHistory.slice(-30);
  }

  await draftDoc.save();
  return draftDoc;
}

export async function savePricingDraft(payload, adminUser) {
  await ensureDefaultPricing();

  if (Array.isArray(payload.plans)) {
    const activeCount = payload.plans.filter((p) => p.isActive !== false).length;
    if (activeCount === 0) {
      throw new ApiError(400, 'At least one active pricing plan is required.');
    }

    for (let idx = 0; idx < payload.plans.length; idx += 1) {
      const p = payload.plans[idx];
      if (p._id && mongoose.Types.ObjectId.isValid(p._id)) {
        await PricingPlan.findOneAndUpdate(
          { _id: p._id, stage: 'draft' },
          {
            $set: {
              ...normalizePlanFields({ ...p, slug: toPlanSlug(p.slug || p.name), displayOrder: idx }),
              updatedBy: adminUser?._id || null,
            },
          }
        );
      }
    }
  }

  if (payload.content) {
    await updateDraftContent(payload.content, adminUser);
  } else {
    await markDraftDirty(adminUser, 'SAVE_DRAFT', 'Saved pricing CMS draft');
  }

  return getAdminPricingOverview();
}

export async function publishPricingChanges(adminUser) {
  await ensureDefaultPricing();

  const [draftPlans, draftContent, publishedPlans] = await Promise.all([
    PricingPlan.find({ stage: 'draft' }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
    PricingContent.findOne({ stage: 'draft' }),
    PricingPlan.find({ stage: 'published' }).lean(),
  ]);

  const activeDraftPlans = draftPlans.filter((p) => p.isActive !== false);
  if (activeDraftPlans.length === 0) {
    throw new ApiError(400, 'Cannot publish with zero active pricing plans.');
  }

  const overlapErr = validateTimelineOverlaps(draftContent?.deliveryTimeline || []);
  if (overlapErr) {
    throw new ApiError(400, overlapErr);
  }

  const draftSlugs = new Set(draftPlans.map((p) => p.slug));
  const publishedMap = new Map(publishedPlans.map((p) => [p.slug, p]));

  // Upsert each draft plan into published stage preserving published _id by slug
  for (const plan of draftPlans) {
    const existingPublished = publishedMap.get(plan.slug);
    const data = {
      ...normalizePlanFields(plan),
      stage: 'published',
      updatedBy: adminUser?._id || null,
    };

    if (existingPublished) {
      await PricingPlan.findByIdAndUpdate(existingPublished._id, { $set: data });
    } else {
      await PricingPlan.create(data);
    }
  }

  // Remove published plans no longer present in draft (protected on delete, safe double-check here)
  const slugsToRemove = publishedPlans
    .filter((p) => !draftSlugs.has(p.slug))
    .map((p) => p.slug);

  if (slugsToRemove.length > 0) {
    await PricingPlan.deleteMany({ stage: 'published', slug: { $in: slugsToRemove } });
  }

  const now = new Date();
  const auditEntry = {
    action: 'PUBLISH',
    summary: `Published ${activeDraftPlans.length} active plan(s) and updated pricing page content`,
    actorName: adminUser?.name || 'Admin',
    actorEmail: adminUser?.email || '',
    timestamp: now,
  };

  const nextAudit = [...(draftContent?.auditHistory || []), auditEntry].slice(-30);

  await PricingContent.findOneAndUpdate(
    { stage: 'published' },
    {
      $set: {
        hero: draftContent.hero,
        deliveryTimeline: draftContent.deliveryTimeline,
        pricingInformation: draftContent.pricingInformation,
        faqs: draftContent.faqs,
        hasUnpublishedChanges: false,
        lastPublishedAt: now,
        lastUpdatedBy: {
          id: adminUser?._id || null,
          name: adminUser?.name || 'Admin',
          email: adminUser?.email || '',
        },
        auditHistory: nextAudit,
      },
    },
    { upsert: true }
  );

  draftContent.hasUnpublishedChanges = false;
  draftContent.lastPublishedAt = now;
  draftContent.auditHistory = nextAudit;
  await draftContent.save();

  return getAdminPricingOverview();
}

export async function resolveActivePublishedPlan(planIdentifier = 'Standard') {
  await ensureDefaultPricing();
  const raw = String(planIdentifier || 'Standard').trim();

  if (raw.toLowerCase() === 'not sure' || raw.toLowerCase() === 'not-sure') {
    return {
      planId: null,
      name: 'Not Sure',
      slug: 'not-sure',
      pricePerPage: 0,
    };
  }

  const query = {
    stage: 'published',
    isActive: true,
    $or: [
      { slug: raw.toLowerCase() },
      { name: new RegExp(`^${raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    ],
  };

  if (mongoose.Types.ObjectId.isValid(raw)) {
    query.$or.unshift({ _id: raw });
  }

  const plan = await PricingPlan.findOne(query).lean();
  if (!plan) {
    throw new ApiError(400, `Selected pricing plan "${raw}" is not currently available.`);
  }

  return {
    planId: plan._id,
    name: plan.name,
    slug: plan.slug,
    pricePerPage: Number(plan.pricePerPage) || 0,
  };
}
