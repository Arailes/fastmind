import { Router, RequestHandler } from 'express';
import { authenticate } from '../middleware/auth';
import { rateLimit, RateLimitOptions } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { ZodSchema } from 'zod';
import { logger } from '../utils/logger';

export interface RouteConfig {
  auth?: boolean;
  rateLimit?: boolean | RateLimitOptions;
  validate?: {
    body?: ZodSchema;
    query?: ZodSchema;
    params?: ZodSchema;
  };
}

export abstract class BaseRouter {
  protected router: Router;

  constructor() {
    this.router = Router();
    this.initializeRoutes();
  }

  protected abstract initializeRoutes(): void;

  public getRouter(): Router {
    return this.router;
  }

  protected route(config: RouteConfig = {}): RequestHandler[] {
    const middlewares: RequestHandler[] = [];

    // Add authentication middleware if required
    if (config.auth) {
      middlewares.push(authenticate);
    }

    // Add rate limiting middleware if required
    if (config.rateLimit) {
      const options = typeof config.rateLimit === 'object' ? config.rateLimit : undefined;
      middlewares.push(rateLimit(options));
    }

    // Add validation middleware if required
    if (config.validate) {
      if (config.validate.body) {
        middlewares.push(validate({ body: config.validate.body }));
      }
      if (config.validate.query) {
        middlewares.push(validate({ query: config.validate.query }));
      }
      if (config.validate.params) {
        middlewares.push(validate({ params: config.validate.params }));
      }
    }

    return middlewares;
  }

  protected handleErrors(handler: RequestHandler): RequestHandler {
    return async (req, res, next) => {
      try {
        await handler(req, res, next);
      } catch (error) {
        logger.error('Route handler error:', {
          path: req.path,
          error: error.message,
          stack: error.stack,
        });
        next(error);
      }
    };
  }

  protected setCacheHeader(duration: number): RequestHandler {
    return (_, res, next) => {
      res.set('Cache-Control', `public, max-age=${duration}`);
      next();
    };
  }
}
