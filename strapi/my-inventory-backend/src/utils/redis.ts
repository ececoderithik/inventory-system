import type { Core } from '@strapi/strapi';
import Redis from 'ioredis';

let client: Redis | null = null;

/**
 * Singleton ioredis client from REDIS_URL (optional — cache hooks no-op if unset).
 */
export function getRedisClient(strapi?: Core.Strapi): Redis | null {
  const url = process.env.REDIS_URL;
  if (!url) {
    strapi?.log?.warn('REDIS_URL not set — product cache invalidation skipped');
    return null;
  }
  if (!client) {
    client = new Redis(url, {
      maxRetriesPerRequest: 1,
      connectTimeout: 5000,
      lazyConnect: true,
    });
  }
  return client;
}

/**
 * Clears all keys matching `products:*` (cache-aside pattern for product lists).
 */
export async function invalidateProductCaches(strapi: Core.Strapi): Promise<void> {
  const redis = getRedisClient(strapi);
  if (!redis) {
    return;
  }

  try {
    if (redis.status !== 'ready') {
      await redis.connect();
    }
    let cursor = '0';
    do {
      const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', 'products:*', 'COUNT', 100);
      cursor = nextCursor;
      if (keys.length > 0) {
        await redis.unlink(...keys);
      }
    } while (cursor !== '0');
    strapi.log.debug('Redis product cache keys cleared', { keysPattern: 'products:*' });
  } catch (error) {
    strapi.log.error('Redis SCAN/UNLINK failed during cache invalidation', error);
  }
}
