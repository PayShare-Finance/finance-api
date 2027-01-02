import { WishlistStatusEnum } from 'libs/shared/src';

export type FindManyItemsOfWishListOutputDTO = {
  items: {
    id: number;
    teamId: number;
    name: string;
    description: string | null;
    status: WishlistStatusEnum;
    approvalMessage: string | null;
    createdAt: Date;
    updatedAt: Date;
  }[];
  count: number;
};
