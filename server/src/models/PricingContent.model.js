import mongoose from 'mongoose';

const trustPointSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, maxlength: 80, required: true },
  },
  { _id: false }
);

const deliveryTimelineItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    rangeLabel: { type: String, required: true, trim: true, maxlength: 80 },
    minPages: { type: Number, required: true, min: 1 },
    maxPages: { type: Number, default: null },
    estimateText: { type: String, required: true, trim: true, maxlength: 100 },
    minDays: { type: Number, default: null, min: 0 },
    maxDays: { type: Number, default: null, min: 0 },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const guidelineCardSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const faqItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    question: { type: String, required: true, trim: true, maxlength: 240 },
    answer: { type: String, required: true, trim: true, maxlength: 2000 },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const auditEntrySchema = new mongoose.Schema(
  {
    action: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true, maxlength: 400 },
    actorName: { type: String, trim: true, default: 'Admin' },
    actorEmail: { type: String, trim: true, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const pricingContentSchema = new mongoose.Schema(
  {
    stage: {
      type: String,
      enum: ['draft', 'published'],
      required: true,
      unique: true,
    },
    hero: {
      eyebrow: { type: String, trim: true, maxlength: 80, default: 'Per-Page Plans & Calculator' },
      headline: {
        type: String,
        trim: true,
        maxlength: 200,
        default: 'Simple, Transparent Pricing for Every Writing Need.',
      },
      description: {
        type: String,
        trim: true,
        maxlength: 600,
        default:
          'Choose the right writing plan based on your requirements and budget. Our per-page pricing makes it easier to plan your project without complicated pricing structures.',
      },
      estimateNote: {
        type: String,
        trim: true,
        maxlength: 300,
        default:
          'All estimates include clear admin communication and confirmed delivery timelines before work begins.',
      },
      samplePagesCount: { type: Number, min: 1, max: 500, default: 10 },
      trustPoints: {
        type: [trustPointSchema],
        default: [
          { label: 'Clear Per-Page Rates' },
          { label: 'No Hidden Charges' },
          { label: 'Admin Confirmed Delivery' },
        ],
      },
    },
    deliveryTimeline: {
      type: [deliveryTimelineItemSchema],
      default: [],
    },
    pricingInformation: {
      calculatorHelperText: {
        type: String,
        trim: true,
        maxlength: 400,
        default:
          'All page counts map to ~250 words per page. Select a plan and enter your page count to see an instant estimate.',
      },
      estimateNoticeTitle: {
        type: String,
        trim: true,
        maxlength: 120,
        default: 'Estimate Notice',
      },
      estimateNoticeBody: {
        type: String,
        trim: true,
        maxlength: 500,
        default:
          'The displayed calculator amount is an estimate. Final pricing and delivery timeline are confirmed by the admin based on your specific requirements.',
      },
      guidelineCards: {
        type: [guidelineCardSchema],
        default: [],
      },
    },
    faqs: {
      type: [faqItemSchema],
      default: [],
    },
    hasUnpublishedChanges: {
      type: Boolean,
      default: false,
    },
    lastPublishedAt: {
      type: Date,
      default: null,
    },
    lastUpdatedBy: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      name: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
    },
    auditHistory: {
      type: [auditEntrySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const PricingContent = mongoose.model('PricingContent', pricingContentSchema);

export default PricingContent;
