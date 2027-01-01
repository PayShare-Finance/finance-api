import { Module } from '@nestjs/common';
import { AuthModule, PostgresModule } from 'libs/shared/src';
import { UpsertWishlistService } from './services';
import { UpsertWishlistController } from './controllers';

@Module({
  imports: [AuthModule, PostgresModule],
  providers: [UpsertWishlistService],
  controllers: [UpsertWishlistController],
})
export class WishlistModule {}
