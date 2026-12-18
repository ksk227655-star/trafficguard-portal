// Security headers, NoSQL operator sanitization, and brute-force rate limiting

export const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  next();
};

export const noStoreAuth = (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  next();
};

const stripUnsafeKeys = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(stripUnsafeKeys);
  }
  const clean = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      continue;
    }
    clean[key] = stripUnsafeKeys(val);
  }
  return clean;
};

export const sanitizeRequest = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = stripUnsafeKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = stripUnsafeKeys(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripUnsafeKeys(req.params);
  }
  next();
};

// In-memory sliding window rate limiter
export const createRateLimiter = ({ windowMs = 60_000, max = 30, message = 'Too many requests. Please try again later.' } = {}) => {
  const hits = new Map();

  return (req, res, next) => {
    const key = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const now = Date.now();
    const record = hits.get(key) || { count: 0, resetAt: now + windowMs };

    if (now > record.resetAt) {
      record.count = 0;
      record.resetAt = now + windowMs;
    }

    record.count += 1;
    hits.set(key, record);

    if (record.count > max) {
      const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message
      });
    }

    return next();
  };
};

// Account-level failed login lockout tracker
const failedAttempts = new Map();
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

const getLockKey = (req, email) => {
  const ip = req.ip || req.headers['x-forwarded-for'] || 'local';
  return `${ip}:${String(email || '').toLowerCase().trim()}`;
};

export const checkLoginLockout = (req, email) => {
  const key = getLockKey(req, email);
  const entry = failedAttempts.get(key);
  if (!entry) return null;

  if (entry.lockedUntil && Date.now() < entry.lockedUntil) {
    const mins = Math.max(1, Math.ceil((entry.lockedUntil - Date.now()) / 60_000));
    return `Too many failed sign-in attempts. Account access temporarily locked for ${mins} minute(s).`;
  }

  if (entry.lockedUntil && Date.now() >= entry.lockedUntil) {
    failedAttempts.delete(key);
  }
  return null;
};

export const recordFailedLogin = (req, email) => {
  const key = getLockKey(req, email);
  const entry = failedAttempts.get(key) || { count: 0, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    entry.lockedUntil = Date.now() + LOCKOUT_MS;
  }
  failedAttempts.set(key, entry);
};

export const clearFailedLogins = (req, email) => {
  failedAttempts.delete(getLockKey(req, email));
};
