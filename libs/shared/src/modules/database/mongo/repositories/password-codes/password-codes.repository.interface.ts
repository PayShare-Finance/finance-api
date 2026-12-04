import { CreatePasswordCodeInputDTO, CreatePasswordCodeOutputDTO, FindCodeByUserIdOutputDTO, UpdateCodeMailedOutputDTO } from "./dto";

export interface IPasswordCodesRepository{
  findCodeByUserId(
    userId: number 
  ): Promise<FindCodeByUserIdOutputDTO>;

  createPasswordCode(
    data: CreatePasswordCodeInputDTO
  ): Promise<CreatePasswordCodeOutputDTO>

  updatedCodeMailed(
    userId: number
  ): Promise<UpdateCodeMailedOutputDTO>
}

export const PASSWORD_CODES_REPOSITORY = Symbol("PASSWORD_CODES_REPOSITORY");
