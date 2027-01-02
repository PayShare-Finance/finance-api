import { UserEntity } from '../../../entities';

export type PasswordValidationContextDTO = {
  user: UserEntity;
  passwordHashes: string[];
};

export type UpdateUserWithPasswordValidationInputDTO = {
  userId: number;
  passwordHash: string;
  name?: string;
  slug?: string;
  mail?: string;
  pixKey?: string | null;
  resetNextLogin?: boolean;
  validatePassword: (context: PasswordValidationContextDTO) => Promise<void>;
};
