import { Router } from 'express';
import {
  getReviewsSummary,
  listPublicReviews,
  submitReview,
} from '../controllers/review.controller.js';
import { createRateLimiter } from '../middleware/rateLimit.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { createReviewSchema } from '../validators/review.validator.js';

const router = Router();

const reviewRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
  message: 'Too many review submissions from this IP. Please try again later.',
});

router.post('/', reviewRateLimiter, validateBody(createReviewSchema), submitReview);
router.get('/summary', getReviewsSummary);
router.get('/', listPublicReviews);

export default router;
