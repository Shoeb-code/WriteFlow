import crypto from 'crypto';
import PhoneOtp from '../models/PhoneOtp.model.js';
import EmailOtp from '../models/EmailOtp.model.js';
import ApiError from '../utils/ApiError.js';
import { normalizeIndianPhone } from '../utils/constants.js';
import { deliverOtpSms } from './sms.service.js';
import { sendVerificationEmailViaBrevo } from './email.service.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getOtpPolicy() {
  const otpLength = Math.max(4, Math.min(8, Number(process.env.OTP_LENGTH) || 6));
  const expirySeconds = Math.max(60, Number(process.env.OTP_EXPIRY_SECONDS) || 300); // 5 minutes
  const resendCooldownSeconds = Math.max(15, Number(process.env.OTP_RESEND_COOLDOWN) || 60); // 60 seconds
  const maxAttempts = Math.max(1, Number(process.env.OTP_MAX_ATTEMPTS) || 5);
  const verifiedTokenTtlMs = 20 * 60 * 1000;

  return {
    otpLength,
    expirySeconds,
    expiryMs: expirySeconds * 1000,
    resendCooldownSeconds,
    resendCooldownMs: resendCooldownSeconds * 1000,
    maxAttempts,
    verifiedTokenTtlMs,
  };
}

function getEmailOtpPolicy() {
  const otpLength = Math.max(4, Math.min(8, Number(process.env.EMAIL_OTP_LENGTH) || 6));
  const expirySeconds = Math.max(60, Number(process.env.EMAIL_OTP_EXPIRY_SECONDS) || 300); // 5 minutes
  const resendCooldownSeconds = Math.max(15, Number(process.env.EMAIL_OTP_RESEND_COOLDOWN) || 60); // 60 seconds
  const maxAttempts = Math.max(1, Number(process.env.EMAIL_OTP_MAX_ATTEMPTS) || 5);
  const verifiedTokenTtlMs = 20 * 60 * 1000;

  return {
    otpLength,
    expirySeconds,
    expiryMs: expirySeconds * 1000,
    resendCooldownSeconds,
    resendCooldownMs: resendCooldownSeconds * 1000,
    maxAttempts,
    verifiedTokenTtlMs,
  };
}

export function normalizeEmailAddress(rawValue) {
  if (typeof rawValue !== 'string') return null;
  const normalized = rawValue.trim().toLowerCase();
  if (!normalized || normalized.length > 254 || !EMAIL_REGEX.test(normalized)) {
    return null;
  }
  return normalized;
}

function hashSecret(value) {
  const secret = process.env.JWT_SECRET || 'writeflow-otp-fallback';
  return crypto.createHmac('sha256', secret).update(String(value)).digest('hex');
}

function hashesEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

function maskPhone(normalizedPhone) {
  return normalizedPhone.replace(/(\+91)\d{6}(\d{4})/, '$1 ******$2');
}

function maskEmail(normalizedEmail) {
  const [local = '', domain = ''] = normalizedEmail.split('@');
  if (!domain) return '***';
  const visible = local.length <= 2 ? `${local.charAt(0)}*` : `${local.slice(0, 2)}***`;
  return `${visible}@${domain}`;
}

function generateNumericOtp(length = 6) {
  const min = 10 ** (length - 1);
  const max = 10 ** length;
  return String(crypto.randomInt(min, max));
}

// ---------------------------------------------------------------------------
// Mobile OTP Verification (Preserved for future activation)
// ---------------------------------------------------------------------------

