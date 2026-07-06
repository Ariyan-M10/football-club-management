import { IsString, IsNotEmpty, IsDateString, IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class CreateSeasonDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsUUID()
  @IsNotEmpty()
  clubId: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}