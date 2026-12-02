export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SERVER_BASE_URL = API_URL.replace(/\/api\/?$/, '');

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

export const WRITING_CATEGORIES = WORK_TYPES;

export const WORK_TYPE_DESCRIPTIONS = {
  Assignment: 'Coursework, essays, and structured academic assignments.',
  'Notebook Work': 'Cleanly written or formatted subject notebook work.',
  'Lab File': 'Experiment records, observations, and lab documentation.',
  'Practical File': 'Practical records, procedures, and viva-ready files.',
  'Project Work': 'Academic or technical project reports and documentation.',
  'Research Work': 'Literature reviews, research papers, and structured studies.',
  'Report Writing': 'Analytical, academic, or business reports.',
  'Article Writing': 'Well-structured articles and long-form editorial content.',
  Other: 'Custom writing or academic documentation requirements.',
};

export const WORK_TYPE_FIELDS = {
  Assignment: {
    showSubject: true,
    showCourse: true,
    showInstitution: true,
    showSemester: true,
    topicLabel: 'Topic / Assignment Title',
    showNumberOfSubjects: true,
    showExperiments: false,
    showNotebookType: false,
    showFormat: true,
  },
  'Notebook Work': {
    showSubject: true,
    showCourse: true,
    showInstitution: true,
    showSemester: true,
    topicLabel: 'Notebook Subject / Unit Covered',
    showNumberOfSubjects: true,
    showExperiments: false,
    showNotebookType: true,
    showFormat: true,
  },
  'Lab File': {
    showSubject: true,
    showCourse: true,
    showInstitution: true,
    showSemester: true,
    topicLabel: 'Lab File Title / Subject Area',
    showNumberOfSubjects: false,
    showExperiments: true,
    showNotebookType: false,
    showFormat: true,
  },
  'Practical File': {
    showSubject: true,
    showCourse: true,
    showInstitution: true,
    showSemester: true,
    topicLabel: 'Practical File Title',
    showNumberOfSubjects: false,
    showExperiments: true,
    showNotebookType: false,
    showFormat: true,
  },
  'Project Work': {
    showSubject: true,
    showCourse: true,
    showInstitution: true,
    showSemester: true,
    topicLabel: 'Project Title',
    showNumberOfSubjects: false,
    showExperiments: false,
    showNotebookType: false,
    showFormat: true,
  },
  'Research Work': {
    showSubject: true,
    showCourse: true,
    showInstitution: true,
    showSemester: true,
    topicLabel: 'Research Topic / Paper Title',
    showNumberOfSubjects: false,
    showExperiments: false,
    showNotebookType: false,
    showFormat: true,
  },
  'Report Writing': {
    showSubject: true,
    showCourse: false,
    showInstitution: true,
    showSemester: false,
    topicLabel: 'Report Title / Subject',
    showNumberOfSubjects: false,
    showExperiments: false,
    showNotebookType: false,
    showFormat: false,
  },
  'Article Writing': {
    showSubject: false,
    showCourse: false,
    showInstitution: false,
    showSemester: false,
    topicLabel: 'Article Topic / Headline',
    showNumberOfSubjects: false,
    showExperiments: false,
    showNotebookType: false,
    showFormat: false,
  },
  Other: {
    showSubject: true,
    showCourse: false,
    showInstitution: false,
    showSemester: false,
    topicLabel: 'Work Title / Topic',
    showNumberOfSubjects: false,
    showExperiments: false,
    showNotebookType: false,
    showFormat: true,
  },
};

export function mapServiceCategoryToWorkType(category = '') {
  const map = {
    'Academic Writing': 'Assignment',
    'Research Writing': 'Research Work',
    'Content Writing': 'Report Writing',
    'Blog Writing': 'Article Writing',
    'Article Writing': 'Article Writing',
    'Technical Writing': 'Project Work',
  };
  if (WORK_TYPES.includes(category)) return category;
  return map[category] || 'Assignment';
}

export const REQUEST_STATUSES = [
  'New',
  'Under Review',
  'Awaiting Client Confirmation',
  'Accepted',
  'In Progress',
  'Completed',
  'Rejected',
];

export const STATUS_STYLES = {
  New: {
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-500',
  },
  Pending: {
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  'Under Review': {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-500',
  },
  'Awaiting Client Confirmation': {
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    dot: 'bg-orange-500',
  },
  'Awaiting Client Response': {
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    dot: 'bg-orange-500',
  },
  Accepted: {
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    dot: 'bg-teal-500',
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

export const REQUEST_PRICING_OPTIONS = [
  ...PRICING_PLANS.map((p) => ({
    id: p.id,
    name: p.name,
    subtitle: p.tagline,
    pricePerPage: p.pricePerPage,
    label: `${p.name} – ₹${p.pricePerPage} per page`,
    badge: p.badge,
  })),
  {
    id: 'Not Sure',
    name: 'Not Sure – Let Admin Suggest',
    subtitle: 'Our team will review your requirements and confirm the best rate.',
    pricePerPage: 0,
    label: 'Not Sure – Let Admin Suggest',
    badge: null,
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

export function calculateQuote({ pricingPlan = 'Standard', pages = 1 }) {
  const matched = REQUEST_PRICING_OPTIONS.find((p) => p.id === pricingPlan) || REQUEST_PRICING_OPTIONS[1];
  const safePages = Math.max(1, Math.min(2000, Math.floor(Number(pages) || 1)));
  const wordCount = safePages * WORDS_PER_PAGE;
  const total = safePages * matched.pricePerPage;
  const deliveryEstimate = estimateDeliveryTimeline(safePages);

  return {
    plan: matched,
    pages: safePages,
    wordCount,
    basePrice: total,
    total,
    deliveryEstimate,
    urgencyLabel: `Est. ${deliveryEstimate.estimate} (confirmed by admin)`,
  };
}

export function normalizeIndianPhone(rawValue = '') {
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

export function toTelHref(phone = '') {
  const normalized = normalizeIndianPhone(phone);
  return normalized ? `tel:${normalized}` : `tel:${phone.replace(/\s+/g, '')}`;
}

export function toWhatsAppHref(phone = '', message = '') {
  const normalized = normalizeIndianPhone(phone);
  if (!normalized) return null;
  const digits = normalized.replace('+', '');
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function resolveAttachmentUrl(attachment) {
  const rawUrl = attachment?.url || attachment?.fileUrl;
  if (!rawUrl) return '#';
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    return rawUrl;
  }
  return `${SERVER_BASE_URL}${rawUrl}`;
}
