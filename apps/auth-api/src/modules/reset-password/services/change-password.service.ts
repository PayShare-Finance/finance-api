import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import {
  PasswordReuseValidationService,
  PasswordService,
  USER_REPOSITORY,
  type IUserRepository,
} from 'libs/shared/src';
import { ChangePasswordInputDTO } from '../dto';

@Injectable()
export class ChangePasswordService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly passwordService: PasswordService,
    private readonly passwordReuseValidationService: PasswordReuseValidationService,
  ) {}

  public async execute({
    userId,
    password,
  }: ChangePasswordInputDTO): Promise<void> {
    const passwordHash = await this.passwordService.hash(password);

    await this.userRepository.updateUserWithPasswordValidation({
      userId,
      passwordHash,
      resetNextLogin: false,
      validatePassword: async ({ user, passwordHashes }) => {
        if (!user.resetNextLogin)
          throw new ForbiddenException(
            'Você não pode alterar sua senha neste momento',
          );

        await this.passwordReuseValidationService.validate({
          password,
          currentPasswordHash: user.password,
          passwordHistoryHashes: passwordHashes,
        });
      },
    });
  }
}
