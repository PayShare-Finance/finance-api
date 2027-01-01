import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RouterModule } from '@nestjs/core';
import { PostgresModule } from 'libs/shared/src';
import { TeamsModule, WishlistModule } from './modules';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PostgresModule,
    TeamsModule,
    WishlistModule,

    RouterModule.register([
      {
        path: '/teams',
        module: TeamsModule,
      },
      {
        path: '/:teamSlug/wishlist',
        module: WishlistModule,
      },
    ]),
  ],
})
export class AppModule {}
