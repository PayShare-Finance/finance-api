import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import {
  type AuthenticatedUser,
  CurrentUser,
  JwtAuthGuard,
} from 'libs/shared/src';
import { UpsertWishlistService } from '../services';
import {
  UpsertWishlistOutputDTO,
  UpsertWishlistRequestDTO,
  UpsertWishlistRouteParamsDTO,
} from '../dto';

@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('bearer')
export class UpsertWishlistController {
  constructor(
    private readonly service: UpsertWishlistService
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Adicionar um item à lista de desejos de uma equipe',
  })
  public async handle(
    @Param()
    { teamSlug } : UpsertWishlistRouteParamsDTO,

    @Body()
    input: UpsertWishlistRequestDTO,

    @CurrentUser()
    user: AuthenticatedUser,
  ): Promise<UpsertWishlistOutputDTO> {
    return await this.service.execute({
      teamSlug,
      ...input,
      userId: user.id
    });
  }
}
