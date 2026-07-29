/**
 * Redis (ioredis) client singleton.
 * Used for bot session state, caching, and pub/sub.
 */
import { Redis } from 'ioredis';
import { logger } from './logger.js';

let redisClient: Redis | null = null;

/**
 * Get the Redis client singleton.
 * Creates a new connection on first call using REDIS_URL from env.
 */
export function getRedisClient(): Redis {
  if (redisClient) {
    return redisClient;
  }

  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

  redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
    retryStrategy(times: number) {
      const delay = Math.min(times * 200, 5000);
      logger.warn(`Redis retry attempt ${times}, next in ${delay}ms`);
      return delay;
    },
    lazyConnect: true,
  });

  redisClient.on('connect', () => {
    logger.info('Redis connected');
  });

  redisClient.on('error', (err: Error) => {
    logger.error('Redis error:', { error: err.message });
  });

  return redisClient;
}

/**
 * Disconnect the Redis client. Used in graceful shutdown and tests.
 */
export async function disconnectRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}
