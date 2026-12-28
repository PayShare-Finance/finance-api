import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';
import { ALLOW_PASSWORD_RESET } from 'libs/shared/src/decorators';
import {
  USER_REPOSITORY,
  UserEntity,
  type IUserRepository,
} from '../../database';
import { IAuthenticatedRequest } from 'libs/shared/src/interfaces';

@Injectable()
export class PasswordChangeRequiredGuard implements CanActivate {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const allowPasswordReset = this.reflector.getAllAndOverride<boolean>(
      ALLOW_PASSWORD_RESET,
      [context.getHandler(), context.getClass()],
    );

    if (allowPasswordReset) return true;

    const request = context.switchToHttp().getRequest<IAuthenticatedRequest>();

    const user: UserEntity | null = await this.userRepository.findById(
      request.user.id,
    );

    if (!user) throw new ForbiddenException('User not found');

    if (user.resetNextLogin)
      throw new ForbiddenException('Password change required');

    return true;
  }
}
