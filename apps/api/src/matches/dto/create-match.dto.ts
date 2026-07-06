import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ValidateIf,
} from 'class-validator';
import { MatchStatus } from '@prisma/client';

export class CreateMatchDto {
  @IsUUID()
  homeTeamId: string;

  @IsUUID()
  @ValidateIf((dto: CreateMatchDto) => dto.homeTeamId !== undefined)
  awayTeamId: string;

  @IsUUID()
  seasonId: string;

  @IsDateString()
  dateTime: string;

  @IsOptional()
  @IsEnum(MatchStatus)
  status?: MatchStatus;

  @IsOptional()
  @IsString()
  venue?: string;
}