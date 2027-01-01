import { TeamEntity, UserTeamEntity } from '../../entities';
import { CreateTeamInputDTO } from './dto';

export interface ITeamRepository {
  create(input: CreateTeamInputDTO): Promise<TeamEntity>;
  findActiveById(id: number): Promise<TeamEntity | null>;
  findActiveBySlug(slug: string): Promise<TeamEntity | null>;
  findActiveMember(
    teamId: number,
    userId: number,
  ): Promise<UserTeamEntity | null>;
}
export const TEAM_REPOSITORY = Symbol('TEAM_REPOSITORY');
