import { AddPasswordInputDTO, FindByUserIdOutputDTO } from "./dto";

export interface IPasswordHistoryRepository{
  findByUserId(
    userId: number 
  ): Promise<FindByUserIdOutputDTO>;
  addPassword(
    input: AddPasswordInputDTO
  ): Promise<void>
}

export const PASSWORD_HISTORY_REPOSITORY = Symbol("PASSWORD_HISTORY_REPOSITORY");
