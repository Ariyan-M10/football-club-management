import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateInjuryDto {
  @IsUUID()
  @IsNotEmpty()
  playerId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  injuryType: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsDateString()
  @IsNotEmpty()
  injuryDate: string;

  @IsDateString()
  @IsOptional()
  expectedReturnDate?: string;

  @IsString()
  @IsOptional()
  medicalNotes?: string;
}