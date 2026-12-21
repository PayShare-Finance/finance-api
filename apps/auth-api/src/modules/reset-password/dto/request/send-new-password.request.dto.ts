import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty } from "class-validator";

export class SendNewPasswordRequestDTO{
  @ApiProperty({
    description: "O e-mail do usuário a recuperar a senha",
    example: "joao@email.com"
  })
  @Transform(({value}) => 
    typeof value === "string"
      ? value.trim().toLowerCase()
      : value
  )
  @IsNotEmpty()
  @IsEmail()
  mail: string;
}
