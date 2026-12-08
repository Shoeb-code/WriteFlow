import { Router } from 'express';
import {
  confirmPhoneOtp,
  createRequest,
  getMyRequests,
  getRequestById,
  getRequestByReference,
  requestPhoneOtp,
} from '../controllers/request.controller.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.middleware.js';
import { requireClient } from '../middleware/admin.middleware.js';
import { createRateLimiter } from '../middleware/rateLimit.middleware.js';
import { uploadAttachments } from '../middleware/upload.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { createWorkRequestSchema } from '../validators/request.validator.js';

const router = Router();

const publicRequestRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 20,
  message: 'Too many submissions from this IP. Please wait a few minutes before trying again.',
});

const referenceLookupRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 60,
  message: 'Too many status lookup attempts. Please wait a few minutes.',
});

const otpRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  message: 'Too many OTP requests. Please wait a few minutes before trying again.',
});

// Phone OTP endpoints for public order verification
router.post('/otp/send', otpRateLimiter, requestPhoneOtp);
router.post('/otp/verify', otpRateLimiter, confirmPhoneOtp);

// Public work request submission (no client account required)
router.post(
  '/',
  publicRequestRateLimiter,
  optionalAuthenticate,
  uploadAttachments,
  validateBody(createWorkRequestSchema),
  createRequest
);

// Public privacy-protected reference lookup (requires valid tracking token)
router.get('/reference/:referenceId', referenceLookupRateLimiter, getRequestByReference);

// Authenticated legacy client portal endpoints
router.get('/my-requests', authenticate, requireClient, getMyRequests);
router.get('/:requestId', authenticate, getRequestById);

export default router;
