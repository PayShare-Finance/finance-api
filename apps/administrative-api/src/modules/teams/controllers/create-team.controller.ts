import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateTeamService } from '../services';
import { CreateTeamOutputDTO, CreateTeamRequestDTO } from '../dto';
import {
  type AuthenticatedUser,
  CurrentUser,
  JwtAuthGuard,
} from 'libs/shared/src';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('bearer')
export class CreateTeamController {
  constructor(private readonly service: CreateTeamService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Criar uma nova equipe no sistema',
    tags: ['Equipes'],
  })
  public async handle(
    @Body()
    input: CreateTeamRequestDTO,

    @CurrentUser()
    user: AuthenticatedUser,
  ): Promise<CreateTeamOutputDTO> {
    return await this.service.execute({
      ...input,
      creatorId: user.id,
    });
  }
}
