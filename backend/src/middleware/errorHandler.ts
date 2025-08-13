import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger';

export interface ErrorDetails {
  field?: string;
  message: string;
  code?: string;
}

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: ErrorDetails[],
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }

  public static badRequest(message: string, details?: ErrorDetails[]) {
    return new AppError(400, message, details);
  }

  public static unauthorized(message: string = 'Unauthorized') {
    return new AppError(401, message);
  }

  public static forbidden(message: string = 'Forbidden') {
    return new AppError(403, message);
  }

  public static notFound(message: string = 'Resource not found') {
    return new AppError(404, message);
  }

  public static tooManyRequests(message: string = 'Too many requests') {
    return new AppError(429, message);
  }

  public static internal(message: string = 'Internal server error') {
    return new AppError(500, message, undefined, false);
  }
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
) => {
  // Log all errors
  logger.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
  });

  // Handle AppError instances
  if (err instanceof AppError) {
    const response: any = {
      status: 'error',
      message: err.message,
    };

    if (err.details) {
      response.details = err.details;
    }

    return res.status(err.statusCode).json(response);
  }

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation error',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
        code: e.code,
      })),
    });
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid token',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      status: 'error',
      message: 'Token expired',
    });
  }

  // Handle Firebase Admin errors
  if (err.name === 'FirebaseAuthError') {
    return res.status(401).json({
      status: 'error',
      message: 'Authentication failed',
    });
  }

  // Handle all other errors as internal server errors
  logger.error('Unexpected error:', {
    error: err.message,
    stack: err.stack,
  });

  // In production, don't leak error details
  const isProduction = process.env.NODE_ENV === 'production';
  
  return res.status(500).json({
    status: 'error',
    message: isProduction ? 'Internal server error' : err.message,
    ...(isProduction ? {} : { stack: err.stack }),
  });
};
