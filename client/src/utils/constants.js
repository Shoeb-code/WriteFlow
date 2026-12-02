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

export const WORDS_PER_PAGE = 275;

export const CURRENCY_SYMBOL = '₹';

export function formatINR(amount, { decimals = 2 } = {}) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const PRICING_PLANS = [
  {
    id: 'Standard',
    name: 'Standard',
    tagline: 'Reliable everyday content & blogs',
    pricePerPage: 8,
    minTurnaroundDays: 5,
    turnaroundLabel: '5+ days standard delivery',
    revisions: '1 revision round',
    features: [
      'Original human-written content',
      'Plagiarism & grammar verification',
      '1 free revision round',
      'Standard editorial review',
    ],
    recommended: false,
  },
  {
    id: 'Professional',
    name: 'Professional',
    tagline: 'Deep research, SEO & editorial polish',
    pricePerPage: 14,
    minTurnaroundDays: 3,
    turnaroundLabel: '3–4 days priority delivery',
    revisions: '2 revision rounds',
    features: [
      'Senior subject-aligned writer',
      'In-depth research & citations',
      'SEO keyword & structure optimization',
      '2 free revision rounds',
    ],
    recommended: true,
  },
  {
    id: 'Executive',
    name: 'Executive',
    tagline: 'Urgent turnaround & specialist expertise',
    pricePerPage: 22,
    minTurnaroundDays: 1,
    turnaroundLabel: '24–48h express delivery',
    revisions: 'Unlimited revisions (within scope)',
    features: [
      'Top-tier industry specialist writer',
      'Express 24–48h priority queue',
      'Executive tone & formatting polish',
      'Unlimited scope-aligned revisions',
    ],
    recommended: false,
  },
];

export const CATEGORY_MULTIPLIERS = {
  'Blog Writing': 1.0,
  'Content Writing': 1.0,
  'Article Writing': 1.1,
  'Academic Writing': 1.25,
  'Technical Writing': 1.3,
  'Research Writing': 1.3,
  Other: 1.0,
};

export function calculateQuote({
  pricingPlan = 'Professional',
  pages = 1,
  category = 'Blog Writing',
  preferredDeliveryDate = '',
}) {
  const plan = PRICING_PLANS.find((p) => p.id === pricingPlan) || PRICING_PLANS[0];
  const safePages = Math.max(1, Math.min(2000, Number(pages) || 1));
  const wordCount = safePages * WORDS_PER_PAGE;
  const categoryMultiplier = CATEGORY_MULTIPLIERS[category] ?? 1.0;

  let diffDays = null;
  let urgencyMultiplier = 1.0;
  let urgencyLabel = 'Standard schedule';

  if (preferredDeliveryDate) {
    const target = new Date(preferredDeliveryDate);
    if (!Number.isNaN(target.getTime())) {
      const now = new Date();
      diffDays = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
      if (diffDays <= 1 && plan.id !== 'Executive') {
        urgencyMultiplier = 1.35;
        urgencyLabel = 'Express Rush (+35%)';
      } else if (diffDays <= 2 && plan.id === 'Standard') {
        urgencyMultiplier = 1.25;
        urgencyLabel = 'Priority Rush (+25%)';
      } else if (diffDays <= 2) {
        urgencyLabel = 'Included express SLA';
      } else {
        urgencyLabel = `${diffDays} day${diffDays === 1 ? '' : 's'} turnaround`;
      }
    }
  }

  const basePrice = safePages * plan.pricePerPage;
  const categoryAdjusted = basePrice * categoryMultiplier;
  const categoryAddon = Math.round((categoryAdjusted - basePrice) * 100) / 100;
  const total = Math.round(categoryAdjusted * urgencyMultiplier * 100) / 100;
  const rushFee = Math.round((total - categoryAdjusted) * 100) / 100;

  return {
    plan,
    pages: safePages,
    wordCount,
    categoryMultiplier,
    basePrice,
    categoryAddon,
    urgencyMultiplier,
    urgencyLabel,
    rushFee,
    diffDays,
    total,
  };
}

export function resolveAttachmentUrl(attachment) {
  if (!attachment?.url) return '#';
  if (attachment.url.startsWith('http://') || attachment.url.startsWith('https://')) {
    return attachment.url;
  }
  return `${SERVER_BASE_URL}${attachment.url}`;
}
