import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { ITeamRepository } from './team.repository.interface';
import { TeamEntity, UserTeamEntity } from '../../entities';
import { CreateTeamInputDTO, FindManyActiveByUserInputDTO } from './dto';

@Injectable()
export class TeamRepository implements ITeamRepository {
  constructor(
    @InjectRepository(TeamEntity)
    private readonly repository: Repository<TeamEntity>,
    @InjectRepository(UserTeamEntity)
    private readonly userTeamRepository: Repository<UserTeamEntity>,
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

  public async findActiveById(id: number): Promise<TeamEntity | null> {
    return this.repository.findOne({
      where: {
        id,
        deactivatedAt: IsNull(),
      },
    });
  }

  public async findActiveBySlug(slug: string): Promise<TeamEntity | null> {
    return this.repository.findOne({
      where: {
        slug,
        deactivatedAt: IsNull(),
      },
    });
  }

  public async findActiveMember(
    teamId: number,
    userId: number,
  ): Promise<UserTeamEntity | null> {
    return this.userTeamRepository.findOne({
      where: {
        teamId,
        userId,
        deactivatedAt: IsNull(),
      },
    });
  }

  public async findManyActiveByUser({
    userId,
    name,
    skip,
    take,
  }: FindManyActiveByUserInputDTO): Promise<[TeamEntity[], number]> {
    const query = this.repository
      .createQueryBuilder('team')
      .innerJoin('team.members', 'membership')
      .where('team.deactivatedAt IS NULL')
      .andWhere('membership.deactivatedAt IS NULL')
      .andWhere('membership.userId = :userId', { userId })
      .orderBy('team.id', 'ASC')
      .skip(skip)
      .take(take);

    if (name)
      query.andWhere(
        '(team.name ILIKE :search OR team.description ILIKE :search)',
        { search: `%${name}%` },
      );

    return query.getManyAndCount();
  }
}
