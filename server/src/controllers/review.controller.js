import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import {
  createPublicReview,
  deleteReviewById,
  getAdminReviews,
  getPublicReviews,
  getPublicReviewsSummary,
  moderateReview,
} from '../services/review.service.js';

export const submitReview = asyncHandler(async (req, res) => {
  const review = await createPublicReview(req.body);
  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { review },
        'Thank you! Your review has been submitted and is awaiting admin approval.'
      )
    );
});

export const listPublicReviews = asyncHandler(async (req, res) => {
  const data = await getPublicReviews({ query: req.query });
  res.status(200).json(new ApiResponse(200, data, 'Reviews fetched successfully'));
});

export const getReviewsSummary = asyncHandler(async (_req, res) => {
  const summary = await getPublicReviewsSummary();
  res.status(200).json(new ApiResponse(200, { summary }, 'Review summary fetched successfully'));
});

export const listAdminReviews = asyncHandler(async (req, res) => {
  const data = await getAdminReviews({ query: req.query });
  res.status(200).json(new ApiResponse(200, data, 'Admin reviews fetched successfully'));
});

export const approveReview = asyncHandler(async (req, res) => {
  const review = await moderateReview({
    reviewId: req.params.reviewId,
    adminUser: req.user,
    status: 'Approved',
  });
  res.status(200).json(new ApiResponse(200, { review }, 'Review approved for public display'));
});

export const rejectReview = asyncHandler(async (req, res) => {
  const review = await moderateReview({
    reviewId: req.params.reviewId,
    adminUser: req.user,
    status: 'Rejected',
  });
  res.status(200).json(new ApiResponse(200, { review }, 'Review rejected'));
});

export const deleteReview = asyncHandler(async (req, res) => {
  const result = await deleteReviewById({ reviewId: req.params.reviewId });
  res.status(200).json(new ApiResponse(200, result, 'Review deleted successfully'));
});
