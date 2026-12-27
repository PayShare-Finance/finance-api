import { UserEntity } from '../../../entities';

export type UpdateUserInputDTO = {
  userId: number;
  name?: string;
  slug?: string;
  mail?: string;
  passwordHash?: string;
  pixKey?: string;
  resetNextLogin?: boolean;
  oldUser?: UserEntity;
};
