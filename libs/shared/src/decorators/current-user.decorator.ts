import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IAuthenticatedRequest } from '../interfaces';

export const CurrentUser = createParamDecorator(
  (
    data: keyof IAuthenticatedRequest['user'] | undefined,
    ctx: ExecutionContext,
  ) => {
    const req = ctx.switchToHttp().getRequest<IAuthenticatedRequest>();

    return data ? req.user?.[data] : req.user;
  },
);
