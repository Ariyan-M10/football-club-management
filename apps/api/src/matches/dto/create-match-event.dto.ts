import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { MatchEventType } from '@prisma/client';

export class CreateMatchEventDto {
  @IsUUID()
  playerId: string;

  @IsUUID()
  teamId: string;

  @IsEnum(MatchEventType)
  type: MatchEventType;

  @IsInt()
  @Min(0)
  minute: number;

  @IsOptional()
  @IsString()
  description?: string;
}