import { Module } from '@nestjs/common';
import { ProfileModule, ResetPasswordModule, TokenModule } from './modules';
import { RouterModule } from '@nestjs/core';
import { PostgresModule } from 'libs/shared/src';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    BullModule.forRootAsync({
      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        connection: {
          url: configService.get<string>('REDIS_URL'),
          db: Number(configService.get<number>('REDIS_QUEUE_DATABASE')),
        },
      }),
    }),
    PostgresModule,
    TokenModule,
    ProfileModule,
    ResetPasswordModule,

    RouterModule.register([
      {
        path: '/profile',
        module: ProfileModule,
      },
      {
        path: '/reset-password',
        module: ResetPasswordModule,
      },
    ]),
  ],
})
export class AuthApiModule {}
