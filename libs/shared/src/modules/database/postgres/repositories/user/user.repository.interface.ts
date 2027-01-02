import { UserEntity } from '../../entities';
import {
  CreateUserInputDTO,
  CreateUserOutputDTO,
  ResetNextLoginInputDTO,
  ResetNextLoginOutputDTO,
  UpdateUserInputDTO,
  UpdateUserWithPasswordValidationInputDTO,
} from './dto';

export interface IUserRepository {
  findByMail(mail: string): Promise<UserEntity | null>;
  findActiveByMail(mail: string): Promise<UserEntity | null>;
  createUser(user: CreateUserInputDTO): Promise<CreateUserOutputDTO>;
  updateRefreshTokenHash(
    userId: number,
    refreshTokenHash: string | null,
  ): Promise<void>;
  findByIdWithRefreshToken(userId: number): Promise<UserEntity | null>;
  findById(userId: number): Promise<UserEntity | null>;
  resetNextLogin(
    input: ResetNextLoginInputDTO,
  ): Promise<ResetNextLoginOutputDTO>;
  updateUser(input: UpdateUserInputDTO): Promise<UserEntity>;
  updateUserWithPasswordValidation(
    input: UpdateUserWithPasswordValidationInputDTO,
  ): Promise<UserEntity>;
}
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
