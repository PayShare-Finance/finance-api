
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type PasswordHistoryDocument =
  HydratedDocument<PasswordHistory>;

@Schema({
  collection: "password_history",
  timestamps: true,
})
export class PasswordHistory {

  public static readonly collectionName = "password_history";

  @Prop({
    name: "user_id",
    type: Number,
    required: true,
    unique: true,
  })
  public userId: number;

  @Prop({
    name: "password_hashes",
    type: [String],
    required: true,
    default: [],
  })
  public passwordHashes: string[];
}

export const PasswordHistorySchema =
  SchemaFactory.createForClass(PasswordHistory);

