import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  HealthCheck,
  HealthCheckService,
  MongooseHealthIndicator,
  type HealthIndicatorResult,
} from '@nestjs/terminus';
import Redis from 'ioredis';

@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(
    private readonly healthCheckService: HealthCheckService,
    private readonly mongooseHealthIndicator: MongooseHealthIndicator,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @HealthCheck()
  async check() {
    return this.healthCheckService.check([
      () => this.mongooseHealthIndicator.pingCheck('mongodb'),
      async (): Promise<HealthIndicatorResult<'redis'>> => {
        const redisUrl = this.configService.getOrThrow<string>('REDIS_URL');
        const client = new Redis(redisUrl, {
          maxRetriesPerRequest: 1,
          connectTimeout: 5000,
        });

        try {
          await client.ping();
          await client.quit();
          return { redis: { status: 'up' } };
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'Redis health check failed';
          try {
            await client.quit();
          } catch {
            // ignore quit errors
          }
          return { redis: { status: 'down', message } };
        }
      },
    ]);
  }
}
