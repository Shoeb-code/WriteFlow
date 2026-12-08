import ApiError from '../utils/ApiError.js';

function resolveSmsProvider() {
  const explicit = (process.env.SMS_PROVIDER || '').trim().toLowerCase();
  if (explicit) return explicit;
  if (process.env.FAST2SMS_API_KEY) return 'fast2sms';
  if (process.env.MSG91_AUTH_KEY) return 'msg91';
  if (process.env.TWOFACTOR_API_KEY) return 'twofactor';
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) return 'twilio';
  return 'none';
}

function getApiKey(provider) {
  if (process.env.SMS_API_KEY) return process.env.SMS_API_KEY.trim();
  if (provider === 'fast2sms') return process.env.FAST2SMS_API_KEY?.trim() || '';
  if (provider === 'msg91') return process.env.MSG91_AUTH_KEY?.trim() || '';
  if (provider === 'twofactor') return process.env.TWOFACTOR_API_KEY?.trim() || '';
  return '';
}

/**
 * Backend-only SMS delivery abstraction keeping all provider secrets on the server.
 * Supports DLT-compliant Indian SMS providers (Fast2SMS, MSG91, 2Factor, Twilio)
 * with a development-only demo fallback when no external key is configured.
 */
export async function deliverOtpSms({ phone, otp, expiryMinutes = 5 }) {
  const isProduction = process.env.NODE_ENV === 'production';
  const provider = resolveSmsProvider();
  const apiKey = getApiKey(provider);

  if (provider === 'none' || (provider !== 'twilio' && !apiKey)) {
    if (isProduction) {
      throw new ApiError(
        503,
        'SMS OTP verification service is not configured. Please contact the administrator.'
      );
    }
    console.log(`[WriteFlow Dev OTP] ${phone} -> ${otp} (valid ${expiryMinutes}m)`);
    return {
      deliveryMode: 'demo',
      demoOtp: otp,
    };
  }

  const localTen = phone.replace(/^\+91/, '');
  const senderId = process.env.SMS_SENDER_ID?.trim() || 'WRTFLW';
  const templateId = process.env.SMS_TEMPLATE_ID?.trim() || '';
  const entityId = process.env.SMS_DLT_ENTITY_ID?.trim() || '';

  if (provider === 'fast2sms') {
    const payload = templateId
      ? {
          route: 'dlt',
          sender_id: senderId,
          message: templateId,
          variables_values: `${otp}|`,
          flash: 0,
          numbers: localTen,
          ...(entityId ? { entity_id: entityId } : {}),
        }
      : {
          route: 'otp',
          variables_values: otp,
          numbers: localTen,
        };

    const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new ApiError(502, 'Unable to send verification SMS right now. Please try again.');
    }

    return { deliveryMode: 'sms', demoOtp: null };
  }

  if (provider === 'msg91') {
    const url = new URL('https://control.msg91.com/api/v5/otp');
    url.searchParams.set('mobile', `91${localTen}`);
    url.searchParams.set('otp', otp);
    if (templateId) url.searchParams.set('template_id', templateId);

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        authkey: apiKey,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new ApiError(502, 'Unable to send verification SMS right now. Please try again.');
    }

    return { deliveryMode: 'sms', demoOtp: null };
  }

  if (provider === 'twofactor') {
    const templateSegment = templateId ? `/${encodeURIComponent(templateId)}` : '';
    const response = await fetch(
      `https://2factor.in/API/V1/${encodeURIComponent(apiKey)}/SMS/${encodeURIComponent(
        phone
      )}/${encodeURIComponent(otp)}${templateSegment}`,
      { method: 'GET' }
    );

    if (!response.ok) {
      throw new ApiError(502, 'Unable to send verification SMS right now. Please try again.');
    }

    return { deliveryMode: 'sms', demoOtp: null };
  }

  if (provider === 'twilio') {
    const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
    const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
    const fromNumber = process.env.TWILIO_PHONE_NUMBER?.trim();
    if (!sid || !authToken || !fromNumber) {
      throw new ApiError(503, 'Twilio SMS credentials are incomplete.');
    }

    const body = new URLSearchParams({
      To: phone,
      From: fromNumber,
      Body: `Your WriteFlow verification OTP is ${otp}. Valid for ${expiryMinutes} minutes.`,
    });

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${sid}:${authToken}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
      }
    );

    if (!response.ok) {
      throw new ApiError(502, 'Unable to send verification SMS right now. Please try again.');
    }

    return { deliveryMode: 'sms', demoOtp: null };
  }

  throw new ApiError(500, `Unsupported SMS provider "${provider}".`);
}
