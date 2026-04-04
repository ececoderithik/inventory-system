import { getRedisClient } from '../../../utils/redis';
import { getStrapiGlobal } from '../../../utils/strapi-global';

export default {
  async check(ctx: { status: number; body: unknown }) {
    const strapi = getStrapiGlobal();

    const health: {
      status: string;
      database: 'up' | 'down';
      redis: 'up' | 'down' | 'skipped';
      timestamp: string;
    } = {
      status: 'ok',
      database: 'down',
      redis: 'skipped',
      timestamp: new Date().toISOString(),
    };

    try {
      await strapi.db.connection.raw('SELECT 1');
      health.database = 'up';
    } catch (error) {
      strapi.log.error('SQLite health check failed', error);
      health.database = 'down';
      health.status = 'degraded';
    }

    const redis = getRedisClient(strapi);
    if (redis) {
      try {
        if (redis.status !== 'ready') {
          await redis.connect();
        }
        await redis.ping();
        health.redis = 'up';
      } catch (error) {
        strapi.log.error('Redis health check failed', error);
        health.redis = 'down';
        health.status = 'degraded';
      }
    }

    ctx.status = health.status === 'ok' ? 200 : 503;
    ctx.body = health;
  },
};
