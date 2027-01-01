import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RouterModule } from '@nestjs/core';
import { PostgresModule } from 'libs/shared/src';
import { WishlistModule } from './modules';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PostgresModule,
    WishlistModule,

    RouterModule.register([
      {
        path: '/:teamSlug/wishlist',
        module: WishlistModule,
      },
    ]),
  ],
})
export class AppModule {}
