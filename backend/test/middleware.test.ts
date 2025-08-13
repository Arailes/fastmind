import { Request, Response } from 'express';
import { auth } from '../src/utils/firebase';
import { authenticate } from '../src/middleware/auth';
import { rateLimit } from '../src/middleware/rateLimit';
import { errorHandler, AppError } from '../src/middleware/errorHandler';
import { getRedisClient } from '../src/utils/redis';

describe('Middleware Tests', () => {
  describe('Authentication Middleware', () => {
    let mockReq: Partial<Request>;
    let mockRes: Partial<Response>;
    let mockNext: jest.Mock;

    beforeEach(() => {
      mockReq = {
        headers: {},
      };
      mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };
      mockNext = jest.fn();
    });

    it('should authenticate valid token', async () => {
      const mockToken = 'valid-token';
      const mockUid = 'test-user-id';
      
      mockReq.headers = {
        authorization: `Bearer ${mockToken}`,
      };

      jest.spyOn(auth, 'verifyIdToken').mockResolvedValueOnce({
        uid: mockUid,
        email: 'test@example.com',
      } as any);

      await authenticate(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockReq.user).toEqual({
        uid: mockUid,
        email: 'test@example.com',
      });
    });

    it('should reject request without token', async () => {
      await authenticate(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect(mockNext.mock.calls[0][0].statusCode).toBe(401);
    });
  });

  describe('Rate Limit Middleware', () => {
    let mockReq: Partial<Request>;
    let mockRes: Partial<Response>;
    let mockNext: jest.Mock;

    beforeEach(() => {
      mockReq = {
        ip: '127.0.0.1',
      };
      mockRes = {
        setHeader: jest.fn(),
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };
      mockNext = jest.fn();
    });

    afterEach(async () => {
      const redis = await getRedisClient();
      await redis.flushAll();
    });

    it('should allow requests within limit', async () => {
      const rateLimiter = rateLimit(100, 2); // 2 requests per 100ms

      await rateLimiter(mockReq as Request, mockRes as Response, mockNext);
      await rateLimiter(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(2);
      expect(mockRes.setHeader).toHaveBeenCalledWith(
        'X-RateLimit-Remaining',
        expect.any(Number)
      );
    });

    it('should block requests over limit', async () => {
      const rateLimiter = rateLimit(100, 1); // 1 request per 100ms

      await rateLimiter(mockReq as Request, mockRes as Response, mockNext);
      await rateLimiter(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect(mockNext.mock.calls[1][0].statusCode).toBe(429);
    });
  });

  describe('Error Handler Middleware', () => {
    let mockReq: Partial<Request>;
    let mockRes: Partial<Response>;
    let mockNext: jest.Mock;

    beforeEach(() => {
      mockReq = {};
      mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };
      mockNext = jest.fn();
    });

    it('should handle AppError', () => {
      const error = new AppError(400, 'Bad Request');

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Bad Request',
      });
    });

    it('should handle unknown errors', () => {
      const error = new Error('Unknown error');

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        status: 'error',
        message: 'Internal server error',
      });
    });
  });
});
