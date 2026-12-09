import mongoose from 'mongoose';
import {
  ALL_SUPPORTED_PRICING_PLANS,
  ALL_SUPPORTED_STATUSES,
  ALL_SUPPORTED_WORK_TYPES,
  WORK_FORMATS,
} from '../utils/constants.js';

const attachmentSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    fileName: { type: String, default: '' },
    mimeType: { type: String, required: true },
    fileType: { type: String, default: '' },
    size: { type: Number, required: true },
    url: { type: String, required: true },
    fileUrl: { type: String, default: '' },
    storage: { type: String, enum: ['local', 'cloudinary'], default: 'local' },
  },
  { _id: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ALL_SUPPORTED_STATUSES,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    changedByLabel: {
      type: String,
      trim: true,
      default: '',
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const requestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    referenceId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      index: true,
    },
    trackingTokenHash: {
      type: String,
      select: false,
      default: '',
    },
    submissionKey: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    // Optional User reference for backwards compatibility with legacy client accounts
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    // Primary contact info collected without requiring a client account
    clientInfo: {
      name: {
        type: String,
        required: [true, 'Client full name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [100, 'Name cannot exceed 100 characters'],
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        default: '',
        index: true,
      },
      emailVerified: {
        type: Boolean,
        default: false,
      },
      emailVerifiedAt: {
        type: Date,
        default: null,
      },
      phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        index: true,
      },
      whatsappNumber: {
        type: String,
        trim: true,
        default: '',
      },
      preferredContactMethod: {
        type: String,
        trim: true,
        maxlength: [60, 'Preferred contact method cannot exceed 60 characters'],
        default: 'Call or WhatsApp',
      },
      bestTimeToContact: {
        type: String,
        trim: true,
        maxlength: [80, 'Best time to contact cannot exceed 80 characters'],
        default: 'Anytime',
      },
      phoneVerified: {
        type: Boolean,
        default: false,
      },
      phoneVerifiedAt: {
        type: Date,
        default: null,
      },
    },
    workDetails: {
      workType: {
        type: String,
        enum: {
          values: ALL_SUPPORTED_WORK_TYPES,
          message: 'Invalid work type',
        },
        required: true,
        index: true,
      },
      customWorkType: {
        type: String,
        trim: true,
        maxlength: [150, 'Custom work type cannot exceed 150 characters'],
        default: '',
      },
      subject: {
        type: String,
        trim: true,
        maxlength: [150, 'Subject cannot exceed 150 characters'],
        default: '',
      },
      course: {
        type: String,
        trim: true,
        maxlength: [150, 'Course / Class cannot exceed 150 characters'],
        default: '',
      },
      institution: {
        type: String,
        trim: true,
        maxlength: [200, 'Institution name cannot exceed 200 characters'],
        default: '',
      },
      semester: {
        type: String,
        trim: true,
        maxlength: [80, 'Semester / Year cannot exceed 80 characters'],
        default: '',
      },
      topic: {
        type: String,
        trim: true,
        maxlength: [200, 'Topic cannot exceed 200 characters'],
        default: '',
      },
      numberOfPages: {
        type: Number,
        min: [1, 'Number of pages must be at least 1'],
        max: [2000, 'Number of pages cannot exceed 2,000'],
        default: 1,
      },
      numberOfSubjects: {
        type: Number,
        min: [1, 'Number of subjects must be at least 1'],
        max: [50, 'Number of subjects cannot exceed 50'],
        default: null,
      },
      numberOfExperiments: {
        type: Number,
        min: [1, 'Number of experiments must be at least 1'],
        max: [200, 'Number of experiments cannot exceed 200'],
        default: null,
      },
      notebookType: {
        type: String,
        trim: true,
        maxlength: [100, 'Notebook type cannot exceed 100 characters'],
        default: '',
      },
      workFormat: {
        type: String,
        enum: WORK_FORMATS,
        default: 'Typed',
      },
      language: {
        type: String,
        trim: true,
        maxlength: [60, 'Language preference cannot exceed 60 characters'],
        default: 'English',
      },
      description: {
        type: String,
        required: [true, 'Detailed description is required'],
        trim: true,
        minlength: [10, 'Description must be at least 10 characters'],
      },
      additionalInstructions: {
        type: String,
        trim: true,
        maxlength: [3000, 'Additional instructions cannot exceed 3,000 characters'],
        default: '',
      },
    },
    // Top-level normalized fields kept synced for indexing and existing UI/API compatibility
    title: {
      type: String,
      required: [true, 'Request title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    category: {
      type: String,
      enum: {
        values: ALL_SUPPORTED_WORK_TYPES,
        message: 'Invalid work category',
      },
      required: [true, 'Work type is required'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Detailed description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
    },
    wordCount: {
      type: Number,
      min: [50, 'Word count must be at least 50'],
      max: [500000, 'Word count cannot exceed 500,000'],
      default: 250,
    },
    pages: {
      type: Number,
      min: [1, 'Pages must be at least 1'],
      max: [2000, 'Pages cannot exceed 2,000'],
      default: 1,
    },
    pricingPlan: {
      type: String,
      trim: true,
      maxlength: [80, 'Pricing plan name cannot exceed 80 characters'],
      default: 'Standard',
    },
    estimatedPrice: {
      type: Number,
      min: [0, 'Estimated price cannot be negative'],
      default: 0,
    },
    pricing: {
      plan: {
        type: String,
        trim: true,
        maxlength: [80, 'Pricing plan name cannot exceed 80 characters'],
        default: 'Standard',
      },
      planId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PricingPlan',
        default: null,
      },
      planSlug: {
        type: String,
        trim: true,
        default: '',
      },
      pricePerPage: {
        type: Number,
        min: 0,
        default: 12,
      },
      estimatedAmount: {
        type: Number,
        min: 0,
        default: 0,
      },
      finalAmount: {
        type: Number,
        min: 0,
        default: null,
      },
    },
    attachments: {
      type: [attachmentSchema],
      default: [],
    },
    preferredDeliveryDate: {
      type: Date,
      required: [true, 'Preferred completion date is required'],
    },
    preferredCompletionDate: {
      type: Date,
      default: null,
    },
    assignedDeliveryDate: {
      type: Date,
      default: null,
    },
    assignedCompletionDate: {
      type: Date,
      default: null,
    },
    deadlineNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Deadline notes cannot exceed 1,000 characters'],
      default: '',
    },
    additionalInstructions: {
      type: String,
      trim: true,
      maxlength: [3000, 'Additional instructions cannot exceed 3,000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ALL_SUPPORTED_STATUSES,
        message: 'Invalid request status',
      },
      default: 'New',
      index: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: [5000, 'Admin notes cannot exceed 5,000 characters'],
      default: '',
      select: false,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        delete ret.trackingTokenHash;
        return ret;
      },
    },
  }
);

requestSchema.index({ 'clientInfo.phone': 1, createdAt: -1 });
requestSchema.index({ 'clientInfo.name': 1 });
requestSchema.index({ status: 1, category: 1, createdAt: -1 });
requestSchema.index({ preferredDeliveryDate: 1 });
requestSchema.index({
  title: 'text',
  requestId: 'text',
  referenceId: 'text',
  description: 'text',
  'clientInfo.name': 'text',
  'clientInfo.phone': 'text',
  'workDetails.subject': 'text',
});

const Request = mongoose.model('Request', requestSchema);
export default Request;
