import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  type IUserRepository,
  PasswordService,
  USER_REPOSITORY,
  UserEntity,
  AuthenticatedUser,
} from 'libs/shared/src';
import { AuthenticateUserInputDTO, AuthenticateUserOutputDTO } from '../dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthenticateUserService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  public async execute({
    mail,
    password,
  }: AuthenticateUserInputDTO): Promise<AuthenticateUserOutputDTO> {
    const user: UserEntity | null =
      await this.userRepository.findActiveByMail(mail);

    if (!user) throw new UnauthorizedException('E-mail e/ou senha inválidas.');

    const passwordMatch = await this.passwordService.verify(
      user.password,
      password,
    );

    if (!passwordMatch)
      throw new UnauthorizedException('E-mail e/ou senha inválidas.');

    const authenticatedUser: AuthenticatedUser = {
      id: user.id,
      name: user.name,
      slug: user.slug,
      mail: user.mail,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(authenticatedUser, {
        secret: this.configService.getOrThrow('JWT_SECRET'),
        expiresIn: this.configService.getOrThrow('JWT_EXPIRES_IN'),
      }),

      this.jwtService.signAsync(
        { ...authenticatedUser, type: 'refresh' },
        {
          secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
          expiresIn: this.configService.getOrThrow('JWT_REFRESH_EXPIRES_IN'),
        },
      ),
    ]);

    const refreshTokenHash = await this.passwordService.hash(refreshToken);

    await this.userRepository.updateRefreshTokenHash(user.id, refreshTokenHash);

    return {
      accessToken,
      refreshToken,
    };
  }
}