export async function sendPhoneOtp(rawPhone) {
  const phone = normalizeIndianPhone(rawPhone);
  if (!phone) {
    throw new ApiError(400, 'Please enter a valid 10-digit Indian mobile number.');
  }

  const policy = getOtpPolicy();

  const latest = await PhoneOtp.findOne({ phone, purpose: 'work_request' }).sort({ createdAt: -1 });
  if (latest && latest.lastSentAt) {
    const elapsedMs = Date.now() - latest.lastSentAt.getTime();
    if (elapsedMs < policy.resendCooldownMs) {
      const waitSeconds = Math.ceil((policy.resendCooldownMs - elapsedMs) / 1000);
      throw new ApiError(429, `Please wait ${waitSeconds}s before requesting another OTP.`);
    }
  }

  const otp = generateNumericOtp(policy.otpLength);
  const otpHash = hashSecret(`work_request:${phone}:${otp}`);

  await PhoneOtp.deleteMany({ phone, purpose: 'work_request' });

  await PhoneOtp.create({
    phone,
    purpose: 'work_request',
    otpHash,
    attempts: 0,
    verified: false,
    verificationTokenHash: null,
    lastSentAt: new Date(),
    expiresAt: new Date(Date.now() + policy.expiryMs),
  });

  const delivery = await deliverOtpSms({
    phone,
    otp,
    expiryMinutes: Math.max(1, Math.round(policy.expirySeconds / 60)),
  });

  return {
    phone,
    maskedPhone: maskPhone(phone),
    expiresInSeconds: policy.expirySeconds,
    resendCooldownSeconds: policy.resendCooldownSeconds,
    deliveryMode: delivery.deliveryMode,
    ...(process.env.NODE_ENV !== 'production' && delivery.demoOtp
      ? { demoOtp: delivery.demoOtp }
      : {}),
  };
}

export async function verifyPhoneOtp({ phone: rawPhone, otp: rawOtp }) {
  const phone = normalizeIndianPhone(rawPhone);
  if (!phone) {
    throw new ApiError(400, 'Please enter a valid 10-digit Indian mobile number.');
  }

  const policy = getOtpPolicy();
  const otp = String(rawOtp || '').trim();
  const otpPattern = new RegExp(`^\\d{${policy.otpLength}}$`);
  if (!otpPattern.test(otp)) {
    throw new ApiError(400, `Please enter the ${policy.otpLength}-digit OTP sent to your phone.`);
  }

  const record = await PhoneOtp.findOne({ phone, purpose: 'work_request' }).sort({ createdAt: -1 });
  if (!record || record.expiresAt.getTime() < Date.now()) {
    throw new ApiError(400, 'OTP has expired or was not requested. Please tap Send OTP.');
  }

  if (record.verified) {
    throw new ApiError(400, 'This OTP has already been used. Request a new OTP if needed.');
  }

  if (record.attempts >= policy.maxAttempts) {
    throw new ApiError(429, 'Too many incorrect OTP attempts. Please request a new OTP.');
  }

  const expectedHash = hashSecret(`work_request:${phone}:${otp}`);
  if (!hashesEqual(expectedHash, record.otpHash)) {
    record.attempts += 1;
    await record.save();
    const remaining = Math.max(0, policy.maxAttempts - record.attempts);
    throw new ApiError(
      400,
      remaining > 0
        ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
        : 'Too many incorrect OTP attempts. Please request a new OTP.'
    );
  }

  const verificationToken = crypto.randomBytes(24).toString('hex');
  record.verified = true;
  record.verificationTokenHash = hashSecret(`work_request:${phone}:${verificationToken}`);
  record.expiresAt = new Date(Date.now() + policy.verifiedTokenTtlMs);
  await record.save();

  return {
    verified: true,
    phone,
    otpVerificationToken: verificationToken,
  };
}

export async function consumeOtpVerificationToken({ phone: rawPhone, token }) {
  const phone = normalizeIndianPhone(rawPhone);
  if (!phone || !token) {
    throw new ApiError(400, 'Phone OTP verification is required before submitting your request.');
  }

  const tokenHash = hashSecret(`work_request:${phone}:${token}`);
  const record = await PhoneOtp.findOneAndDelete({
    phone,
    purpose: 'work_request',
    verified: true,
    verificationTokenHash: tokenHash,
    expiresAt: { $gt: new Date() },
  });

  if (!record) {
    throw new ApiError(
      400,
      'Your phone OTP verification has expired, already been used, or does not match this number. Please verify again.'
    );
  }

  return {
    phoneVerified: true,
    phoneVerifiedAt: new Date(),
  };
}

// ---------------------------------------------------------------------------
// Email OTP Verification (Brevo Transactional Email API)
// ---------------------------------------------------------------------------

