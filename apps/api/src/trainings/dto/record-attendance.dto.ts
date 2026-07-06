import {
  IsEnum,
  IsOptional,
  IsString,
  IsNotEmpty,
  IsUUID,
} from 'class-validator';

import { TrainingAttendanceStatus } from '@prisma/client';

export class RecordAttendanceDto {
  @IsUUID()
  @IsNotEmpty()
  playerId: string;

  @IsEnum(TrainingAttendanceStatus)
  status: TrainingAttendanceStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}