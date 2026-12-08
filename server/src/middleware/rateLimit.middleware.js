import ApiError from '../utils/ApiError.js';

/**
 * In-memory sliding-window rate limiter keyed by IP or a custom keyGenerator (e.g. phone).
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxRequests = 15,
  message = 'Too many requests. Please try again later.',
  keyGenerator = null,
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

    const customKey = typeof keyGenerator === 'function' ? keyGenerator(req, ip) : null;
    if (typeof keyGenerator === 'function' && !customKey) {
      return next();
    }

    const bucketKey = customKey ? `k:${customKey}` : `ip:${ip}`;
    const now = Date.now();
    const cutoff = now - windowMs;
    const recent = (hits.get(bucketKey) || []).filter((ts) => ts > cutoff);

    if (recent.length >= maxRequests) {
      return next(new ApiError(429, message));
    }

    recent.push(now);
    hits.set(bucketKey, recent);
    return next();
  };
}
