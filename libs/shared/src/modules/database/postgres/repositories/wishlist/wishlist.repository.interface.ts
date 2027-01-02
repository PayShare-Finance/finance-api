import { WishListEntity } from '../../entities';
import { CreateWishlistInputDTO, FindManyByTeamInputDTO } from './dto';

export interface IWishlistRepository {
  create(input: CreateWishlistInputDTO): Promise<WishListEntity>;
  findManyByTeam(
    input: FindManyByTeamInputDTO,
  ): Promise<[WishListEntity[], number]>;
}
export const WISHLIST_REPOSITORY = Symbol('WISHLIST_REPOSITORY');
