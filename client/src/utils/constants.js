export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SERVER_BASE_URL = API_URL.replace(/\/api\/?$/, '');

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

export const STATUS_STYLES = {
  Pending: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  'Under Review': {
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-500',
  },
  'Awaiting Client Response': {
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    dot: 'bg-orange-500',
  },
  Accepted: {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-500',
  },
  'In Progress': {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-600',
  },
  Completed: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
  },
};

// Initially 250 words per page; kept centralized so admin configuration can adjust it later.
export const WORDS_PER_PAGE = 250;

export const CURRENCY_SYMBOL = '₹';

export function formatINR(amount, { decimals = 0 } = {}) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const PRICING_PLANS = [
  {
    id: 'Basic',
    name: 'Basic',
    tagline: 'An affordable option for straightforward writing requirements.',
    pricePerPage: 8,
    badge: null,
    recommended: false,
    ctaLabel: 'Choose Basic',
    turnaroundLabel: 'Standard queue · Delivery confirmed by admin',
    features: [
      'Basic writing assistance',
      'Standard formatting',
      'Clear document structure',
      'Client-admin communication',
      'Request status tracking',
      'Delivery date assignment',
    ],
  },
  {
    id: 'Standard',
    name: 'Standard',
    tagline: 'Balanced writing support for more detailed requirements.',
    pricePerPage: 12,
    badge: 'Popular choice',
    recommended: true,
    ctaLabel: 'Choose Standard',
    turnaroundLabel: 'Priority review · Delivery confirmed by admin',
    features: [
      'All Basic features',
      'More detailed content structuring',
      'Enhanced formatting',
      'Additional requirement clarification',
      'Priority request review',
      'Progress tracking',
      'Direct communication with admin',
    ],
  },
  {
    id: 'Premium',
    name: 'Premium',
    tagline: 'For complex and detailed writing requirements.',
    pricePerPage: 15,
    badge: null,
    recommended: false,
    ctaLabel: 'Choose Premium',
    turnaroundLabel: 'Dedicated coordination · Priority handling',
    features: [
      'All Standard features',
      'Advanced content structuring',
      'Detailed formatting requirements',
      'Dedicated request coordination',
      'Priority handling',
      'Delivery updates',
      'Dedicated communication support',
    ],
  },
];

export const DELIVERY_TIMELINE_ESTIMATES = [
  { range: '1–5 pages', minPages: 1, maxPages: 5, estimate: '1–2 days', minDays: 1, maxDays: 2 },
  { range: '6–10 pages', minPages: 6, maxPages: 10, estimate: '2–3 days', minDays: 2, maxDays: 3 },
  { range: '11–20 pages', minPages: 11, maxPages: 20, estimate: '3–5 days', minDays: 3, maxDays: 5 },
  { range: '21–30 pages', minPages: 21, maxPages: 30, estimate: '5–7 days', minDays: 5, maxDays: 7 },
  {
    range: '30+ pages',
    minPages: 31,
    maxPages: Infinity,
    estimate: 'Confirmed by admin',
    minDays: null,
    maxDays: null,
  },
];

export function estimateDeliveryTimeline(pages = 1) {
  const safePages = Math.max(1, Math.floor(Number(pages) || 1));
  const tier =
    DELIVERY_TIMELINE_ESTIMATES.find(
      (item) => safePages >= item.minPages && safePages <= item.maxPages
    ) || DELIVERY_TIMELINE_ESTIMATES[DELIVERY_TIMELINE_ESTIMATES.length - 1];

  let estimatedDateIso = '';
  let estimatedDateLabel = 'Confirmed by admin';

  if (tier.maxDays !== null) {
    const target = new Date();
    target.setDate(target.getDate() + tier.maxDays);
    estimatedDateIso = target.toISOString().split('T')[0];
    estimatedDateLabel = `${target.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })} (${tier.estimate})`;
  }

  return {
    ...tier,
    estimatedDateIso,
    estimatedDateLabel,
  };
}

export function calculateQuote({
  pricingPlan = 'Standard',
  pages = 1,
}) {
  const plan = PRICING_PLANS.find((p) => p.id === pricingPlan) || PRICING_PLANS[1];
  const safePages = Math.max(1, Math.min(2000, Math.floor(Number(pages) || 1)));
  const wordCount = safePages * WORDS_PER_PAGE;
  const total = safePages * plan.pricePerPage;
  const deliveryEstimate = estimateDeliveryTimeline(safePages);

  return {
    plan,
    pages: safePages,
    wordCount,
    basePrice: total,
    total,
    deliveryEstimate,
    urgencyLabel: `Est. ${deliveryEstimate.estimate} (confirmed by admin)`,
  };
}

export function resolveAttachmentUrl(attachment) {
  if (!attachment?.url) return '#';
  if (attachment.url.startsWith('http://') || attachment.url.startsWith('https://')) {
    return attachment.url;
  }
  return `${SERVER_BASE_URL}${attachment.url}`;
}
