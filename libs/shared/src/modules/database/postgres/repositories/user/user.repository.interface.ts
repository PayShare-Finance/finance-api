import { UserEntity } from "../../entities";

export interface IUserRepository{
  findByMail(mail: string): Promise<UserEntity | null>;
  findActiveByMail(mail: string): Promise<UserEntity | null>;
}
