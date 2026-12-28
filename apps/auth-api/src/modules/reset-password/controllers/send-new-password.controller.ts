import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SendNewPasswordRequestDTO } from '../dto';
import { SendNewPasswordService } from '../services';

@Controller('/send-new')
export class SendNewPasswordController {
  constructor(private readonly service: SendNewPasswordService) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Rota para enviar nova senha',
    tags: ['Recuperação de senha'],
  })
  public async handle(
    @Body()
    input: SendNewPasswordRequestDTO,
  ): Promise<void> {
    await this.service.execute(input);
  }
}
