import { TeamEntity } from '../../entities';
import { CreateTeamInputDTO } from './dto';

export interface ITeamRepository {
  create(input: CreateTeamInputDTO): Promise<TeamEntity>;
}
export const TEAM_REPOSITORY = Symbol('TEAM_REPOSITORY');
