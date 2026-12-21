import { UserEntity } from "../../entities";
import { CreateUserInputDTO, CreateUserOutputDTO, ResetNextLoginInputDTO, ResetNextLoginOutputDTO } from "./dto";

export interface IUserRepository{
  findByMail(mail: string): Promise<UserEntity | null>;
  findActiveByMail(mail: string): Promise<UserEntity | null>;
  createUser(user: CreateUserInputDTO): Promise<CreateUserOutputDTO>;
  updateRefreshTokenHash(
    userId: number,
    refreshTokenHash: string | null,
  ): Promise<void>;
  findByIdWithRefreshToken(
    userId: number,
  ): Promise<UserEntity | null>;
  findById(
    userId: number,
  ): Promise<UserEntity | null>;
  resetNextLogin(
    params: ResetNextLoginInputDTO
  ): Promise<ResetNextLoginOutputDTO>;
}
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
