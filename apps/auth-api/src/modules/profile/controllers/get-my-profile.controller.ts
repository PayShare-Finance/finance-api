import { Controller, Get, UseGuards } from "@nestjs/common";
import { GetMyProfileService } from "../services";
import { type AuthenticatedUser, CurrentUser, JwtAuthGuard } from "libs/shared/src";
import { GetMyProfileOutputDTO } from "../dto";
import { ApiBearerAuth, ApiOperation } from "@nestjs/swagger";

@Controller()
@UseGuards(JwtAuthGuard)
@ApiBearerAuth("bearer")
export class GetMyProfileController{
  constructor(
    private readonly service: GetMyProfileService
  ){}

  @Get()
  @ApiOperation({ summary: "Retorna informações do meu perfil de usuário "})
  public async handle(
    @CurrentUser()
    { id }: AuthenticatedUser
  ): Promise<GetMyProfileOutputDTO>{
    return await this.service.execute({ id });
  }
}
