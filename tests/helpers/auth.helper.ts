import type { ExecutionContext } from '@nestjs/common';
import { vi } from 'vitest';
import { JwtAuthGuard, type AuthenticatedUser } from 'libs/shared/src';

export const mockAuthenticatedUser = (user: AuthenticatedUser) =>
  vi
    .spyOn(JwtAuthGuard.prototype, 'canActivate')
    .mockImplementation((context: ExecutionContext) => {
      const request = context.switchToHttp().getRequest<{
        user?: AuthenticatedUser;
      }>();

      request.user = {
        id: user.id,
        name: user.name,
        slug: user.slug,
        mail: user.mail,
      };

      return true;
    });
