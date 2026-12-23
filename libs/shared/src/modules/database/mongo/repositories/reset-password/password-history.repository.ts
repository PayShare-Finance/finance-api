import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { IPasswordHistoryRepository } from "./password-history.repository.interface";
import { PasswordHistory } from "../../schemas";
import { AddPasswordInputDTO, FindByUserIdOutputDTO } from "./dto";
import { PASSWORD_HISTORY_LENGTH } from "libs/shared/src/constants";

@Injectable()
export class PasswordHistoryRepository
implements IPasswordHistoryRepository{
  constructor(
    @InjectModel(PasswordHistory.name)
    private readonly resetPasswordModel: Model<PasswordHistory>
  ){}

  async findByUserId(userId: number): Promise<FindByUserIdOutputDTO> {
    const result = await this.resetPasswordModel.findOne({
      userId
    });

    return {
      userId,
      passwordHashes: result?.passwordHashes ?? []
    }
  }

  async addPassword({ userId, passwordHash }: AddPasswordInputDTO): Promise<void> {
      await this.resetPasswordModel.updateOne(
        {
          userId
        },
        {
          $setOnInsert: {
            userId
          },
          $push: {
          passwordHashes: {
              $each: [passwordHash],
              $slice: -PASSWORD_HISTORY_LENGTH,
            },
          },
        },
        {
          upsert: true
        }
      )
  }
}
