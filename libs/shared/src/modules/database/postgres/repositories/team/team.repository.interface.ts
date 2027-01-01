import { TeamEntity, UserTeamEntity } from '../../entities';
import { CreateTeamInputDTO, FindManyActiveByUserInputDTO } from './dto';

export interface ITeamRepository {
  create(input: CreateTeamInputDTO): Promise<TeamEntity>;
  findActiveById(id: number): Promise<TeamEntity | null>;
  findActiveBySlug(slug: string): Promise<TeamEntity | null>;
  findActiveMember(
    teamId: number,
    userId: number,
  ): Promise<UserTeamEntity | null>;
  findManyActiveByUser(
    input: FindManyActiveByUserInputDTO,
  ): Promise<[TeamEntity[], number]>;
}
export const TEAM_REPOSITORY = Symbol('TEAM_REPOSITORY');
