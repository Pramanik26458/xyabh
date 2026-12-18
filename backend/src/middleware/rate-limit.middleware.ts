import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/response';

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  message?: string;
  keyGenerator?: (req: Request) => string;
}

interface ClientRecord {
  count: number;
  resetTime: number;
}

export const createRateLimiter = (options: RateLimitOptions) => {
  const {
    windowMs,
    maxRequests,
    message = 'Too many requests. Please try again later.',
    keyGenerator = (req: Request) => (req.user?.id ? `user:${req.user.id}` : `ip:${req.ip || req.socket.remoteAddress}`),
  } = options;

  const clients = new Map<string, ClientRecord>();

  // Periodic cleanup of expired clients every 5 minutes
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of clients.entries()) {
      if (now > record.resetTime) {
        clients.delete(key);
      }
    }
  }, 5 * 60 * 1000);
  cleanupInterval.unref();

  const middleware = (req: Request, res: Response, next: NextFunction) => {
    // In test environment, allow bypassing unless specifically testing rate limiter
    if (process.env.NODE_ENV === 'test' && !req.headers['x-test-rate-limit']) {
      return next();
    }

    const key = keyGenerator(req);
    const now = Date.now();
    let record = clients.get(key);

    if (!record || now > record.resetTime) {
      record = {
        count: 1,
        resetTime: now + windowMs,
      };
      clients.set(key, record);
    } else {
      record.count += 1;
    }

    const remaining = Math.max(0, maxRequests - record.count);
    const resetSeconds = Math.ceil((record.resetTime - now) / 1000);

    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', resetSeconds);

    if (record.count > maxRequests) {
      res.setHeader('Retry-After', resetSeconds);
      return next(new AppError(message, 429, 'TOO_MANY_REQUESTS', { retryAfterSeconds: resetSeconds }));
    }

    next();
  };

  // Helper method for unit/integration testing
  middleware.reset = () => {
    clients.clear();
  };

  return middleware;
};

// Standard rate limit for AI operations: 60 requests per minute per user/IP
export const aiGeneralRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 60,
  message: 'AI request limit exceeded. Please wait before submitting additional AI requests.',
});

// Heavy generation rate limit: 20 calls per minute
export const aiHeavyGenerationRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 20,
  message: 'Content generation concurrency limit reached. Please wait before starting another generation run.',
});
