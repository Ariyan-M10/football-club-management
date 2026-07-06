import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

import { IncomeCategory } from '@prisma/client';

export class CreateIncomeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsNumber()
  @IsPositive()
  amount: number;

  @IsEnum(IncomeCategory)
  category: IncomeCategory;

  @IsDateString()
  incomeDate: string;
}