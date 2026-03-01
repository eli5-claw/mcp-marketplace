import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-ioredis-yet';

import { ServersModule } from './servers/servers.module';
import { ReviewsModule } from './reviews/reviews.module';
import { DiscoveryModule } from './discovery/discovery.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => ({
        store: await redisStore({
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
          db: 0,
        }),
      }),
    }),
    ServersModule,
    ReviewsModule,
    DiscoveryModule,
    HealthModule,
  ],
})
export class AppModule {}
