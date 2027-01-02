import { WishlistStatusEnum } from 'libs/shared/src';

export type FindManyItemsOfWishListInputDTO = {
  teamSlug: string;
  userId: number;
  name?: string;
  status?: WishlistStatusEnum;
  skip: number;
  take: number;
};
