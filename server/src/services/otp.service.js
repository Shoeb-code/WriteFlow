import crypto from 'crypto';
import PhoneOtp from '../models/PhoneOtp.model.js';
import ApiError from '../utils/ApiError.js';
import { normalizeIndianPhone } from '../utils/constants.js';

const OTP_TTL_MS = 10 * 60 * 1000;
const VERIFIED_TOKEN_TTL_MS = 20 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_VERIFY_ATTEMPTS = 5;

function hashSecret(value) {
  const secret = process.env.JWT_SECRET || 'writeflow-otp-fallback';
  return crypto.createHmac('sha256', secret).update(String(value)).digest('hex');
}

function maskPhone(normalizedPhone) {
  return normalizedPhone.replace(/(\+91)\d{6}(\d{4})/, '$1 ******$2');
}

async function deliverOtpViaSms({ phone, otp }) {
  // Hook for external SMS provider (Fast2SMS / Twilio) when configured in .env
  if (process.env.FAST2SMS_API_KEY) {
    const localDigits = phone.replace(/^\+91/, '');
    const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: process.env.FAST2SMS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: 'q',
        message: `Your WriteFlow verification OTP is ${otp}. Valid for 10 minutes.`,
        language: 'english',
        numbers: localDigits,
      }),
    });
    if (!response.ok) {
      throw new ApiError(502, 'Unable to deliver SMS OTP right now. Please try again.');
    }
    return { deliveryMode: 'sms', demoOtp: null };
  }

  console.log(`[WriteFlow Phone OTP] ${phone} -> ${otp}`);
  const exposeDemo = process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEMO_OTP === 'true';
  return {
    deliveryMode: 'demo',
    demoOtp: exposeDemo ? otp : null,
  };
}

export async function sendPhoneOtp(rawPhone) {
  const phone = normalizeIndianPhone(rawPhone);
  if (!phone) {
    throw new ApiError(400, 'Please enter a valid 10-digit Indian mobile number.');
  }

  const latest = await PhoneOtp.findOne({ phone }).sort({ createdAt: -1 });
  if (latest && latest.lastSentAt) {
    const elapsedMs = Date.now() - latest.lastSentAt.getTime();
    if (elapsedMs < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsedMs) / 1000);
      throw new ApiError(429, `Please wait ${waitSeconds}s before requesting another OTP.`);
    }
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const otpHash = hashSecret(`${phone}:${otp}`);

  await PhoneOtp.deleteMany({ phone });

  await PhoneOtp.create({
    phone,
    otpHash,
    attempts: 0,
    verified: false,
    verificationTokenHash: null,
    lastSentAt: new Date(),
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
  });

  const delivery = await deliverOtpViaSms({ phone, otp });

  return {
    phone,
    maskedPhone: maskPhone(phone),
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    resendCooldownSeconds: Math.floor(RESEND_COOLDOWN_MS / 1000),
    ...delivery,
  };
}

export async function verifyPhoneOtp({ phone: rawPhone, otp: rawOtp }) {
  const phone = normalizeIndianPhone(rawPhone);
  if (!phone) {
    throw new ApiError(400, 'Please enter a valid 10-digit Indian mobile number.');
  }

  const otp = String(rawOtp || '').trim();
  if (!/^\d{6}$/.test(otp)) {
    throw new ApiError(400, 'Please enter the 6-digit OTP sent to your phone.');
  }

  const record = await PhoneOtp.findOne({ phone }).sort({ createdAt: -1 });
  if (!record || record.expiresAt.getTime() < Date.now()) {
    throw new ApiError(400, 'OTP has expired or was not requested. Please tap Send OTP.');
  }

  if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
    throw new ApiError(429, 'Too many incorrect OTP attempts. Please request a new OTP.');
  }

  const expectedHash = hashSecret(`${phone}:${otp}`);
  if (expectedHash !== record.otpHash) {
    record.attempts += 1;
    await record.save();
    const remaining = Math.max(0, MAX_VERIFY_ATTEMPTS - record.attempts);
    throw new ApiError(
      400,
      remaining > 0
        ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
        : 'Too many incorrect OTP attempts. Please request a new OTP.'
    );
  }

  const verificationToken = crypto.randomBytes(24).toString('hex');
  record.verified = true;
  record.verificationTokenHash = hashSecret(verificationToken);
  record.expiresAt = new Date(Date.now() + VERIFIED_TOKEN_TTL_MS);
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
    throw new ApiError(400, 'Phone OTP verification is required before confirming your order.');
  }

  const tokenHash = hashSecret(token);
  const record = await PhoneOtp.findOne({
    phone,
    verified: true,
    verificationTokenHash: tokenHash,
    expiresAt: { $gt: new Date() },
  });

  if (!record) {
    throw new ApiError(
      400,
      'Your phone OTP verification has expired or does not match this number. Please verify again.'
    );
  }

  await PhoneOtp.deleteOne({ _id: record._id });
  return {
    phoneVerified: true,
    phoneVerifiedAt: new Date(),
  };
}
