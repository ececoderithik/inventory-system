import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsModule } from './products/products.module';
import { LoggerModule } from 'nestjs-pino';
import { OrdersModule } from './orders/orders.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { HealthModule } from './health/health.module';
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import Joi from 'joi';

@Module({
  imports: [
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
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const isProd = config.get<string>('NODE_ENV') === 'production';
        return {
          pinoHttp: isProd
            ? { level: 'info' }
            : {
                level: 'debug',
                transport: {
                  target: 'pino-pretty',
                  options: {
                    colorize: true,
                    translateTime: 'SYS:standard',
                    ignore: 'pid,hostname',
                  },
                },
              },
        };
      },
    }),
    ThrottlerModule.forRoot([{ ttl: 60 * 15, limit: 100 }]),
    RedisModule,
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
    AuthModule,
    UserModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
