import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsString } from "class-validator";

export class ChangePasswordRequestDTO{
  @ApiProperty({
    description: "A nova senha do usuário",
    example: "Senha123"
  })
  @Transform(({ value }) => 
    typeof value === "string"
      ? value.trim()
      : value
  )
  @IsNotEmpty()
  @IsString()
  password: string;
}
