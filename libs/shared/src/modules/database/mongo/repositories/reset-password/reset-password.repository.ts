import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { IResetPasswordRepository } from "./reset-password.repository.interface";
import { ResetPassword } from "../../schemas";
import { FindOneByUserIdOutputDTO } from "./dto";

@Injectable()
export class ResetPasswordRepository
implements IResetPasswordRepository{
  constructor(
    @InjectModel(ResetPassword.name)
    private readonly resetPasswordModel: Model<ResetPassword>
  ){}

  public async findOneByUserId(
    userId: number,
  ): Promise<FindOneByUserIdOutputDTO | null> {
    const result = await this.resetPasswordModel.findOne({
      userId,
    });

    if (!result) return null;

    return {
      userId: result.userId,
      password: result.password
    };
  }
}
