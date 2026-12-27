import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, Matches } from "class-validator";
import { REGEX_PASSWORD } from "libs/shared/src";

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
  @Matches(REGEX_PASSWORD)
  @IsNotEmpty()
  @IsString()
  password: string;
}
