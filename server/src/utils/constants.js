export const WRITING_CATEGORIES = [
  'Blog Writing',
  'Article Writing',
  'Content Writing',
  'Academic Writing',
  'Technical Writing',
  'Research Writing',
  'Other',
];

export const REQUEST_STATUSES = [
  'Pending',
  'Under Review',
  'Awaiting Client Response',
  'Accepted',
  'In Progress',
  'Completed',
  'Rejected',
];

export const PRICING_PLANS = {
  Standard: {
    name: 'Standard',
    pricePerPage: 15,
    wordsPerPage: 275,
    minTurnaroundDays: 5,
  },
  Professional: {
    name: 'Professional',
    pricePerPage: 24,
    wordsPerPage: 275,
    minTurnaroundDays: 3,
  },
  Executive: {
    name: 'Executive',
    pricePerPage: 38,
    wordsPerPage: 275,
    minTurnaroundDays: 1,
  },
};

export const PRICING_PLAN_NAMES = Object.keys(PRICING_PLANS);

export const CATEGORY_MULTIPLIERS = {
  'Blog Writing': 1.0,
  'Content Writing': 1.0,
  'Article Writing': 1.1,
  'Academic Writing': 1.25,
  'Technical Writing': 1.3,
  'Research Writing': 1.3,
  Other: 1.0,
};

export function calculateServerQuote({
  pricingPlan = 'Standard',
  pages = 1,
  category = 'Blog Writing',
  preferredDeliveryDate,
}) {
  const plan = PRICING_PLANS[pricingPlan] || PRICING_PLANS.Standard;
  const safePages = Math.max(1, Math.min(2000, Number(pages) || 1));
  const categoryMultiplier = CATEGORY_MULTIPLIERS[category] ?? 1.0;

  let urgencyMultiplier = 1.0;
  if (preferredDeliveryDate) {
    const target = new Date(preferredDeliveryDate);
    const now = new Date();
    const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 1 && pricingPlan !== 'Executive') {
      urgencyMultiplier = 1.35;
    } else if (diffDays <= 2 && pricingPlan === 'Standard') {
      urgencyMultiplier = 1.25;
    }
  }

  const baseSubtotal = safePages * plan.pricePerPage * categoryMultiplier;
  const estimatedPrice = Math.round(baseSubtotal * urgencyMultiplier * 100) / 100;

  return {
    pricingPlan: plan.name,
    pages: safePages,
    estimatedPrice,
  };
}

export const USER_ROLES = {
  CLIENT: 'client',
  ADMIN: 'admin',
};
