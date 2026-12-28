import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { IParams } from 'libs/shared/src';

export class CreateTeamRequestDTO {
  @ApiProperty({
    description: 'O nome da nova equipe',
    example: 'Aether',
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'A descrição da equipe',
    example: 'Projeto interdisciplinar sobre emissão de gases poluentes',
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  description?: string;
}