export async function sendEmailOtp(rawEmail) {
  const email = normalizeEmailAddress(rawEmail);
  if (!email) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }

  const policy = getEmailOtpPolicy();

  const latest = await EmailOtp.findOne({ email, purpose: 'work_request' }).sort({ createdAt: -1 });
  if (latest && latest.lastSentAt) {
    const elapsedMs = Date.now() - latest.lastSentAt.getTime();
    if (elapsedMs < policy.resendCooldownMs) {
      const waitSeconds = Math.ceil((policy.resendCooldownMs - elapsedMs) / 1000);
      throw new ApiError(429, `Please wait ${waitSeconds}s before requesting another email OTP.`);
    }
  }

  const otp = generateNumericOtp(policy.otpLength);
  const otpHash = hashSecret(`work_request_email:${email}:${otp}`);

  await EmailOtp.deleteMany({ email, purpose: 'work_request' });

  const createdRecord = await EmailOtp.create({
    email,
    purpose: 'work_request',
    otpHash,
    attempts: 0,
    verified: false,
    verificationTokenHash: null,
    lastSentAt: new Date(),
    expiresAt: new Date(Date.now() + policy.expiryMs),
  });

  try {
    await sendVerificationEmailViaBrevo({
      email,
      otp,
      expiryMinutes: Math.max(1, Math.round(policy.expirySeconds / 60)),
    });
  } catch (error) {
    // Do not leave a pending cooldown or un-delivered OTP record if Brevo fails
    await EmailOtp.deleteOne({ _id: createdRecord._id }).catch(() => {});
    throw error;
  }

  return {
    email,
    maskedEmail: maskEmail(email),
    expiresInSeconds: policy.expirySeconds,
    resendCooldownSeconds: policy.resendCooldownSeconds,
  };
}

export async function verifyEmailOtp({ email: rawEmail, otp: rawOtp }) {
  const email = normalizeEmailAddress(rawEmail);
  if (!email) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }

  const policy = getEmailOtpPolicy();
  const otp = String(rawOtp || '').trim();
  const otpPattern = new RegExp(`^\\d{${policy.otpLength}}$`);
  if (!otpPattern.test(otp)) {
    throw new ApiError(
      400,
      `Please enter the ${policy.otpLength}-digit verification code sent to your email.`
    );
  }

  const record = await EmailOtp.findOne({ email, purpose: 'work_request' }).sort({ createdAt: -1 });
  if (!record || record.expiresAt.getTime() < Date.now()) {
    throw new ApiError(400, 'Verification code has expired or was not requested.');
  }

  if (record.verified) {
    throw new ApiError(400, 'This verification code has already been used. Request a new code.');
  }

  if (record.attempts >= policy.maxAttempts) {
    throw new ApiError(429, 'Too many incorrect attempts. Please request a new verification code.');
  }

  const expectedHash = hashSecret(`work_request_email:${email}:${otp}`);
  if (!hashesEqual(expectedHash, record.otpHash)) {
    record.attempts += 1;
    await record.save();
    const remaining = Math.max(0, policy.maxAttempts - record.attempts);
    throw new ApiError(
      400,
      remaining > 0
        ? `Invalid verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
        : 'Too many incorrect attempts. Please request a new verification code.'
    );
  }

  const verificationToken = crypto.randomBytes(24).toString('hex');
  record.verified = true;
  record.verificationTokenHash = hashSecret(`work_request_email:${email}:${verificationToken}`);
  record.expiresAt = new Date(Date.now() + policy.verifiedTokenTtlMs);
  await record.save();

  return {
    verified: true,
    email,
    emailVerificationToken: verificationToken,
  };
}

export async function consumeEmailVerificationToken({ email: rawEmail, token }) {
  const email = normalizeEmailAddress(rawEmail);
  if (!email || !token) {
    throw new ApiError(400, 'Email OTP verification is required before submitting your request.');
  }

  const tokenHash = hashSecret(`work_request_email:${email}:${token}`);
  const record = await EmailOtp.findOneAndDelete({
    email,
    purpose: 'work_request',
    verified: true,
    verificationTokenHash: tokenHash,
    expiresAt: { $gt: new Date() },
  });

  if (!record) {
    throw new ApiError(
      400,
      'Your email verification has expired, already been used, or does not match this email address. Please verify again.'
    );
  }

  return {
    emailVerified: true,
    emailVerifiedAt: new Date(),
  };
}
