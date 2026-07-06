import { PartialType } from '@nestjs/mapped-types';
import { CreateInjuryDto } from './create-injury.dto';
import { IsDateString, IsOptional } from 'class-validator';

export class UpdateInjuryDto extends PartialType(CreateInjuryDto) {
  @IsDateString()
  @IsOptional()
  actualReturnDate?: string;
}