import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { IParams } from 'libs/shared/src';

export class FindManyItemsOfWishListRouteParamsDTO {
  @ApiProperty({
    description: 'O slug da equipe',
    example: 'aether',
    maxLength: 255,
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  teamSlug: string;
}
