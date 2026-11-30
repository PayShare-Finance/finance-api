import { Module } from '@nestjs/common';
import { TokenModule } from './modules/token';
import { RouterModule } from '@nestjs/core';
import { PostgresModule } from 'libs/shared/src';

@Module({
  imports: [
    PostgresModule,
    TokenModule,

    RouterModule.register([
    ])
  ],
})
export class AuthApiModule {}
