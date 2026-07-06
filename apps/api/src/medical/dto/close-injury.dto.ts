import { IsDateString, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CloseInjuryDto {
  @IsDateString()
  @IsNotEmpty()
  actualReturnDate: string;

  @IsString()
  @IsOptional()
  medicalNotes?: string;
}