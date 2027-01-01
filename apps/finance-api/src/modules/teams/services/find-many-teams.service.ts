import { Inject, Injectable } from '@nestjs/common';
import {
  DEFAULT_TAKE,
  type ITeamRepository,
  TEAM_REPOSITORY,
} from 'libs/shared/src';
import { FindManyTeamsInputDTO, FindManyTeamsOutputDTO } from '../dto';

@Injectable()
export class FindManyTeamsService {
  constructor(
    @Inject(TEAM_REPOSITORY)
    private readonly teamRepository: ITeamRepository,
  ) {}

  public async execute({
    userId,
    name,
    skip = 0,
    take = DEFAULT_TAKE,
  }: FindManyTeamsInputDTO): Promise<FindManyTeamsOutputDTO> {
    const [teams, count] = await this.teamRepository.findManyActiveByUser({
      userId,
      name,
      skip,
      take,
    });

    return {
      teams: teams.map((team) => ({
        id: team.id,
        name: team.name,
        slug: team.slug,
        description: team.description,
        code: team.code,
        createdAt: team.createdAt,
        updatedAt: team.updatedAt,
      })),
      count,
    };
  }
}
