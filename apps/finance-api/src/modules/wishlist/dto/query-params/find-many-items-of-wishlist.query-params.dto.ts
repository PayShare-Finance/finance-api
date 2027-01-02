import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { DEFAULT_TAKE, IParams, WishlistStatusEnum } from 'libs/shared/src';

export class FindManyItemsOfWishListQueryParamsDTO {
  @ApiProperty({
    description: 'O nome ou a descrição do item da lista de desejos',
    example: 'Monitor',
    required: false,
    maxLength: 255,
  })
  @Transform(({ value }: IParams) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @ApiProperty({
    description: 'O status do item da lista de desejos',
    enum: WishlistStatusEnum,
    example: WishlistStatusEnum.IN_ANALYSIS,
    required: false,
  })
  @Type(() => Number)
  @IsOptional()
  @IsEnum(WishlistStatusEnum)
  status?: WishlistStatusEnum;

  @ApiProperty({
    description: 'Quantidade de registros ignorados',
    example: 0,
    required: false,
    default: 0,
  })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(0)
  skip: number = 0;

  @ApiProperty({
    description: 'Quantidade máxima de registros retornados',
    example: DEFAULT_TAKE,
    required: false,
    default: DEFAULT_TAKE,
  })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  take: number = DEFAULT_TAKE;
}
