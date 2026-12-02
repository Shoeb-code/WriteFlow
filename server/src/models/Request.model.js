import mongoose from 'mongoose';
import { ALL_SUPPORTED_PRICING_PLANS, REQUEST_STATUSES, WRITING_CATEGORIES } from '../utils/constants.js';

const attachmentSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true },
    storage: { type: String, enum: ['local', 'cloudinary'], default: 'local' },
  },
  { _id: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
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
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Request title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    category: {
      type: String,
      enum: {
        values: WRITING_CATEGORIES,
        message: 'Invalid writing category',
      },
      required: [true, 'Writing category is required'],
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
      required: [true, 'Word count is required'],
      min: [50, 'Word count must be at least 50'],
      max: [500000, 'Word count cannot exceed 500,000'],
    },
    pages: {
      type: Number,
      min: [1, 'Pages must be at least 1'],
      max: [2000, 'Pages cannot exceed 2,000'],
      default: 1,
    },
    pricingPlan: {
      type: String,
      enum: {
        values: ALL_SUPPORTED_PRICING_PLANS,
        message: 'Invalid pricing plan',
      },
      default: 'Standard',
    },
    estimatedPrice: {
      type: Number,
      min: [0, 'Estimated price cannot be negative'],
      default: 0,
    },
    attachments: {
      type: [attachmentSchema],
      default: [],
    },
    preferredDeliveryDate: {
      type: Date,
      required: [true, 'Preferred delivery date is required'],
    },
    assignedDeliveryDate: {
      type: Date,
      default: null,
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
        values: REQUEST_STATUSES,
        message: 'Invalid request status',
      },
      default: 'Pending',
      index: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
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
        return ret;
      },
    },
  }
);

requestSchema.index({ client: 1, createdAt: -1 });
requestSchema.index({ status: 1, category: 1, createdAt: -1 });
requestSchema.index({ title: 'text', requestId: 'text', description: 'text' });

const Request = mongoose.model('Request', requestSchema);
export default Request;
