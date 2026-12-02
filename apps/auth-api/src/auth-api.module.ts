import { Module } from '@nestjs/common';
import { ProfileModule, TokenModule } from './modules';
import { RouterModule } from '@nestjs/core';
import { PostgresModule } from 'libs/shared/src';

@Module({
  imports: [
    PostgresModule,
    TokenModule,
    ProfileModule,

    RouterModule.register([
      {
        path: "/profile",
        module: ProfileModule,
      }
    ])
  ],
})
export class AuthApiModule {}
