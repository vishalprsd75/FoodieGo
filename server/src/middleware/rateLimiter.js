// In-memory sliding window IP rate limiter middleware
const rateLimits = new Map();

// Periodic cleanup of expired records every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of rateLimits.entries()) {
    if (now > data.resetTime) {
      rateLimits.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Creates an IP-based rate limiter middleware
 * @param {Object} options
 * @param {number} [options.windowMs=900000] - 15 minutes window
 * @param {number} [options.max=30] - Max requests per window
 * @param {string} [options.message] - Custom error message
 */
const authRateLimiter = (options = {}) => {
  const windowMs = options.windowMs || 15 * 60 * 1000;
  const max = options.max || 30;
  const message = options.message || 'Too many authentication attempts from this IP, please try again after 15 minutes.';

  return (req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
    const key = `rate_auth_${ip}`;
    const now = Date.now();

    let record = rateLimits.get(key);

    if (!record || now > record.resetTime) {
      record = {
        count: 1,
        resetTime: now + windowMs,
      };
      rateLimits.set(key, record);
    } else {
      record.count += 1;
    }

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - record.count));
    res.setHeader('X-RateLimit-Reset', Math.ceil(record.resetTime / 1000));

    if (record.count > max) {
      const retryAfterSec = Math.ceil((record.resetTime - now) / 1000);
      res.setHeader('Retry-After', retryAfterSec);
      return res.status(429).json({
        success: false,
        message,
      });
    }

    next();
  };
};

module.exports = { authRateLimiter };
