import ApiError from '../utils/ApiError.js';

/**
 * Simple in-memory sliding-window rate limiter keyed by client IP.
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxRequests = 15,
  message = 'Too many requests from this IP. Please try again later.',
} = {}) {
  const hits = new Map();

  // Periodically prune expired entries to prevent unbounded memory growth
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const active = timestamps.filter((ts) => ts > cutoff);
      if (active.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, active);
      }
    }
  }, Math.min(windowMs, 5 * 60 * 1000));

  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return (req, _res, next) => {
    const ip =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.ip ||
      req.socket?.remoteAddress ||
      'unknown';

    const now = Date.now();
    const cutoff = now - windowMs;
    const recent = (hits.get(ip) || []).filter((ts) => ts > cutoff);

    if (recent.length >= maxRequests) {
      return next(new ApiError(429, message));
    }

    recent.push(now);
    hits.set(ip, recent);
    return next();
  };
}
