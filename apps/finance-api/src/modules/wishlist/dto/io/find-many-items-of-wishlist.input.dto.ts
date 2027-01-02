export type FindManyItemsOfWishListInputDTO = {
  teamSlug: string;
  userId: number;
  name?: string;
  skip: number;
  take: number;
};
