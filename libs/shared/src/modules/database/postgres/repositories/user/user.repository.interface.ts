import { UserEntity } from "../../entities";
import { CreateUserInputDTO, CreateUserOutputDTO } from "./dto";

export interface IUserRepository{
  findByMail(mail: string): Promise<UserEntity | null>;
  findActiveByMail(mail: string): Promise<UserEntity | null>;
  createUser(user: CreateUserInputDTO): Promise<CreateUserOutputDTO>;
}
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
