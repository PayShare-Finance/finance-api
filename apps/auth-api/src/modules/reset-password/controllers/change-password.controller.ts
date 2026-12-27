import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ChangePasswordService } from '../services';
import { ChangePasswordRequestDTO } from '../dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import {
  type AuthenticatedUser,
  CurrentUser,
  AllowPasswordReset,
  JwtAuthGuard,
  PasswordChangeRequiredGuard,
} from 'libs/shared/src';

@Controller()
@UseGuards(JwtAuthGuard, PasswordChangeRequiredGuard)
@ApiBearerAuth('bearer')
export class ChangePasswordController {
  constructor(private readonly service: ChangePasswordService) {}

  @AllowPasswordReset()
  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Alterar sua senha após recuperação da senha',
    tags: ['Recuperação de senha'],
  })
  public async handle(
    @CurrentUser()
    { id: userId }: AuthenticatedUser,
    @Body()
    input: ChangePasswordRequestDTO,
  ): Promise<void> {
    await this.service.execute({
      ...input,
      userId,
    });
  }
}
