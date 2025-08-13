import { Request, Response, NextFunction } from 'express';
import { getRedisClient } from '../utils/redis';
import { AppError } from './errorHandler';
import { logger } from '../utils/logger';

export const rateLimit = (
  windowMs: number = Number(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
  maxRequests: number = Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const redis = await getRedisClient();
      const key = `ratelimit:${req.ip}`;

      const requests = await redis.incr(key);

      if (requests === 1) {
        await redis.expire(key, Math.floor(windowMs / 1000));
      }

      if (requests > maxRequests) {
        throw new AppError(429, 'Too many requests');
      }

      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - requests));

      next();
    } catch (error) {
      if (error instanceof AppError) {
        next(error);
      } else {
        logger.error('Rate limiting error:', error);
        next(new AppError(500, 'Internal server error'));
      }
    }
  };
};

export const aiRateLimit = rateLimit(
  Number(process.env.AI_RATE_LIMIT_WINDOW_MS) || 3600000, // 1 hour
  Number(process.env.AI_RATE_LIMIT_MAX_REQUESTS) || 50
);
