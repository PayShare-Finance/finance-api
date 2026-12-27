import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsString, Matches } from "class-validator"
import { REGEX_PASSWORD } from "libs/shared/src";

export class RegisterUserRequestDTO{
  @ApiProperty({
    description: "O nome do usuário",
    example: "João Benício da Silva Rodrigues"
  })
  @Transform(({value}) => 
    typeof value === 'string'
      ? value.trim().replace(/\s+/g, ' ')
      : value
  )
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: "O e-mail do usuário",
    example: "joao@email.com"
  })
  @Transform(({value}) => 
    typeof value === 'string'
      ? value.trim().toLowerCase()
      : value
  )
  @IsNotEmpty()
  @IsEmail()
  mail: string;

  @ApiProperty({
    description: "A senha para acesso do usuário",
    example: "Senha123!"
  })
  @Transform(({value}) => 
    typeof value === 'string'
      ? value.trim()
      : value
  )
  @Matches(REGEX_PASSWORD)
  @IsNotEmpty()
  @IsString()
  password: string;

  @ApiProperty({
    description: "Chave PIX do usuário",
    example: "joao@email.com"
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value
  )
  @IsNotEmpty()
  @IsString()
  pixKey: string;
}
