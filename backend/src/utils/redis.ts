import Redis from 'redis';
import { logger } from './logger';

let redisClient: Redis.RedisClientType;

export async function setupRedis(): Promise<void> {
  try {
    redisClient = Redis.createClient({
      url: process.env.REDIS_URL,
      password: process.env.REDIS_PASSWORD,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            return new Error('Redis max retries reached');
          }
          return Math.min(retries * 50, 2000);
        }
      }
    });

    redisClient.on('error', (err) => {
      logger.error('Redis Client Error:', err);
    });

    redisClient.on('connect', () => {
      logger.info('Redis Client Connected');
    });

    redisClient.on('reconnecting', () => {
      logger.info('Redis Client Reconnecting');
    });

    await redisClient.connect();
  } catch (error) {
    logger.error('Error initializing Redis:', error);
    if (process.env.NODE_ENV === 'production') {
      throw error;
    } else {
      logger.warn('Continuing without Redis in development mode');
    }
  }
}

export async function getRedisClient(): Promise<Redis.RedisClientType> {
  if (!redisClient?.isOpen) {
    await setupRedis();
  }
  return redisClient;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const client = await getRedisClient();
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    logger.error('Error getting data from cache:', error);
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: any,
  expirationInSeconds: number = 3600 // Default 1 hour
): Promise<void> {
  try {
    const client = await getRedisClient();
    const serializedValue = JSON.stringify(value);
    await client.set(key, serializedValue, {
      EX: expirationInSeconds
    });
  } catch (error) {
    logger.error('Error setting data in cache:', error);
  }
}

export async function cacheDelete(key: string): Promise<void> {
  try {
    const client = await getRedisClient();
    await client.del(key);
  } catch (error) {
    logger.error('Error deleting data from cache:', error);
  }
}

export async function clearCache(): Promise<void> {
  try {
    const client = await getRedisClient();
    await client.flushDb();
  } catch (error) {
    logger.error('Error clearing cache:', error);
  }
}
    const client = await getRedisClient();
    await client.set(key, JSON.stringify(value), {
      EX: expirationInSeconds,
    });
  } catch (error) {
    logger.error('Error setting data in cache:', error);
  }
}

export async function cacheDelete(key: string): Promise<void> {
  try {
    const client = await getRedisClient();
    await client.del(key);
  } catch (error) {
    logger.error('Error deleting data from cache:', error);
  }
}
