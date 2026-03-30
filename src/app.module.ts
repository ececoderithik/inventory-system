import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsModule } from './products/products.module';
import { LoggerModule } from 'nestjs-pino';
import { OrdersModule } from './orders/orders.module';
import { KeyvAdapter } from 'cache-manager';
import { Keyv } from 'keyv';
import { ThrottlerModule } from '@nestjs/throttler';
import { HealthModule } from './health/health.module';
import Joi from 'joi';

@Module({
  imports: [
    LoggerModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        REDIS_URL: Joi.string()
          .pattern(/^redis(s)?:\/\/.+/)
          .required()
          .messages({
            'string.pattern.base': '"REDIS_URL" must be a valid redis URL (redis:// or rediss://)',
          }),
        MONGODB_URI: Joi.string()
          .pattern(/^mongodb(\+srv)?:\/\/.+/)
          .required()
          .messages({
            'string.pattern.base': '"MONGODB_URI" must be a valid MongoDB connection string starting with mongodb:// or mongodb+srv://',
          }),
      }),
      validationOptions: {
        abortEarly: true,
        allowUnknown: true,
      },
    }),
    ThrottlerModule.forRoot([{ ttl: 60 * 15, limit: 100 }]),
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const redisUrl = configService.get<string>('REDIS_URL');
        if (!redisUrl) {
          return {};
        }

        // cache-manager-redis-yet is a legacy adapter. cache-manager v7 expects Keyv instances,
        // so we wrap the legacy adapter using KeyvAdapter -> Keyv (see cache-manager docs).
        const redisLegacyStore = await redisStore({
          url: redisUrl,
          ttl: 60_000,
        });

        const adapter = new KeyvAdapter(redisLegacyStore);
        const keyv = new Keyv({ store: adapter });

        return {
          ttl: 60_000,
          stores: [keyv as any],
        };
      },
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI'),
        dbName: configService.get<string>('MONGODB_DB') ?? 'inventory_db',
      }),
    }),
    ProductsModule,
    OrdersModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
