import { PasswordCodesStatusEnum } from "libs/shared/src";

export type UpdateCodeMailedOutputDTO = {
  userId: number;
  status: PasswordCodesStatusEnum;
  expiresAt: Date | null;
}
