import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  PasswordReuseValidationService,
  PasswordService,
  slugifyName,
  type IUserRepository,
  USER_REPOSITORY,
  type UserEntity,
} from 'libs/shared/src';
import { UpdateMyProfileInputDTO, UpdateMyProfileOutputDTO } from '../dto';

@Injectable()
export class UpdateMyProfileService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly passwordService: PasswordService,
    private readonly passwordReuseValidationService: PasswordReuseValidationService,
  ) {}

  public async execute({
    userId,
    name,
    password,
    pixKey,
  }: UpdateMyProfileInputDTO): Promise<UpdateMyProfileOutputDTO> {
    if (name === undefined && password === undefined && pixKey === undefined)
      throw new BadRequestException(
        'Informe ao menos um campo para atualização.',
      );

    const updateData = {
      ...(name !== undefined ? { name, slug: slugifyName(name) } : {}),
      ...(pixKey !== undefined ? { pixKey } : {}),
    };

    let updatedUser: UserEntity;

    if (password === undefined) {
      const user = await this.userRepository.findById(userId);

      if (!user) throw new NotFoundException('O usuário não foi encontrado.');

      updatedUser = await this.userRepository.updateUser({
        userId,
        oldUser: user,
        ...updateData,
      });
    } else {
      const passwordHash = await this.passwordService.hash(password);

      updatedUser = await this.userRepository.updateUserWithPasswordValidation({
        userId,
        passwordHash,
        ...updateData,
        validatePassword: async ({ user, passwordHashes }) => {
          await this.passwordReuseValidationService.validate({
            password,
            currentPasswordHash: user.password,
            passwordHistoryHashes: passwordHashes,
          });
        },
      });
    }

    return {
      id: updatedUser.id,
      name: updatedUser.name,
      slug: updatedUser.slug,
      mail: updatedUser.mail,
      pixKey: updatedUser.pixKey,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    };
  }
}
