import { Express } from 'express';
import request from 'supertest';
import { auth } from '../src/utils/firebase';
import { getRedisClient } from '../src/utils/redis';

export const setupTestApp = (app: Express) => {
  const api = request(app);

  const mockAuthToken = async (uid: string) => {
    const mockToken = 'mock-token';
    jest.spyOn(auth, 'verifyIdToken').mockResolvedValue({
      uid,
      email: 'test@example.com',
    } as any);
    return mockToken;
  };

  const cleanupRedis = async () => {
    const redis = await getRedisClient();
    await redis.flushAll();
  };

  beforeAll(async () => {
    await cleanupRedis();
  });

  afterAll(async () => {
    await cleanupRedis();
    const redis = await getRedisClient();
    await redis.quit();
    jest.restoreAllMocks();
  });

  return {
    api,
    mockAuthToken,
  };
};

export const mockUser = {
  id: 'test-user-id',
  name: 'Test User',
  email: 'test@example.com',
  age: 30,
  gender: 'prefer_not_to_say',
  height: 170,
  weight: 70,
  goal: 'weight_loss',
  level: 'beginner',
  preferredLocale: 'en-US',
  timezone: 'America/New_York',
  isPremium: false,
  createdAt: new Date(),
  updatedAt: new Date(),
};

export const mockFastSession = {
  id: 'test-fast-id',
  userId: mockUser.id,
  protocolType: '16:8',
  startTime: new Date(),
  targetEndTime: new Date(Date.now() + 16 * 60 * 60 * 1000),
  status: 'active',
  createdAt: new Date(),
  updatedAt: new Date(),
};
