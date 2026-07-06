import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { PlayerPosition } from '@prisma/client';

export class CreatePlayerDto {
  @IsUUID()
  @IsNotEmpty()
  teamId: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsDateString()
  birthDate: string;

  @IsString()
  @IsNotEmpty()
  nationality: string;

  @IsEnum(PlayerPosition)
  position: PlayerPosition;

  @IsInt()
  @Min(1)
  @Max(99)
  jerseyNumber: number;
}