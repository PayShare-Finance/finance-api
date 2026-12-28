import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { IParams } from 'libs/shared/src';

export class AuthenticateUserRequestDTO {
  @ApiProperty({
    description: 'O e-mail do usuário',
    example: 'joao@email.com',
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsNotEmpty()
  @IsEmail()
  mail: string;

  @ApiProperty({
    description: 'A senha para acesso do usuário',
    example: 'Senha123!',
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsNotEmpty()
  @IsString()
  password: string;
}
