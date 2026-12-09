import { Router } from 'express';
import {
  confirmEmailOtp,
  confirmPhoneOtp,
  createRequest,
  getMyRequests,
  getRequestById,
  getRequestByReference,
  requestEmailOtp,
  requestPhoneOtp,
} from '../controllers/request.controller.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.middleware.js';
import { requireClient } from '../middleware/admin.middleware.js';
import { createRateLimiter } from '../middleware/rateLimit.middleware.js';
import { uploadAttachments } from '../middleware/upload.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { normalizeIndianPhone } from '../utils/constants.js';
import { normalizeEmailAddress } from '../services/otp.service.js';
import {
  createWorkRequestSchema,
  sendEmailOtpSchema,
  verifyEmailOtpSchema,
} from '../validators/request.validator.js';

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

const otpSendIpLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  message: 'Too many OTP requests from this network. Please wait a few minutes before trying again.',
});

const otpSendPhoneLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 6,
  keyGenerator: (req) => normalizeIndianPhone(req.body?.phone),
  message: 'Too many OTP requests for this phone number. Please wait before trying again.',
});

const otpVerifyIpLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 30,
  message: 'Too many OTP verification attempts from this network. Please wait and try again.',
});

const otpVerifyPhoneLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  keyGenerator: (req) => normalizeIndianPhone(req.body?.phone),
  message: 'Too many OTP verification attempts for this phone number. Please wait and try again.',
});

const emailOtpSendLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 6,
  keyGenerator: (req) => normalizeEmailAddress(req.body?.email),
  message: 'Too many OTP requests for this email address. Please wait before trying again.',
});

const emailOtpVerifyLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  keyGenerator: (req) => normalizeEmailAddress(req.body?.email),
  message: 'Too many verification attempts for this email address. Please wait and try again.',
});

// Email OTP endpoints (Brevo Transactional Email API)
router.post(
  '/email-otp/send',
  otpSendIpLimiter,
  emailOtpSendLimiter,
  validateBody(sendEmailOtpSchema),
  requestEmailOtp
);
router.post(
  '/email-otp/verify',
  otpVerifyIpLimiter,
  emailOtpVerifyLimiter,
  validateBody(verifyEmailOtpSchema),
  confirmEmailOtp
);

// Phone OTP endpoints preserved for future activation (disabled in UI for now)
router.post('/otp/send', otpSendIpLimiter, otpSendPhoneLimiter, requestPhoneOtp);
router.post('/otp/verify', otpVerifyIpLimiter, otpVerifyPhoneLimiter, confirmPhoneOtp);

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
