import crypto from 'crypto';

/**
 * Generates a unique human-readable request identifier (e.g., REQ-20261202-A7F9).
 */
export function generateRequestId() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `REQ-${year}${month}${day}-${randomSuffix}`;
}
