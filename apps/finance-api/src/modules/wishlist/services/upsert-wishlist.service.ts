import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  TEAM_REPOSITORY,
  type ITeamRepository,
  WISHLIST_REPOSITORY,
  type IWishlistRepository,
} from 'libs/shared/src';
import { UpsertWishlistInputDTO, UpsertWishlistOutputDTO } from '../dto';

@Injectable()
export class UpsertWishlistService {
  constructor(
    @Inject(TEAM_REPOSITORY)
    private readonly teamRepository: ITeamRepository,
    @Inject(WISHLIST_REPOSITORY)
    private readonly wishlistRepository: IWishlistRepository,
  ) {}

  public async execute({
    teamSlug,
    name,
    description,
    userId,
  }: UpsertWishlistInputDTO): Promise<UpsertWishlistOutputDTO> {
    const team = await this.teamRepository.findActiveBySlug(teamSlug);

    if (!team) throw new NotFoundException('Equipe não encontrada.');

    const member = await this.teamRepository.findActiveMember(team.id, userId);

    if (!member)
      throw new ForbiddenException('Equipe não encontrada.');

    return await this.wishlistRepository.create({
      teamId: team.id,
      name,
      description,
    });
  }
}
