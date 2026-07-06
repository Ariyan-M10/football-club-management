import { ForbiddenException } from '@nestjs/common';
import { Role } from '../../common/enums/role.enum';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';

/**
 * Roles allowed to create/update injury records.
 */
export const MEDICAL_WRITE_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.CLUB_ADMIN,
  Role.COACH,
  Role.STAFF,
];

/**
 * Ensures the requesting user has the right to access (read) a given injury,
 * based on club scoping and player self-access rules.
 */
export function assertCanViewInjury(
  user: AuthenticatedUser,
  injuryClubId: string,
  injuryPlayerId: string,
): void {
  if (user.role === Role.SUPER_ADMIN) {
    return;
  }

 if (user.role === Role.PLAYER) {
  throw new ForbiddenException(
    'Players cannot access injury records directly',
  );
 }

  if (user.clubId !== injuryClubId) {
    throw new ForbiddenException('You cannot access injury records from another club');
  }
}

/**
 * Ensures the requesting user has the right to write (create/update/close)
 * an injury record for the target club.
 */
export function assertCanWriteInjury(
  user: AuthenticatedUser,
  targetClubId: string,
): void {
  if (!MEDICAL_WRITE_ROLES.includes(user.role)) {
    throw new ForbiddenException('You do not have permission to manage injury records');
  }

  if (user.role !== Role.SUPER_ADMIN && user.clubId !== targetClubId) {
    throw new ForbiddenException('You cannot manage injury records for another club');
  }
}