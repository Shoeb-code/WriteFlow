import ApiError from '../utils/ApiError.js';

const DEFAULT_BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

function maskEmailForLog(email = '') {
  const [local = '', domain = ''] = String(email).split('@');
  if (!domain) return '***';
  const visibleLocal = local.length <= 2 ? `${local.charAt(0)}*` : `${local.slice(0, 2)}***`;
  return `${visibleLocal}@${domain}`;
}

export function buildVerificationEmailHtml({ otp, expiryMinutes = 5 }) {
  const safeOtp = String(otp).replace(/[^\d]/g, '');

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Verify Your Email – WriteFlow</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:32px;">
            <tr>
              <td style="padding-bottom:20px;border-bottom:1px solid #f1f5f9;">
                <span style="font-size:16px;font-weight:700;letter-spacing:-0.01em;color:#0f172a;">WriteFlow</span>
              </td>
            </tr>
            <tr>
              <td style="padding-top:24px;">
                <h1 style="margin:0 0 14px;font-size:20px;font-weight:600;color:#0f172a;">
                  Verify your email address
                </h1>
                <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#334155;">
                  Hello,
                </p>
                <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">
                  Thank you for submitting your work request to WriteFlow.
                </p>
                <p style="margin:0 0 10px;font-size:14px;line-height:1.6;color:#334155;">
                  Your email verification code is:
                </p>
                <div style="margin:0 0 18px;padding:14px 20px;background-color:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;text-align:center;">
                  <span style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:28px;font-weight:700;letter-spacing:0.25em;color:#0f172a;">
                    ${safeOtp}
                  </span>
                </div>
                <p style="margin:0 0 10px;font-size:13px;line-height:1.6;color:#475569;">
                  This code is valid for ${expiryMinutes} minutes.
                </p>
                <p style="margin:0 0 22px;font-size:13px;line-height:1.6;color:#64748b;">
                  If you did not request this verification, you can safely ignore this email.
                </p>
                <p style="margin:0;font-size:14px;line-height:1.6;color:#334155;">
                  Regards,<br />
                  <strong style="color:#0f172a;">WriteFlow Team</strong>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Sends an email OTP via Brevo Transactional Email API (v3/smtp/email).
 * Never logs OTPs or API credentials.
 */
export async function sendVerificationEmailViaBrevo({ email, otp, expiryMinutes = 5 }) {
  const provider = (process.env.EMAIL_PROVIDER || 'brevo').trim().toLowerCase();
  if (provider !== 'brevo') {
    throw new ApiError(500, `Unsupported email provider "${provider}".`);
  }

  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'WriteFlow';

  if (!apiKey || !senderEmail) {
    throw new ApiError(
      503,
      'Email OTP service is not configured. Missing BREVO_API_KEY or BREVO_SENDER_EMAIL.'
    );
  }

  const endpoint = process.env.BREVO_API_URL?.trim() || DEFAULT_BREVO_ENDPOINT;
  const payload = {
    sender: {
      name: senderName,
      email: senderEmail,
    },
    to: [{ email }],
    subject: 'Verify Your Email – WriteFlow',
    htmlContent: buildVerificationEmailHtml({ otp, expiryMinutes }),
    textContent: `Verify your email address\n\nHello,\n\nThank you for submitting your work request to WriteFlow.\n\nYour email verification code is: ${otp}\n\nThis code is valid for ${expiryMinutes} minutes.\n\nIf you did not request this verification, you can safely ignore this email.\n\nRegards,\nWriteFlow Team`,
  };

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new ApiError(504, 'Email delivery service timed out. Please try again.');
    }
    throw new ApiError(502, 'Unable to reach email verification service. Please try again.');
  }

  const responseData = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error('[Brevo Delivery Error]', {
      status: response.status,
      recipient: maskEmailForLog(email),
      code: responseData?.code || 'unknown',
    });
    throw new ApiError(
      502,
      'Unable to deliver verification email right now. Please verify your email address and try again.'
    );
  }

  console.info('[Brevo Delivery]', {
    status: response.status,
    recipient: maskEmailForLog(email),
    messageId: responseData?.messageId || null,
  });

  return {
    provider: 'brevo',
    messageId: responseData?.messageId || null,
  };
}
