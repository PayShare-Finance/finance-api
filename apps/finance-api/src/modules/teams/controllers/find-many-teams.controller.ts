import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import {
  type AuthenticatedUser,
  CurrentUser,
  JwtAuthGuard,
  PasswordChangeRequiredGuard,
} from 'libs/shared/src';
import { FindManyTeamsOutputDTO, FindManyTeamsQueryParamsDTO } from '../dto';
import { FindManyTeamsService } from '../services';

@Controller()
@UseGuards(JwtAuthGuard, PasswordChangeRequiredGuard)
@ApiBearerAuth('bearer')
export class FindManyTeamsController {
  constructor(private readonly service: FindManyTeamsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Listar as equipes ativas das quais o usuário participa',
    tags: ['Equipes'],
  })
  public async handle(
    @Query()
    query: FindManyTeamsQueryParamsDTO,

    @CurrentUser()
    user: AuthenticatedUser,
  ): Promise<FindManyTeamsOutputDTO> {
    return await this.service.execute({
      ...query,
      userId: user.id,
    });
  }
}
