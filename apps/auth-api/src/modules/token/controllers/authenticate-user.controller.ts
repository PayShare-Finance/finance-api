import { Body, Controller, Post } from "@nestjs/common";
import { AuthenticateUserService } from "../services";
import { AuthenticateUserOutputDTO, AuthenticateUserRequestDTO } from "../dto";

@Controller("/login")
export class AuthenticateUserController{
  constructor(
    private readonly service: AuthenticateUserService
  ){}

  @Post()
  public async handle(
    @Body()
    input: AuthenticateUserRequestDTO
  ): Promise<AuthenticateUserOutputDTO>{
    return await this.service.execute(
      input
    );
  }
}
