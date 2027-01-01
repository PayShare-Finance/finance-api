import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import {
  type AuthenticatedUser,
  CurrentUser,
  JwtAuthGuard,
  PasswordChangeRequiredGuard,
} from 'libs/shared/src';
import { UpsertWishlistService } from '../services';
import {
  UpsertWishlistOutputDTO,
  UpsertWishlistRequestDTO,
  UpsertWishlistRouteParamsDTO,
} from '../dto';

@Controller()
@UseGuards(JwtAuthGuard, PasswordChangeRequiredGuard)
@ApiBearerAuth('bearer')
export class UpsertWishlistController {
  constructor(private readonly service: UpsertWishlistService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Adicionar um item à lista de desejos de uma equipe',
    tags: ['Lista de desejos do time'],
  })
  public async handle(
    @Param()
    { teamSlug }: UpsertWishlistRouteParamsDTO,

    @Body()
    input: UpsertWishlistRequestDTO,

    @CurrentUser()
    user: AuthenticatedUser,
  ): Promise<UpsertWishlistOutputDTO> {
    return await this.service.execute({
      teamSlug,
      ...input,
      userId: user.id,
    });
  }
}
