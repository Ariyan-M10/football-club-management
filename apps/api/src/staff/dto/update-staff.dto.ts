import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateStaffDto } from './create-staff.dto';

// teamId cannot be changed via update (staff are scoped to a team in V1)
export class UpdateStaffDto extends PartialType(
  OmitType(CreateStaffDto, ['teamId'] as const),
) {}