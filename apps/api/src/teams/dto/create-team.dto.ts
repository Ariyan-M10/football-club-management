import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateTeamDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsUUID()
  @IsNotEmpty()
  clubId: string;

  @IsUUID()
  @IsNotEmpty()
  seasonId: string;

  @IsString()
  @IsNotEmpty()
  ageCategory: string;
}