import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { GetMyProfileService } from '../services';
import {
  type AuthenticatedUser,
  CurrentUser,
  JwtAuthGuard,
  PasswordChangeRequiredGuard,
} from 'libs/shared/src';
import { GetMyProfileOutputDTO } from '../dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@Controller()
@UseGuards(JwtAuthGuard, PasswordChangeRequiredGuard)
@ApiBearerAuth('bearer')
export class GetMyProfileController {
  constructor(private readonly service: GetMyProfileService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Retorna informações do meu perfil de usuário',
    tags: ['Perfil'],
  })
  public async handle(
    @CurrentUser()
    { id }: AuthenticatedUser,
  ): Promise<GetMyProfileOutputDTO> {
    return await this.service.execute({ id });
  }
}
