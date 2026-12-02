import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateTeamRequestDTO{
  @ApiProperty({
    description: "O nome da nova equipe",
    example: "Aether"
  })
  @Transform(({value}) => 
    typeof value === "string"
      ? value.trim()
      : value
  )
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: "A descrição da equipe",
    example: "Projeto interdisciplinar sobre emissão de gases poluentes"
  })
  @Transform(({value}) => 
    typeof value === "string"
      ? value.trim()
      : value
  )
  @IsOptional()
  @IsString()
  description?: string;
}
