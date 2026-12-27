import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PostgresModule } from 'libs/shared/src';
import { TeamsModule } from './modules';
import { RouterModule } from '@nestjs/core';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PostgresModule,
    TeamsModule,

    RouterModule.register([
      {
        path: '/teams',
        module: TeamsModule,
      },
    ]),
  ],
})
export class AdministrativeApiModule {}
