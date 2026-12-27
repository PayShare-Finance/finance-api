import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  PasswordService,
  slugifyName,
  USER_REPOSITORY,
  type IUserRepository,
} from 'libs/shared/src';
import { RegisterUserInputDTO, RegisterUserOutputDTO } from '../dto';

@Injectable()
export class RegisterUserService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly passwordService: PasswordService,
  ) {}

  public async execute({
    name,
    mail,
    password,
    pixKey,
  }: RegisterUserInputDTO): Promise<RegisterUserOutputDTO> {
    const existsMail = await this.userRepository.findByMail(mail);

    if (existsMail)
      throw new BadRequestException(
        'Não é possível criar uma conta com esse e-mail.',
      );

    const passwordHash: string = await this.passwordService.hash(password);
    const slug: string = slugifyName(name);

    return await this.userRepository.createUser({
      name,
      slug,
      mail,
      password: passwordHash,
      pixKey,
    });
  }
}
