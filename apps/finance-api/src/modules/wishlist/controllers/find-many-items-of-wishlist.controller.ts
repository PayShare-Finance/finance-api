import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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
import {
  FindManyItemsOfWishListOutputDTO,
  FindManyItemsOfWishListQueryParamsDTO,
  FindManyItemsOfWishListRouteParamsDTO,
} from '../dto';
import { FindManyItemsOfWishListService } from '../services';

@Controller()
@UseGuards(JwtAuthGuard, PasswordChangeRequiredGuard)
@ApiBearerAuth('bearer')
export class FindManyItemsOfWishListController {
  constructor(private readonly service: FindManyItemsOfWishListService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Listar os itens da lista de desejos de uma equipe',
    tags: ['Lista de desejos do time'],
  })
  public async handle(
    @Param()
    { teamSlug }: FindManyItemsOfWishListRouteParamsDTO,

    @Query()
    query: FindManyItemsOfWishListQueryParamsDTO,

    @CurrentUser()
    user: AuthenticatedUser,
  ): Promise<FindManyItemsOfWishListOutputDTO> {
    return await this.service.execute({
      ...query,
      teamSlug,
      userId: user.id,
    });
  }
}
