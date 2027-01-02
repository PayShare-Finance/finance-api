import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WishListEntity } from '../../entities';
import { WishlistStatusEnum } from 'libs/shared/src/enums';
import { CreateWishlistInputDTO, FindManyByTeamInputDTO } from './dto';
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

  public async findManyByTeam({
    teamId,
    name,
    status,
    skip,
    take,
  }: FindManyByTeamInputDTO): Promise<[WishListEntity[], number]> {
    const query = this.repository
      .createQueryBuilder('wishlist')
      .where('wishlist.teamId = :teamId', { teamId })
      .orderBy('wishlist.id', 'ASC')
      .skip(skip)
      .take(take);

    if (name)
      query.andWhere(
        '(wishlist.name ILIKE :search OR wishlist.description ILIKE :search)',
        { search: `%${name}%` },
      );

    if (status)
      query.andWhere('wishlist.status = :status', {
        status,
      });

    return query.getManyAndCount();
  }
}
