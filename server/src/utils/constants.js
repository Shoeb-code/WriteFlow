export const WORK_TYPES = [
  'Assignment',
  'Notebook Work',
  'Lab File',
  'Practical File',
  'Project Work',
  'Research Work',
  'Report Writing',
  'Article Writing',
  'Other',
];

export const LEGACY_WRITING_CATEGORIES = [
  'Blog Writing',
  'Content Writing',
  'Academic Writing',
  'Technical Writing',
];

export const ALL_SUPPORTED_WORK_TYPES = [
  ...WORK_TYPES,
  ...LEGACY_WRITING_CATEGORIES,
];

// Keep WRITING_CATEGORIES alias for backward compatibility
export const WRITING_CATEGORIES = WORK_TYPES;

export const WORK_FORMATS = ['Typed', 'Handwritten', 'Not Sure'];

export const REQUEST_STATUSES = [
  'New',
  'Under Review',
  'Awaiting Client Confirmation',
  'Accepted',
  'In Progress',
  'Completed',
  'Rejected',
];

export const ALL_SUPPORTED_STATUSES = [
  ...REQUEST_STATUSES,
  'Pending',
  'Awaiting Client Response',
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
  'Not Sure': {
    name: 'Not Sure',
    pricePerPage: 0,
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
    pricePerPage: plan.pricePerPage,
    pages: safePages,
    estimatedPrice,
  };
}

/**
 * Validates and normalizes an Indian mobile phone number to +91XXXXXXXXXX.
 * Accepts 10-digit numbers starting with 6-9, optionally prefixed with 0, 91, or +91.
 */
export function normalizeIndianPhone(rawValue) {
  if (typeof rawValue !== 'string') return null;
  const digits = rawValue.replace(/[\s\-().]/g, '');
  let localTen = digits;
  if (digits.startsWith('+91')) {
    localTen = digits.slice(3);
  } else if (digits.startsWith('91') && digits.length === 12) {
    localTen = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    localTen = digits.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(localTen)) {
    return null;
  }

  return `+91${localTen}`;
}

export const USER_ROLES = {
  CLIENT: 'client',
  ADMIN: 'admin',
};
