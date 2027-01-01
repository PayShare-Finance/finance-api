import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthenticateUserService } from '../services';
import { AuthenticateUserOutputDTO, AuthenticateUserRequestDTO } from '../dto';
import { ApiOperation } from '@nestjs/swagger';

@Controller('/login')
export class AuthenticateUserController {
  constructor(private readonly service: AuthenticateUserService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Realiza o login do usuário no sistema e devolve um token',
    tags: ['Autenticação'],
  })
  public async handle(
    @Body()
    input: AuthenticateUserRequestDTO,
  ): Promise<AuthenticateUserOutputDTO> {
    return await this.service.execute(input);
  }
}
