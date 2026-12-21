import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

// TO DO: this collection is not necessarilly, it's onlt example
export type ResetPasswordDocument = HydratedDocument<ResetPassword>

@Schema({ collection: "reset_password"})
export class ResetPassword{
  public static collectionName: string = "reset_password";

  @Prop({ name: "user_id", type: Number, required: true})
  public userId: number;

  @Prop({ required: true })
  public password: string;
}

export const ResetPasswordSchema = SchemaFactory.createForClass(ResetPassword);

ResetPasswordSchema.index(
  { userId: 1 }
)
