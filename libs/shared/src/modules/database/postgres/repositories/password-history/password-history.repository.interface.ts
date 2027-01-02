import type { EntityManager } from 'typeorm';
import type { FindByUserIdOutputDTO } from './dto';

export interface IPasswordHistoryRepository {
  findByUserId(
    userId: number,
    manager?: EntityManager,
  ): Promise<FindByUserIdOutputDTO>;
}

export const PASSWORD_HISTORY_REPOSITORY = Symbol(
  'PASSWORD_HISTORY_REPOSITORY',
);
