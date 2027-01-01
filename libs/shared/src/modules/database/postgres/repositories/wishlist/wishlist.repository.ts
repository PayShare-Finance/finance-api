import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WishListEntity } from '../../entities';
import { WishlistStatusEnum } from 'libs/shared/src/enums';
import { CreateWishlistInputDTO } from './dto';
import { IWishlistRepository } from './wishlist.repository.interface';

@Injectable()
export class WishlistRepository implements IWishlistRepository {
  constructor(
    @InjectRepository(WishListEntity)
    private readonly repository: Repository<WishListEntity>,
  ) {}

  public async create({
    teamId,
    name,
    description,
  }: CreateWishlistInputDTO): Promise<WishListEntity> {
    const wishlist = this.repository.create({
      teamId,
      name,
      description: description ?? null,
      approvalMessage: null,
      status: WishlistStatusEnum.IN_ANALYSIS,
    });

    return this.repository.save(wishlist);
  }
}
