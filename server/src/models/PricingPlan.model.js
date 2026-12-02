import mongoose from 'mongoose';

const pricingPlanSchema = new mongoose.Schema(
  {
    stage: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Plan name is required'],
      trim: true,
      minlength: [2, 'Plan name must be at least 2 characters'],
      maxlength: [80, 'Plan name cannot exceed 80 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Plan slug is required'],
      trim: true,
      lowercase: true,
      maxlength: [80, 'Plan slug cannot exceed 80 characters'],
    },
    pricePerPage: {
      type: Number,
      required: [true, 'Price per page is required'],
      min: [0, 'Price per page cannot be negative'],
      max: [100000, 'Price per page cannot exceed ₹1,00,000'],
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [240, 'Short description cannot exceed 240 characters'],
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1,000 characters'],
      default: '',
    },
    features: {
      type: [String],
      default: [],
    },
    turnaroundLabel: {
      type: String,
      trim: true,
      maxlength: [120, 'Turnaround label cannot exceed 120 characters'],
      default: 'Delivery confirmed by admin',
    },
    ctaLabel: {
      type: String,
      trim: true,
      maxlength: [60, 'CTA label cannot exceed 60 characters'],
      default: '',
    },
    badge: {
      type: String,
      trim: true,
      maxlength: [60, 'Badge text cannot exceed 60 characters'],
      default: null,
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    comparison: {
      enhancedStructuring: {
        type: String,
        enum: ['Included', 'Optional', 'Not Included'],
        default: 'Included',
      },
      priorityReview: {
        type: Boolean,
        default: false,
      },
      dedicatedCoordination: {
        type: Boolean,
        default: false,
      },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

pricingPlanSchema.index({ stage: 1, slug: 1 }, { unique: true });
pricingPlanSchema.index({ stage: 1, isActive: 1, displayOrder: 1 });

const PricingPlan = mongoose.model('PricingPlan', pricingPlanSchema);

export default PricingPlan;
