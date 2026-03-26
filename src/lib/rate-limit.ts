// In-memory rate limiter for serverless environments
// For production at scale, replace with Redis-based limiter

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  }
}, 60_000);

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

const LIMITS: Record<string, RateLimitConfig> = {
  chat: { maxRequests: 30, windowMs: 60_000 },       // 30 msgs/min per IP
  auth: { maxRequests: 10, windowMs: 60_000 },       // 10 attempts/min per IP
  api: { maxRequests: 60, windowMs: 60_000 },        // 60 req/min per user
  knowledge: { maxRequests: 20, windowMs: 60_000 },  // 20 uploads/min
};

export function checkRateLimit(
  identifier: string,
  type: keyof typeof LIMITS = "api"
): { allowed: boolean; remaining: number; resetIn: number } {
  const config = LIMITS[type] || LIMITS.api;
  const key = `${type}:${identifier}`;
  const now = Date.now();

  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + config.windowMs });
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetIn: config.windowMs,
    };
  }

  entry.count++;

  if (entry.count > config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetIn: entry.resetAt - now,
    };
  }

  return {
    allowed: true,
    remaining: config.maxRequests - entry.count,
    resetIn: entry.resetAt - now,
  };
}

export function getRateLimitHeaders(result: {
  remaining: number;
  resetIn: number;
}) {
  return {
    "X-RateLimit-Remaining": result.remaining.toString(),
    "X-RateLimit-Reset": Math.ceil(result.resetIn / 1000).toString(),
  };
}
