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

export const WORDS_PER_PAGE = 250;

export const PRICING_PLANS = {
  Basic: {
    name: 'Basic',
    pricePerPage: 8,
    wordsPerPage: WORDS_PER_PAGE,
  },
  Standard: {
    name: 'Standard',
    pricePerPage: 12,
    wordsPerPage: WORDS_PER_PAGE,
  },
  Premium: {
    name: 'Premium',
    pricePerPage: 15,
    wordsPerPage: WORDS_PER_PAGE,
  },
};

export const PRICING_PLAN_NAMES = Object.keys(PRICING_PLANS);

export const ALL_SUPPORTED_PRICING_PLANS = [
  ...PRICING_PLAN_NAMES,
  'Professional',
  'Executive',
];

export function calculateServerQuote({
  pricingPlan = 'Standard',
  pages = 1,
}) {
  const plan = PRICING_PLANS[pricingPlan] || PRICING_PLANS.Standard;
  const safePages = Math.max(1, Math.min(2000, Math.floor(Number(pages) || 1)));
  const estimatedPrice = Math.round(safePages * plan.pricePerPage * 100) / 100;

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
