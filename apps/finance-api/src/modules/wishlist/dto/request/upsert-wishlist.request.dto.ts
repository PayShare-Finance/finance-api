import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { IParams } from 'libs/shared/src';

export class UpsertWishlistRequestDTO {
  @ApiProperty({
    description: 'O nome do item da lista de desejos',
    example: 'Monitor 24 polegadas',
    maxLength: 255,
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiProperty({
    description: 'A descrição do item da lista de desejos',
    example: 'Monitor para auxiliar nos estudos',
    maxLength: 320,
    required: false,
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  @MaxLength(320)
  description?: string;
}
