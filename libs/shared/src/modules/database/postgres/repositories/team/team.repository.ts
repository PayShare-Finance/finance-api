import { Injectable } from '@nestjs/common';
import { ITeamRepository } from './team.repository.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { TeamEntity, UserTeamEntity } from '../../entities';
import { Repository } from 'typeorm';
import { CreateTeamInputDTO } from './dto';

@Injectable()
export class TeamRepository implements ITeamRepository {
  constructor(
    @InjectRepository(TeamEntity)
    private readonly repository: Repository<TeamEntity>,
  ) {}

  public async create({
    name,
    slug,
    description,
    code,
    creatorId,
  }: CreateTeamInputDTO): Promise<TeamEntity> {
    return this.repository.manager.transaction(async (manager) => {
      const team = manager.create(TeamEntity, {
        name,
        slug,
        description: description ?? null,
        code,
      });

      const savedTeam = await manager.save(TeamEntity, team);

      const member = manager.create(UserTeamEntity, {
        userId: creatorId,
        teamId: savedTeam.id,
        isAdmin: true,
      });

      await manager.save(UserTeamEntity, member);

      return savedTeam;
    });
  }
}
