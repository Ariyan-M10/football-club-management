import { IsUUID, IsNotEmpty, IsEnum } from 'class-validator';
import { Role } from '../../common/enums/role.enum';

export class CreateMembershipDto {
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @IsUUID()
  @IsNotEmpty()
  clubId: string;

  @IsEnum(Role)
  @IsNotEmpty()
  role: Role;
}