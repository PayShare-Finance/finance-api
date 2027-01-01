import { WishListEntity } from '../../entities';
import { CreateWishlistInputDTO } from './dto';

export interface IWishlistRepository {
  create(input: CreateWishlistInputDTO): Promise<WishListEntity>;
}
export const WISHLIST_REPOSITORY = Symbol('WISHLIST_REPOSITORY');
