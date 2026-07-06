import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class PlayerMatchStatItemDto {
  @IsUUID()
  playerId: string;

  @IsInt()
  @Min(0)
  minutesPlayed: number;

  @IsInt()
  @Min(0)
  goals: number;

  @IsInt()
  @Min(0)
  assists: number;

  @IsOptional()
  @IsNumber()
  rating?: number;
}

export class BulkPlayerMatchStatsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PlayerMatchStatItemDto)
  stats: PlayerMatchStatItemDto[];
}