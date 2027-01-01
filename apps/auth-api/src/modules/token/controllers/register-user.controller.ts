import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { RegisterUserService } from '../services';
import { RegisterUserOutputDTO, RegisterUserRequestDTO } from '../dto';
import { ApiOperation } from '@nestjs/swagger';

@Controller('/register')
export class RegisterUserController {
  constructor(private readonly service: RegisterUserService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Realiza o cadastro do usuário no sistema',
    tags: ["Autenticação"],
  })
  public async handle(
    @Body()
    input: RegisterUserRequestDTO,
  ): Promise<RegisterUserOutputDTO> {
    return await this.service.execute(input);
  }
}
