import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import {
  type IUserRepository,
  UserEntity,
  type IPasswordHistoryRepository,
  PasswordService,
  PASSWORD_HISTORY_LENGTH,
  USER_REPOSITORY,
  PASSWORD_HISTORY_REPOSITORY,
} from 'libs/shared/src';
import { ChangePasswordInputDTO } from '../dto';

@Injectable()
export class ChangePasswordService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(PASSWORD_HISTORY_REPOSITORY)
    private readonly passwordHistoryRepository: IPasswordHistoryRepository,
    private readonly passwordService: PasswordService,
  ) {}

  public async execute({
    userId,
    password,
  }: ChangePasswordInputDTO): Promise<void> {
    const user: UserEntity | null = await this.userRepository.findById(userId);

    if (!user?.resetNextLogin)
      throw new ForbiddenException(
        'Você não pode alterar sua senha neste momento',
      );

    const { passwordHashes: hashes } =
      await this.passwordHistoryRepository.findByUserId(userId);

    for (const hash of hashes) {
      if (await this.passwordService.verify(hash, password))
        throw new BadRequestException(
          `A senha deve ser diferente das últimas ${PASSWORD_HISTORY_LENGTH} senhas.`,
        );
    }

    const passwordHash: string = await this.passwordService.hash(password);

    await this.userRepository.updateUser({
      userId,
      resetNextLogin: false,
      passwordHash,
      oldUser: user,
    });

    await this.passwordHistoryRepository.addPassword({
      userId,
      passwordHash,
    });
  }
}
