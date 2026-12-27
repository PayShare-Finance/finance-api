import { Inject, Injectable } from '@nestjs/common';
import {
  generateCode,
  slugifyName,
  TEAM_REPOSITORY,
  TeamRepository,
} from 'libs/shared/src';
import { CreateTeamInputDTO, CreateTeamOutputDTO } from '../dto';

@Injectable()
export class CreateTeamService {
  constructor(
    @Inject(TEAM_REPOSITORY)
    private readonly teamRepository: TeamRepository,
  ) {}

  public async execute({
    name,
    description,
    creatorId,
  }: CreateTeamInputDTO): Promise<CreateTeamOutputDTO> {
    const slug = slugifyName(name);

    const team = await this.teamRepository.create({
      name,
      slug,
      description,
      code: generateCode().toString(),
      creatorId,
    });

    return {
      id: team.id,
      name: team.name,
      slug: team.slug,
      description: team.description,
      code: team.code,
      createdAt: team.createdAt,
      updatedAt: team.updatedAt,
    };
  }
}
