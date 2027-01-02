import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import {
  type AuthenticatedUser,
  CurrentUser,
  JwtAuthGuard,
  PasswordChangeRequiredGuard,
} from 'libs/shared/src';
import { UpdateMyProfileService } from '../services';
import { UpdateMyProfileOutputDTO, UpdateMyProfileRequestDTO } from '../dto';

@Controller()
@UseGuards(JwtAuthGuard, PasswordChangeRequiredGuard)
@ApiBearerAuth('bearer')
export class UpdateMyProfileController {
  constructor(private readonly service: UpdateMyProfileService) {}

  @Patch()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Atualiza informações do meu perfil de usuário',
    tags: ['Perfil'],
  })
  public async handle(
    @CurrentUser()
    { id }: AuthenticatedUser,
    @Body()
    input: UpdateMyProfileRequestDTO,
  ): Promise<UpdateMyProfileOutputDTO> {
    return await this.service.execute({
      ...input,
      userId: id,
    });
  }
}
