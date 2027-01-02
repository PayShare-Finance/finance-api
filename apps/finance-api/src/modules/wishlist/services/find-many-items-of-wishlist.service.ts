import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  type ITeamRepository,
  TEAM_REPOSITORY,
  type IWishlistRepository,
  WISHLIST_REPOSITORY,
} from 'libs/shared/src';
import {
  FindManyItemsOfWishListInputDTO,
  FindManyItemsOfWishListOutputDTO,
} from '../dto';

@Injectable()
export class FindManyItemsOfWishListService {
  constructor(
    @Inject(TEAM_REPOSITORY)
    private readonly teamRepository: ITeamRepository,
    @Inject(WISHLIST_REPOSITORY)
    private readonly wishlistRepository: IWishlistRepository,
  ) {}

  public async execute({
    teamSlug,
    name,
    status,
    skip,
    take,
    userId,
  }: FindManyItemsOfWishListInputDTO): Promise<FindManyItemsOfWishListOutputDTO> {
    const team = await this.teamRepository.findActiveBySlug(teamSlug);

    if (!team) throw new NotFoundException('Equipe não encontrada.');

    const member = await this.teamRepository.findActiveMember(team.id, userId);

    if (!member) throw new ForbiddenException('Equipe não encontrada.');

    const [items, count] = await this.wishlistRepository.findManyByTeam({
      teamId: team.id,
      name,
      status,
      skip,
      take,
    });

    return {
      items: items.map((item) => ({
        id: item.id,
        teamId: item.teamId,
        name: item.name,
        description: item.description,
        status: item.status,
        approvalMessage: item.approvalMessage,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })),
      count,
    };
  }
}
