import mongoose from 'mongoose';
import { ALL_SUPPORTED_WORK_TYPES } from '../utils/constants.js';

export const REVIEW_STATUSES = ['Pending', 'Approved', 'Rejected'];

const reviewSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      select: false,
    },
    workCategory: {
      type: String,
      enum: {
        values: ALL_SUPPORTED_WORK_TYPES,
        message: 'Invalid work category',
      },
      required: [true, 'Work category is required'],
      index: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be a whole number between 1 and 5',
      },
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Review title is required'],
      trim: true,
      minlength: [3, 'Review title must be at least 3 characters'],
      maxlength: [120, 'Review title cannot exceed 120 characters'],
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      minlength: [10, 'Review must be at least 10 characters'],
      maxlength: [500, 'Review cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: REVIEW_STATUSES,
      default: 'Pending',
      index: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    moderatedAt: {
      type: Date,
      default: null,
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

reviewSchema.index({ status: 1, createdAt: -1 });
reviewSchema.index({ status: 1, rating: -1, createdAt: -1 });
reviewSchema.index({ workCategory: 1, status: 1 });
reviewSchema.index({ clientName: 'text', title: 'text', comment: 'text' });

const Review = mongoose.model('Review', reviewSchema);
export default Review;
