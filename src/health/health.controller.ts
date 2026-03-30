import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Transport } from '@nestjs/microservices';
import {
  HealthCheck,
  HealthCheckService,
  MicroserviceHealthIndicator,
  MongooseHealthIndicator,
} from '@nestjs/terminus';

@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(
    private readonly healthCheckService: HealthCheckService,
    private readonly mongooseHealthIndicator: MongooseHealthIndicator,
    private readonly microserviceHealthIndicator: MicroserviceHealthIndicator,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @HealthCheck()
  async check() {
    const redisUrl = this.configService.getOrThrow<string>('REDIS_URL');

    // All checks must pass; otherwise Terminus responds with 503 (not "ok").
    return this.healthCheckService.check([
      () => this.mongooseHealthIndicator.pingCheck('mongodb'),
      () =>
        this.microserviceHealthIndicator.pingCheck('redis', {
          transport: Transport.REDIS,
          options: { url: redisUrl },
          timeout: 5000,
        }),
    ]);
  }
}
