import { Module } from '@nestjs/common';
import { AuthModule, PostgresModule } from 'libs/shared/src';
import {
  FindManyItemsOfWishListService,
  UpsertWishlistService,
} from './services';
import {
  FindManyItemsOfWishListController,
  UpsertWishlistController,
} from './controllers';

@Module({
  imports: [AuthModule, PostgresModule],
  providers: [UpsertWishlistService, FindManyItemsOfWishListService],
  controllers: [UpsertWishlistController, FindManyItemsOfWishListController],
})
export class WishlistModule {}
