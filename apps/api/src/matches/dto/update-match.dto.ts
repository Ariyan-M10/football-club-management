import { PartialType } from '@nestjs/mapped-types';
import { CreateMatchDto } from './create-match.dto';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { MatchStatus } from '@prisma/client';

export class UpdateMatchDto extends PartialType(CreateMatchDto) {
  @IsOptional()
  @IsEnum(MatchStatus)
  status?: MatchStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  scoreHome?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  scoreAway?: number;
}