import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { PasswordCodesStatusEnum } from "libs/shared/src/enums/password-codes-status.enum";
import { HydratedDocument } from "mongoose";

export type PasswordCodesDocument = HydratedDocument<PasswordCodes>

@Schema({ collection: "password_codes"})
export class PasswordCodes{
  public static collectionName: string = "password_codes";

  @Prop({ name: "user_id", type: Number, required: true})
  public userId: number;

  @Prop({ required: true })
  public code: string;

  @Prop({
    type: Number,
    enum: PasswordCodesStatusEnum,
    default: PasswordCodesStatusEnum.PENDING,
  })
  public status: PasswordCodesStatusEnum;

  @Prop({ type: Date, default: null })
  public expiresAt: Date | null;
}

export const PasswordCodesSchema = SchemaFactory.createForClass(PasswordCodes);

PasswordCodesSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
    partialFilterExpression: {
      expiresAt: { $type: "date" },
    },
  },
);
PasswordCodesSchema.index(
  { userId: 1 }
)
