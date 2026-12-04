import { PasswordCodesStatusEnum } from "libs/shared/src";

export type CreatePasswordCodeOutputDTO = {
  userId: number;
  code: string;
  status: PasswordCodesStatusEnum;
}
