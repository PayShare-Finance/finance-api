import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { IParams, REGEX_PASSWORD } from 'libs/shared/src';

export class UpdateMyProfileRequestDTO {
  @ApiProperty({
    description: 'O novo nome do usuário',
    example: 'João Benício da Silva Rodrigues',
    maxLength: 255,
    required: false,
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value,
  )
  @ValidateIf((_, value) => value !== undefined)
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name?: string;

  @ApiProperty({
    description: 'A nova senha do usuário',
    example: 'Senha123!',
    required: false,
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @ValidateIf((_, value) => value !== undefined)
  @Matches(REGEX_PASSWORD)
  @IsNotEmpty()
  @IsString()
  password?: string;

  @ApiProperty({
    description: 'A nova chave PIX do usuário',
    example: 'joao@email.com',
    maxLength: 255,
    nullable: true,
    required: false,
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  @MaxLength(255)
  pixKey?: string | null;
}
