import { WishlistStatusEnum } from 'libs/shared/src/enums';

export type FindManyByTeamInputDTO = {
  teamId: number;
  name?: string;
  status?: WishlistStatusEnum;
  skip: number;
  take: number;
};
