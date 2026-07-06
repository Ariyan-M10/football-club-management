import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreatePlayerDto } from './create-player.dto';

// teamId cannot be changed via update in V1 (no transfers)
export class UpdatePlayerDto extends PartialType(
  OmitType(CreatePlayerDto, ['teamId'] as const),
) {}