import { FindOneByUserIdOutputDTO } from "./dto";

export interface IResetPasswordRepository{
  findOneByUserId(
    userId: number 
  ): Promise<FindOneByUserIdOutputDTO | null>;
}

export const RESET_PASSWORD_REPOSITORY = Symbol("RESET_PASSWORD_REPOSITORY");
