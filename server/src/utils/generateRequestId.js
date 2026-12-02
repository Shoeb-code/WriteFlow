import crypto from 'crypto';

/**
 * Generates a unique human-readable WriteFlow reference number (e.g., WF-2026-001 or WF-2026-A7F9).
 */
export function generateRequestId(sequenceNumber = null) {
  const year = new Date().getFullYear();
  if (typeof sequenceNumber === 'number' && sequenceNumber > 0) {
    const padded = String(sequenceNumber).padStart(3, '0');
    return `WF-${year}-${padded}`;
  }
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  return `WF-${year}-${randomSuffix}`;
}
