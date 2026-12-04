import { Injectable } from "@nestjs/common";
import { IPasswordCodesRepository } from "./password-codes.repository.interface";
import { InjectModel } from "@nestjs/mongoose";
import { PasswordCodes } from "../../schemas";
import { Model } from "mongoose";
import { CreatePasswordCodeInputDTO, CreatePasswordCodeOutputDTO, FindCodeByUserIdOutputDTO, UpdateCodeMailedOutputDTO } from "./dto";
import { PasswordCodesStatusEnum } from "libs/shared/src/enums";
import { CODE_VALIDITY } from "libs/shared/src/constants";

@Injectable()
export class PasswordCodesRepository
implements IPasswordCodesRepository{
  constructor(
    @InjectModel(PasswordCodes.name)
    private readonly passwordCodesModel: Model<PasswordCodes>
  ){}

  public async findCodeByUserId(userId: number): Promise<FindCodeByUserIdOutputDTO> {
    const result = await this.passwordCodesModel.findOne({
      userId,
    });

    return {
      userId: result?.userId ?? null,
      code: result?.code ?? null,
      expiresAt: result?.expiresAt ?? null
    };
  }

  public async createPasswordCode(data: CreatePasswordCodeInputDTO): Promise<CreatePasswordCodeOutputDTO> {
    const result = await this.passwordCodesModel.insertOne(
      data
    );

    return {
      userId: result.userId,
      code: result.code,
      status: result.status,
    }
  }

  public async updatedCodeMailed(
    userId: number,
  ): Promise<UpdateCodeMailedOutputDTO> {
    const expiresAt = new Date(Date.now() + CODE_VALIDITY);

    await this.passwordCodesModel.updateOne(
      { userId },
      {
        $set: {
          status: PasswordCodesStatusEnum.MAILED,
          expiresAt,
        },
      },
    );

    return {
      userId,
      status: PasswordCodesStatusEnum.MAILED,
      expiresAt,
    };
  }}
