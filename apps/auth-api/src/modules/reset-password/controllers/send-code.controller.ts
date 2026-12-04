import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";
import { SendCodeRequestDTO } from "../dto";
import { SendCodeService } from "../services";

@Controller("/send-code")
export class SendCodeController{
  constructor(
    private readonly service: SendCodeService
  ){}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Rota para enviar código para recuperação de senha", tags: ["Recuperação de senha"]})
  public async handle(
    @Body()
    input: SendCodeRequestDTO
  ): Promise<void>{
    await this.service.execute(input);
  }
}
